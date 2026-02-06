/**
 * Reddit API Client with Token Pool Management
 * 
 * Uses multiple OAuth apps to distribute rate limits.
 * Each app gets 100 req/min from Reddit.
 * 
 * Endpoints used:
 * - GET /user/{username}/about.json — User profile (karma, age, etc.)
 * - GET /user/{username}/submitted.json — User's posts
 * - GET /user/{username}/comments.json — User's comments
 * - GET /r/{subreddit}/about.json — Subreddit info
 * - GET /r/{subreddit}/about/rules.json — Subreddit rules
 * - GET /api/info.json?id=t3_{id} — Post info by ID
 * - GET /r/{subreddit}/new.json — New posts in subreddit
 * - GET /r/{subreddit}/hot.json — Hot posts in subreddit
 */

interface OAuthApp {
  clientId: string;
  clientSecret: string;
  username: string;
  password: string;
  accessToken?: string;
  tokenExpiry?: number;
  requestCount: number;
  lastReset: number;
}

interface RateLimitState {
  remaining: number;
  reset: number;
  used: number;
}

export class RedditApiClient {
  private apps: OAuthApp[] = [];
  private currentAppIndex = 0;
  private readonly MAX_REQUESTS_PER_MINUTE = 95; // Leave buffer below 100
  private readonly BASE_URL = 'https://oauth.reddit.com';
  private readonly AUTH_URL = 'https://www.reddit.com/api/v1/access_token';
  private readonly USER_AGENT = 'RedditPulse/1.0.0 (analytics platform)';

  constructor(apps: Array<{ clientId: string; clientSecret: string; username: string; password: string }>) {
    this.apps = apps.map(app => ({
      ...app,
      requestCount: 0,
      lastReset: Date.now(),
    }));
  }

  /**
   * Get the next available app (round-robin with rate limit awareness)
   */
  private getNextApp(): OAuthApp {
    const now = Date.now();
    
    // Try each app until we find one with available rate limit
    for (let i = 0; i < this.apps.length; i++) {
      const idx = (this.currentAppIndex + i) % this.apps.length;
      const app = this.apps[idx];
      
      // Reset counter if minute has passed
      if (now - app.lastReset >= 60000) {
        app.requestCount = 0;
        app.lastReset = now;
      }
      
      if (app.requestCount < this.MAX_REQUESTS_PER_MINUTE) {
        this.currentAppIndex = (idx + 1) % this.apps.length;
        return app;
      }
    }
    
    // All apps exhausted — wait for reset
    const earliestReset = Math.min(...this.apps.map(a => a.lastReset + 60000));
    const waitMs = Math.max(0, earliestReset - now);
    throw new Error(`Rate limited across all ${this.apps.length} apps. Wait ${waitMs}ms.`);
  }

