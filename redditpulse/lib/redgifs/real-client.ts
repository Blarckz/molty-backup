/**
 * RedGIFs Real Client
 * 
 * Uses temporary auth tokens (no account needed) to fetch
 * GIF details including views, likes, and tags.
 * 
 * Rate limit: 1 request per 600ms to be respectful.
 */

// ============ TYPES ============

export interface RedgifsGifInfo {
  id: string;
  views: number;
  likes: number;
  tags: string[];
  duration: number;
  width: number;
  height: number;
  hasAudio: boolean;
  userName: string;
  createDate: number;
}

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
      await new Promise(resolve => setTimeout(resolve, this.minIntervalMs - elapsed));
    }
    this.lastRequest = Date.now();
  }
}

// ============ CLIENT ============

export class RedgifsRealClient {
  private token: string | null = null;
  private tokenExpiry: number = 0;
  private readonly baseUrl = 'https://api.redgifs.com';
  private readonly rateLimiter = new RateLimiter(600);
  private readonly userAgent = 'RedditPulse/1.0.0 (analytics platform)';

  /**
   * Get temporary auth token (no account needed)
   */
  private async authenticate(): Promise<string> {
    if (this.token && Date.now() < this.tokenExpiry) {
      return this.token;
    }

    console.log('[RedGIFs] Fetching temporary auth token...');
    
    const response = await fetch(`${this.baseUrl}/v2/auth/temporary`, {
      method: 'GET',
      headers: {
        'User-Agent': this.userAgent,
      },
    });

    if (!response.ok) {
      throw new Error(`RedGIFs auth failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    this.token = data.token;
    // Tokens last ~24h, refresh at 23h to be safe
    this.tokenExpiry = Date.now() + 23 * 60 * 60 * 1000;

    console.log('[RedGIFs] Auth token acquired');
    return this.token!;
  }

  /**
   * Fetch a single GIF's details
   */
  async getGif(id: string): Promise<RedgifsGifInfo | null> {
    await this.rateLimiter.wait();

    try {
      const token = await this.authenticate();
      const url = `${this.baseUrl}/v2/gifs/${id.toLowerCase()}`;

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'User-Agent': this.userAgent,
        },
      });

      if (response.status === 404) {
        return null;
      }

      if (response.status === 401) {
        // Token expired, clear and retry
        this.token = null;
        this.tokenExpiry = 0;
        const newToken = await this.authenticate();
        const retryResponse = await fetch(url, {
          headers: {
            'Authorization': `Bearer ${newToken}`,
            'User-Agent': this.userAgent,
          },
        });
        if (!retryResponse.ok) return null;
        const retryData = await retryResponse.json();
        return this.parseGif(retryData);
      }

      if (!response.ok) {
        console.error(`[RedGIFs] HTTP ${response.status} for ${id}`);
        return null;
      }

      const data = await response.json();
      return this.parseGif(data);
    } catch (err) {
      console.error(`[RedGIFs] Error fetching ${id}:`, err);
      return null;
    }
  }

  private parseGif(data: any): RedgifsGifInfo | null {
    if (!data?.gif) return null;
    const g = data.gif;
    return {
      id: g.id,
      views: g.views ?? 0,
      likes: g.likes ?? 0,
      tags: g.tags ?? [],
      duration: g.duration ?? 0,
      width: g.width ?? 0,
      height: g.height ?? 0,
      hasAudio: g.hasAudio ?? false,
      userName: g.userName ?? '',
      createDate: g.createDate ?? 0,
    };
  }

  /**
   * Batch fetch multiple GIFs
   * Returns a map of id -> info
   */
  async batchGetGifs(ids: string[]): Promise<Map<string, RedgifsGifInfo>> {
    const results = new Map<string, RedgifsGifInfo>();

    for (const id of ids) {
      try {
        const gif = await this.getGif(id);
        if (gif) {
          results.set(id, gif);
        }
      } catch (err) {
        console.error(`[RedGIFs] Batch error for ${id}:`, err);
      }
    }

    return results;
  }

  /**
   * Get total views across multiple GIF IDs
   * Returns { totalViews, totalLikes, gifCount, topGifs }
   */
  async getAggregateStats(ids: string[], maxGifs = 20): Promise<{
    totalViews: number;
    totalLikes: number;
    gifCount: number;
    topGifs: Array<{ id: string; views: number; likes: number; tags: string[] }>;
  }> {
    // Limit to avoid excessive API calls
    const limitedIds = ids.slice(0, maxGifs);
    const gifs = await this.batchGetGifs(limitedIds);

    let totalViews = 0;
    let totalLikes = 0;
    const topGifs: Array<{ id: string; views: number; likes: number; tags: string[] }> = [];

    for (const [id, gif] of gifs) {
      totalViews += gif.views;
      totalLikes += gif.likes;
      topGifs.push({
        id,
        views: gif.views,
        likes: gif.likes,
        tags: gif.tags,
      });
    }

    // Sort by views descending
    topGifs.sort((a, b) => b.views - a.views);

    return {
      totalViews,
      totalLikes,
      gifCount: gifs.size,
      topGifs: topGifs.slice(0, 5),
    };
  }
}

// Singleton
let realClient: RedgifsRealClient | null = null;

export function getRedgifsRealClient(): RedgifsRealClient {
  if (!realClient) {
    realClient = new RedgifsRealClient();
  }
  return realClient;
}
