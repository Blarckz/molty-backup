/**
 * Cookie-based Reddit Client
 * 
 * Uses cookies exported from a logged-in Reddit session to access
 * authenticated endpoints. This gives us access to data that OAuth
 * apps can't see, like `removed_by_category` on other users' posts.
 * 
 * Cookie file: ~/.clawdbot/secrets/reddit-cookies.json
 * Format: Array of { domain, name, value, ... } (browser cookie export)
 */

import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

// ============ TYPES ============

interface CookieEntry {
  domain: string;
  name: string;
  value: string;
  [key: string]: any;
}

export interface CookieUserAbout {
  id: string;
  name: string;
  created: Date | null;
  linkKarma: number;
  commentKarma: number;
  totalKarma: number;
  isVerified: boolean;
  hasVerifiedEmail: boolean;
  isSuspended: boolean;
  iconUrl: string | null;
  subreddit: any | null;
}

export interface CookiePost {
  id: string;
  fullname: string;
  subreddit: string;
  title: string;
  url: string;
  score: number;
  upvoteRatio: number;
  numComments: number;
  isNsfw: boolean;
  selftext: string;
  author: string;
  createdUtc: Date;
  removedByCategory: string | null;
  permalink: string;
  redgifsId: string | null;
}

export interface CookieComment {
  id: string;
  subreddit: string;
  body: string;
  score: number;
  createdUtc: Date;
  parentId: string;
  linkTitle: string;
}

export interface RemovedPost {
  title: string;
  subreddit: string;
  reason: string;
  score: number;
  url: string;
}

export type ShadowbanStatus = 'clean' | 'shadowbanned' | 'unknown';

// ============ RATE LIMITER ============

class RateLimiter {
  private lastRequest: number = 0;
  private readonly minIntervalMs: number;

  constructor(minIntervalMs: number) {
    this.minIntervalMs = minIntervalMs;
  }

  async wait(): Promise<void> {
    const now = Date.now();
    const elapsed = now - this.lastRequest;
    if (elapsed < this.minIntervalMs) {
      const waitTime = this.minIntervalMs - elapsed;
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
    this.lastRequest = Date.now();
  }
}

// ============ CLIENT ============

export class RedditCookieClient {
  private cookies: string = '';
  private readonly userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
  private readonly baseUrl = 'https://old.reddit.com';
  private readonly rateLimiter = new RateLimiter(2000); // 1 req per 2 sec
  private initialized = false;

  constructor() {
    this.loadCookies();
  }

  private loadCookies(): void {
    const cookiePath = join(homedir(), '.clawdbot', 'secrets', 'reddit-cookies.json');
    
    if (!existsSync(cookiePath)) {
      console.warn('[CookieClient] Cookie file not found at', cookiePath);
      return;
    }

    try {
      const raw = readFileSync(cookiePath, 'utf-8');
      const entries: CookieEntry[] = JSON.parse(raw);
      
      // Filter to reddit.com cookies and build cookie string
      const redditCookies = entries
        .filter(c => c.domain.includes('reddit.com'))
        .map(c => `${c.name}=${c.value}`)
        .join('; ');
      
      this.cookies = redditCookies;
      this.initialized = redditCookies.length > 0;
      
      if (this.initialized) {
        console.log(`[CookieClient] Loaded ${entries.filter(c => c.domain.includes('reddit.com')).length} Reddit cookies`);
      }
    } catch (err) {
      console.error('[CookieClient] Failed to load cookies:', err);
    }
  }

  isAvailable(): boolean {
    return this.initialized;
  }

  /**
   * Make an authenticated request to old.reddit.com
   */
  private async request<T = any>(path: string, useCookies = true): Promise<T | null> {
    await this.rateLimiter.wait();

    const url = `${this.baseUrl}${path}`;
    const headers: Record<string, string> = {
      'User-Agent': this.userAgent,
      'Accept': 'application/json',
    };

    if (useCookies && this.cookies) {
      headers['Cookie'] = this.cookies;
    }

    try {
      const response = await fetch(url, { headers, redirect: 'follow' });

      if (response.status === 404) {
        return null;
      }

      if (response.status === 429) {
        console.warn('[CookieClient] Rate limited (429). Backing off...');
        await new Promise(resolve => setTimeout(resolve, 10000));
        // Retry once
        const retryResponse = await fetch(url, { headers, redirect: 'follow' });
        if (!retryResponse.ok) return null;
        return retryResponse.json();
      }

      if (!response.ok) {
        console.error(`[CookieClient] HTTP ${response.status} for ${path}`);
        return null;
      }

      return response.json();
    } catch (err) {
      console.error(`[CookieClient] Request failed for ${path}:`, err);
      return null;
    }
  }

  // ============ HIGH-LEVEL METHODS ============

  /**
   * Get user profile info
   */
  async getUserAbout(username: string): Promise<CookieUserAbout | null> {
    const data = await this.request<any>(`/user/${username}/about.json`);
    if (!data?.data) return null;

    const d = data.data;
    return {
      id: d.id,
      name: d.name,
      created: d.created_utc ? new Date(d.created_utc * 1000) : null,
      linkKarma: d.link_karma ?? 0,
      commentKarma: d.comment_karma ?? 0,
      totalKarma: d.total_karma ?? (d.link_karma ?? 0) + (d.comment_karma ?? 0),
      isVerified: d.verified ?? false,
      hasVerifiedEmail: d.has_verified_email ?? false,
      isSuspended: d.is_suspended ?? false,
      iconUrl: d.icon_img ?? d.snoovatar_img ?? null,
      subreddit: d.subreddit ?? null,
    };
  }