  /**
   * Authenticate an OAuth app (client_credentials grant for public data)
   */
  private async authenticate(app: OAuthApp): Promise<string> {
    if (app.accessToken && app.tokenExpiry && Date.now() < app.tokenExpiry) {
      return app.accessToken;
    }

    const auth = Buffer.from(`${app.clientId}:${app.clientSecret}`).toString('base64');
    
    const response = await fetch(this.AUTH_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': this.USER_AGENT,
      },
      body: new URLSearchParams({
        grant_type: 'password',
        username: app.username,
        password: app.password,
      }),
    });

    if (!response.ok) {
      throw new Error(`Reddit auth failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    app.accessToken = data.access_token;
    app.tokenExpiry = Date.now() + (data.expires_in * 1000) - 60000; // 1 min buffer
    
    return app.accessToken!;
  }

  /**
   * Make an authenticated request to Reddit API
   */
  async request<T = any>(endpoint: string, params?: Record<string, string>): Promise<T> {
    const app = this.getNextApp();
    const token = await this.authenticate(app);
    
    const url = new URL(`${this.BASE_URL}${endpoint}`);
    if (params) {
      Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
    }
    // Always request JSON
    url.searchParams.set('raw_json', '1');

    const response = await fetch(url.toString(), {
      headers: {
        'Authorization': `Bearer ${token}`,
        'User-Agent': this.USER_AGENT,
      },
    });

    app.requestCount++;

    // Parse rate limit headers
    const remaining = response.headers.get('x-ratelimit-remaining');
    const reset = response.headers.get('x-ratelimit-reset');
    if (remaining) {
      const remainingNum = parseFloat(remaining);
      if (remainingNum <= 5) {
        console.warn(`[RedditAPI] App ${app.clientId.slice(0, 8)}... low rate limit: ${remainingNum} remaining`);
      }
    }

    if (response.status === 429) {
      // Rate limited — mark this app as exhausted
      app.requestCount = this.MAX_REQUESTS_PER_MINUTE;
      throw new Error('Reddit rate limited (429). Retrying with next app...');
    }

    if (response.status === 404) {
      return null as T; // User not found / shadowbanned / deleted
    }

    if (!response.ok) {
      throw new Error(`Reddit API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  // ============ HIGH-LEVEL METHODS ============

  /**
   * Get user profile info (karma, account age, etc.)
   * Returns null if shadowbanned/deleted
   */
  async getUserAbout(username: string) {
    const data = await this.request<any>(`/user/${username}/about.json`);
    if (!data) return null; // Shadowbanned or deleted
    
    return {
      id: data.data?.id,
      name: data.data?.name,
      created: data.data?.created_utc ? new Date(data.data.created_utc * 1000) : null,
      linkKarma: data.data?.link_karma ?? 0,
      commentKarma: data.data?.comment_karma ?? 0,
      totalKarma: data.data?.total_karma ?? 0,
      isVerified: data.data?.verified ?? false,
      hasVerifiedEmail: data.data?.has_verified_email ?? false,
      isSuspended: data.data?.is_suspended ?? false,
      iconUrl: data.data?.icon_img ?? null,
      subreddit: data.data?.subreddit ?? null, // User's profile subreddit
    };
  }

  /**
   * Get user's recent posts
   */
  async getUserPosts(username: string, limit = 25, after?: string) {
    const params: Record<string, string> = { limit: String(limit) };
    if (after) params.after = after;
    
    const data = await this.request<any>(`/user/${username}/submitted.json`, params);
    if (!data?.data?.children) return { posts: [], after: null };
    
    return {
      posts: data.data.children.map((child: any) => ({
        id: child.data.id,
        fullname: child.data.name, // t3_xxxxx
        subreddit: child.data.subreddit,
        title: child.data.title,
        url: child.data.url,
        score: child.data.score,
        upvoteRatio: child.data.upvote_ratio,
        numComments: child.data.num_comments,
        isNsfw: child.data.over_18,
        selftext: child.data.selftext,
        author: child.data.author,
        createdUtc: new Date(child.data.created_utc * 1000),
        removedByCategory: child.data.removed_by_category ?? null,
        permalink: child.data.permalink,
        // Extract RedGIFs ID if present
        redgifsId: extractRedgifsId(child.data.url),
      })),
      after: data.data.after,
    };
  }

  /**
   * Get user's recent comments
   */
  async getUserComments(username: string, limit = 25, after?: string) {
    const params: Record<string, string> = { limit: String(limit) };
    if (after) params.after = after;
    
    const data = await this.request<any>(`/user/${username}/comments.json`, params);
    if (!data?.data?.children) return { comments: [], after: null };
    
    return {
      comments: data.data.children.map((child: any) => ({
        id: child.data.id,
        subreddit: child.data.subreddit,
        body: child.data.body,
        score: child.data.score,
        createdUtc: new Date(child.data.created_utc * 1000),
        parentId: child.data.parent_id,
        linkTitle: child.data.link_title,
      })),
      after: data.data.after,
    };
  }

  /**
   * Get subreddit info
   */
  async getSubredditAbout(subreddit: string) {
    const data = await this.request<any>(`/r/${subreddit}/about.json`);
    if (!data?.data) return null;
    
    return {
      id: data.data.id,
      name: data.data.display_name,
      title: data.data.title,
      description: data.data.public_description,
      subscribers: data.data.subscribers,
      activeUsers: data.data.accounts_active,
      isNsfw: data.data.over18,
      createdUtc: new Date(data.data.created_utc * 1000),
      sidebar: data.data.description, // Sidebar markdown
      rules: data.data.submit_text,
      allowImages: data.data.allow_images,
      allowVideos: data.data.allow_videos,
      allowLinks: data.data.allow_links ?? true,
      spoilersEnabled: data.data.spoilers_enabled,
    };
  }

  /**
   * Get subreddit rules
   */
  async getSubredditRules(subreddit: string) {
    const data = await this.request<any>(`/r/${subreddit}/about/rules.json`);
    if (!data?.rules) return [];
    
    return data.rules.map((rule: any) => ({
      shortName: rule.short_name,
      description: rule.description,
      violationReason: rule.violation_reason,
      priority: rule.priority,
    }));
  }

  /**
   * Get post info by ID (for removal detection)
   */
  async getPostInfo(postId: string) {
    const data = await this.request<any>(`/api/info.json`, { id: `t3_${postId}` });
    if (!data?.data?.children?.[0]) return null;
    
    const post = data.data.children[0].data;
    return {
      id: post.id,
      author: post.author,
      selftext: post.selftext,
      score: post.score,
      upvoteRatio: post.upvote_ratio,
      numComments: post.num_comments,
      removedByCategory: post.removed_by_category ?? null,
      isRemoved: post.selftext === '[removed]' || post.removed_by_category != null,
      isDeleted: post.author === '[deleted]' || post.selftext === '[deleted]',
    };
  }

  /**
   * Check if user is shadowbanned
   * Returns: true = shadowbanned, false = not, null = error
   */
  async checkShadowban(username: string): Promise<boolean | null> {
    try {
      const result = await this.getUserAbout(username);
      if (result === null) return true; // 404 = shadowbanned
      if (result.isSuspended) return true; // Suspended
      return false;
    } catch {
      return null; // Error — can't determine
    }
  }

  /**
   * Get capacity info
   */
  getCapacity() {
    const now = Date.now();
    return {
      totalApps: this.apps.length,
      maxRequestsPerMinute: this.apps.length * this.MAX_REQUESTS_PER_MINUTE,
      currentUsage: this.apps.map((app, i) => ({
        index: i,
        clientId: app.clientId.slice(0, 8) + '...',
        requestsUsed: app.requestCount,
        maxRequests: this.MAX_REQUESTS_PER_MINUTE,
        resetsIn: Math.max(0, (app.lastReset + 60000) - now),
      })),
    };
  }
}

/**
 * Extract RedGIFs ID from a URL
 * e.g., "https://www.redgifs.com/watch/abcxyz" → "abcxyz"
 */
function extractRedgifsId(url: string | null): string | null {
  if (!url) return null;
  const match = url.match(/redgifs\.com\/watch\/([a-zA-Z0-9]+)/i);
  return match ? match[1] : null;
}

// Singleton instance — initialized from env
let client: RedditApiClient | null = null;

export function getRedditClient(): RedditApiClient {
  if (!client) {
    // Parse OAuth apps from environment
    // Format: REDDIT_APPS=clientId:clientSecret:username:password,clientId2:...
    const appsStr = process.env.REDDIT_APPS || '';
    const apps = appsStr.split(',').filter(Boolean).map(appStr => {
      const [clientId, clientSecret, username, password] = appStr.split(':');
      return { clientId, clientSecret, username, password };
    });

    if (apps.length === 0) {
      // Fallback to single app config
      const clientId = process.env.REDDIT_CLIENT_ID;
      const clientSecret = process.env.REDDIT_CLIENT_SECRET;
      const username = process.env.REDDIT_USERNAME;
      const password = process.env.REDDIT_PASSWORD;
      
      if (clientId && clientSecret && username && password) {
        apps.push({ clientId, clientSecret, username, password });
      }
    }

    client = new RedditApiClient(apps);
  }
  return client;
}
