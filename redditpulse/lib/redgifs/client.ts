/**
 * RedGIFs API Client
 * 
 * Endpoints:
 * - GET /v2/gifs/{id} — Get GIF details (views, likes, tags)
 * - GET /v2/users/{username}/search — Get user's GIFs
 * - GET /v2/search/gifs — Search GIFs by tags
 * 
 * Auth: Temporary token via POST /v2/auth/temporary
 * Rate limits: Undocumented but generous (seems ~200 req/min)
 */

interface RedgifsGif {
  id: string;
  createDate: number; // Unix timestamp
  hasAudio: boolean;
  width: number;
  height: number;
  likes: number;
  tags: string[];
  verified: boolean;
  views: number;
  duration: number;
  urls: {
    sd: string;
    hd: string;
    poster: string;
    thumbnail: string;
    vthumbnail: string;
  };
  userName: string;
  type: number; // 1 = GIF, 2 = Image
  avgColor: string;
}

export class RedgifsApiClient {
  private token: string | null = null;
  private tokenExpiry: number = 0;
  private readonly BASE_URL = 'https://api.redgifs.com';
  private requestCount = 0;
  private lastReset = Date.now();

  /**
   * Get temporary auth token
   */
  private async authenticate(): Promise<string> {
    if (this.token && Date.now() < this.tokenExpiry) {
      return this.token;
    }

    const response = await fetch(`${this.BASE_URL}/v2/auth/temporary`, {
      method: 'GET',
      headers: {
        'User-Agent': 'RedditPulse/1.0.0',
      },
    });

    if (!response.ok) {
      throw new Error(`RedGIFs auth failed: ${response.status}`);
    }

    const data = await response.json();
    this.token = data.token;
    this.tokenExpiry = Date.now() + 23 * 60 * 60 * 1000; // ~24h tokens
    
    return this.token!;
  }

  /**
   * Make authenticated request
   */
  private async request<T = any>(endpoint: string, params?: Record<string, string>): Promise<T> {
    const token = await this.authenticate();
    
    // Simple rate limiting
    const now = Date.now();
    if (now - this.lastReset >= 60000) {
      this.requestCount = 0;
      this.lastReset = now;
    }
    if (this.requestCount >= 180) {
      const waitMs = (this.lastReset + 60000) - now;
      await new Promise(resolve => setTimeout(resolve, waitMs));
      this.requestCount = 0;
      this.lastReset = Date.now();
    }

    const url = new URL(`${this.BASE_URL}${endpoint}`);
    if (params) {
      Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
    }

    const response = await fetch(url.toString(), {
      headers: {
        'Authorization': `Bearer ${token}`,
        'User-Agent': 'RedditPulse/1.0.0',
      },
    });

    this.requestCount++;

    if (response.status === 404) return null as T;
    
    if (!response.ok) {
      throw new Error(`RedGIFs API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  // ============ HIGH-LEVEL METHODS ============

  /**
   * Get GIF details (views, likes, tags, etc.)
   * This is the core method for view tracking.
   */
  async getGif(id: string): Promise<RedgifsGif | null> {
    const data = await this.request<any>(`/v2/gifs/${id.toLowerCase()}`);
    if (!data?.gif) return null;
    return data.gif as RedgifsGif;
  }

  /**
   * Get view count for a GIF
   */
  async getViews(id: string): Promise<number | null> {
    const gif = await this.getGif(id);
    return gif?.views ?? null;
  }

  /**
   * Get all GIFs by a RedGIFs user
   */
  async getUserGifs(username: string, page = 1, count = 40) {
    const data = await this.request<any>(`/v2/users/${username}/search`, {
      page: String(page),
      count: String(count),
      order: 'new',
    });
    
    if (!data?.gifs) return { gifs: [], total: 0, pages: 0 };
    
    return {
      gifs: data.gifs as RedgifsGif[],
      total: data.total ?? 0,
      pages: data.pages ?? 0,
    };
  }

  /**
   * Search GIFs by tags
   */
  async searchGifs(query: string, page = 1, count = 40, order: 'trending' | 'new' | 'top' = 'trending') {
    const data = await this.request<any>(`/v2/gifs/search`, {
      search_text: query,
      page: String(page),
      count: String(count),
      order,
    });
    
    if (!data?.gifs) return { gifs: [], total: 0 };
    
    return {
      gifs: data.gifs as RedgifsGif[],
      total: data.total ?? 0,
    };
  }

  /**
   * Get trending GIFs
   */
  async getTrending(page = 1, count = 40) {
    const data = await this.request<any>(`/v2/gifs/trending`, {
      page: String(page),
      count: String(count),
    });
    
    return {
      gifs: (data?.gifs ?? []) as RedgifsGif[],
      total: data?.total ?? 0,
    };
  }

  /**
   * Batch get view counts for multiple GIFs
   * Useful for tracking all posts in a sync cycle
   */
  async batchGetViews(ids: string[]): Promise<Map<string, { views: number; likes: number; tags: string[] }>> {
    const results = new Map();
    
    // Process in parallel with concurrency limit
    const CONCURRENCY = 5;
    for (let i = 0; i < ids.length; i += CONCURRENCY) {
      const batch = ids.slice(i, i + CONCURRENCY);
      const promises = batch.map(async (id) => {
        try {
          const gif = await this.getGif(id);
          if (gif) {
            results.set(id, {
              views: gif.views,
              likes: gif.likes,
              tags: gif.tags,
            });
          }
        } catch (err) {
          console.error(`RedGIFs error for ${id}:`, err);
        }
      });
      await Promise.all(promises);
    }
    
    return results;
  }
}

// Singleton
let client: RedgifsApiClient | null = null;

export function getRedgifsClient(): RedgifsApiClient {
  if (!client) {
    client = new RedgifsApiClient();
  }
  return client;
}