  /**
   * Get user's posts with removal data
   * Fetches up to `limit` posts (max 100 per page, can paginate)
   */
  async getUserPosts(username: string, limit = 100): Promise<{ posts: CookiePost[]; after: string | null }> {
    const allPosts: CookiePost[] = [];
    let after: string | null = null;
    let remaining = limit;

    while (remaining > 0) {
      const pageSize = Math.min(remaining, 100);
      let path = `/user/${username}/submitted.json?limit=${pageSize}&raw_json=1`;
      if (after) path += `&after=${after}`;

      const data = await this.request<any>(path);
      if (!data?.data?.children || data.data.children.length === 0) break;

      for (const child of data.data.children) {
        const d = child.data;
        allPosts.push({
          id: d.id,
          fullname: d.name,
          subreddit: d.subreddit,
          title: d.title,
          url: d.url,
          score: d.score,
          upvoteRatio: d.upvote_ratio,
          numComments: d.num_comments,
          isNsfw: d.over_18 ?? false,
          selftext: d.selftext ?? '',
          author: d.author,
          createdUtc: new Date(d.created_utc * 1000),
          removedByCategory: d.removed_by_category ?? null,
          permalink: d.permalink,
          redgifsId: extractRedgifsId(d.url),
        });
      }

      after = data.data.after;
      remaining -= data.data.children.length;

      if (!after) break; // No more pages
    }

    return { posts: allPosts, after };
  }

  /**
   * Get user's comments
   */
  async getUserComments(username: string, limit = 100): Promise<{ comments: CookieComment[]; after: string | null }> {
    const allComments: CookieComment[] = [];
    let after: string | null = null;
    let remaining = limit;

    while (remaining > 0) {
      const pageSize = Math.min(remaining, 100);
      let path = `/user/${username}/comments.json?limit=${pageSize}&raw_json=1`;
      if (after) path += `&after=${after}`;

      const data = await this.request<any>(path);
      if (!data?.data?.children || data.data.children.length === 0) break;

      for (const child of data.data.children) {
        const d = child.data;
        allComments.push({
          id: d.id,
          subreddit: d.subreddit,
          body: d.body,
          score: d.score,
          createdUtc: new Date(d.created_utc * 1000),
          parentId: d.parent_id,
          linkTitle: d.link_title,
        });
      }

      after = data.data.after;
      remaining -= data.data.children.length;

      if (!after) break;
    }

    return { comments: allComments, after };
  }

  /**
   * Check shadowban status
   * Logic: fetch user profile WITHOUT cookies. If 404, they're shadowbanned.
   * Then fetch WITH cookies — if found, confirms shadowban (only logged-in can see them).
   */
  async checkShadowban(username: string): Promise<ShadowbanStatus> {
    try {
      // First: try without cookies (as anonymous user)
      await this.rateLimiter.wait();
      const anonUrl = `${this.baseUrl}/user/${username}/about.json`;
      const anonResponse = await fetch(anonUrl, {
        headers: {
          'User-Agent': this.userAgent,
          'Accept': 'application/json',
        },
        redirect: 'follow',
      });

      if (anonResponse.status === 404) {
        // Could be shadowbanned OR actually deleted
        // Try with cookies to confirm
        const authedData = await this.request<any>(`/user/${username}/about.json`);
        if (authedData?.data?.name) {
          // Found with cookies but not without = shadowbanned
          return 'shadowbanned';
        }
        // Not found with cookies either = deleted/doesn't exist
        return 'unknown';
      }

      // User visible anonymously = not shadowbanned
      return 'clean';
    } catch (err) {
      console.error('[CookieClient] Shadowban check error:', err);
      return 'unknown';
    }
  }

  /**
   * Extract removal status from fetched posts
   * Returns structured removal data
   */
  getRemovalStatus(posts: CookiePost[]): {
    removedPosts: RemovedPost[];
    removalRate: number;
    byReason: Record<string, number>;
  } {
    const removedPosts: RemovedPost[] = [];
    const byReason: Record<string, number> = {};

    for (const post of posts) {
      if (post.removedByCategory) {
        removedPosts.push({
          title: post.title,
          subreddit: post.subreddit,
          reason: post.removedByCategory,
          score: post.score,
          url: post.url,
        });
        byReason[post.removedByCategory] = (byReason[post.removedByCategory] || 0) + 1;
      }
    }

    const removalRate = posts.length > 0
      ? +((removedPosts.length / posts.length) * 100).toFixed(1)
      : 0;

    return { removedPosts, removalRate, byReason };
  }
}

/**
 * Extract RedGIFs ID from a URL
 */
function extractRedgifsId(url: string | null): string | null {
  if (!url) return null;
  const match = url.match(/redgifs\.com\/watch\/([a-zA-Z0-9]+)/i);
  return match ? match[1] : null;
}

// Singleton
let cookieClient: RedditCookieClient | null = null;

export function getCookieClient(): RedditCookieClient {
  if (!cookieClient) {
    cookieClient = new RedditCookieClient();
  }
  return cookieClient;
}
