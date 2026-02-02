import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import os from 'os';

const DATA_FILE = path.join(os.homedir(), '.clawdbot', 'ig-tracker', 'data.json');
const DATA_FILE_V2 = path.join(os.homedir(), '.clawdbot', 'ig-tracker', 'data-v2.json');
const ACCOUNTS_FILE = path.join(os.homedir(), '.clawdbot', 'ig-tracker', 'accounts.json');

interface AccountMetrics {
  followers: number;
  following: number;
  posts: number;
  posts_24h?: number;
  posts_7d?: number;
  avg_likes: number;
  avg_comments: number;
  avg_views?: number;
  total_views_recent?: number;
  engagement_rate: number;
  bio?: string;
  is_private?: boolean;
  is_verified?: boolean;
  error?: string;
}

interface PostStats {
  id: string;
  type: string;
  taken_at: string;
  likes: number;
  comments: number;
  views: number;
  caption: string;
}

interface AccountData {
  latest?: AccountMetrics;
  history?: Array<{
    timestamp: string;
    followers: number;
    engagement_rate: number;
    posts_24h?: number;
    avg_views?: number;
  }>;
  recent_posts?: PostStats[];
}

interface PostHistoryEntry {
  username: string;
  type: string;
  taken_at: string;
  snapshots: Array<{
    timestamp: string;
    views: number;
    likes: number;
    comments: number;
  }>;
}

interface TrackerData {
  last_updated?: string;
  accounts: Record<string, AccountData>;
  posts_history?: Record<string, PostHistoryEntry>;
  snapshots?: Array<{
    timestamp: string;
    metrics: Record<string, AccountMetrics>;
  }>;
}

export async function GET() {
  try {
    // Try v2 data first, fall back to v1
    let dataRaw: string;
    let isV2 = false;
    
    try {
      await fs.access(DATA_FILE_V2);
      dataRaw = await fs.readFile(DATA_FILE_V2, 'utf-8');
      isV2 = true;
    } catch {
      try {
        await fs.access(DATA_FILE);
        dataRaw = await fs.readFile(DATA_FILE, 'utf-8');
      } catch {
        return NextResponse.json({
          status: 'not_configured',
          message: 'IG Tracker not configured. Run: python scripts/ig-tracker.py --login',
          accounts: [],
          summary: null
        });
      }
    }

    const data: TrackerData = JSON.parse(dataRaw);

    // Load accounts list
    let accountsList: string[] = [];
    try {
      const accountsRaw = await fs.readFile(ACCOUNTS_FILE, 'utf-8');
      accountsList = JSON.parse(accountsRaw);
    } catch {
      // No accounts file
    }

    // Build response
    const accounts = Object.entries(data.accounts || {}).map(([username, accData]) => {
      const latest: AccountMetrics = accData.latest || {} as AccountMetrics;
      const history = accData.history || [];
      const recentPosts = accData.recent_posts || [];
      
      // Calculate 24h growth
      let growth24h = 0;
      if (history.length >= 2) {
        const now = history[history.length - 1];
        const yesterday = history.find(h => {
          const diff = new Date(now.timestamp).getTime() - new Date(h.timestamp).getTime();
          return diff >= 20 * 60 * 60 * 1000;
        });
        if (yesterday) {
          growth24h = now.followers - yesterday.followers;
        }
      }

      // Calculate 7d growth
      let growth7d = 0;
      if (history.length >= 2) {
        const now = history[history.length - 1];
        const weekAgo = history.find(h => {
          const diff = new Date(now.timestamp).getTime() - new Date(h.timestamp).getTime();
          return diff >= 6 * 24 * 60 * 60 * 1000;
        });
        if (weekAgo) {
          growth7d = now.followers - weekAgo.followers;
        }
      }

      // Get total views from latest (stored as total_views, not total_views_recent)
      const totalViews = (latest as any).total_views || latest.total_views_recent || 0;
      const views24h = (latest as any).views_24h || 0;
      
      // Enrich recent_posts with data from posts_history if available
      const enrichedPosts = recentPosts.slice(0, 10).map((post: any) => {
        const postHistory = data.posts_history?.[post.id];
        if (postHistory?.snapshots?.length) {
          const latestSnapshot = postHistory.snapshots[postHistory.snapshots.length - 1];
          return {
            ...post,
            views: latestSnapshot.views || post.views || 0,
            likes: latestSnapshot.likes || post.likes || 0,
            comments: latestSnapshot.comments || post.comments || 0,
          };
        }
        return post;
      });

      return {
        username,
        followers: latest.followers || 0,
        following: latest.following || 0,
        posts: latest.posts || 0,
        posts_24h: latest.posts_24h || 0,
        posts_7d: latest.posts_7d || 0,
        avg_likes: latest.avg_likes || 0,
        avg_comments: latest.avg_comments || 0,
        avg_views: latest.avg_views || 0,
        total_views_recent: totalViews,
        views_24h: views24h,
        engagement_rate: latest.engagement_rate || 0,
        bio: latest.bio,
        is_private: latest.is_private,
        is_verified: latest.is_verified,
        error: latest.error,
        growth_24h: growth24h,
        growth_7d: growth7d,
        history: history.slice(-30),
        recent_posts: enrichedPosts,
        latest: {
          total_views: totalViews,
          views_24h: views24h,
          last_browser_check: (latest as any).last_browser_check
        }
      };
    });

    // Sort by followers descending
    accounts.sort((a, b) => b.followers - a.followers);

    // Calculate summary
    const summaryTotalFollowers = accounts.reduce((sum, a) => sum + (a.followers || 0), 0);
    const totalGrowth24h = accounts.reduce((sum, a) => sum + (a.growth_24h || 0), 0);
    const summaryTotalViews = accounts.reduce((sum, a) => sum + (a.total_views_recent || 0), 0);
    const summaryViews24h = accounts.reduce((sum, a) => sum + (a.views_24h || 0), 0);
    const totalPosts24h = accounts.reduce((sum, a) => sum + (a.posts_24h || 0), 0);
    const totalPosts7d = accounts.reduce((sum, a) => sum + (a.posts_7d || 0), 0);
    const avgEngagement = accounts.length > 0
      ? accounts.reduce((sum, a) => sum + (a.engagement_rate || 0), 0) / accounts.length
      : 0;
    const avgViews = accounts.length > 0
      ? accounts.reduce((sum, a) => sum + (a.avg_views || 0), 0) / accounts.length
      : 0;

    // Build posts_history response (only posts with multiple snapshots)
    const postsHistory: Record<string, {
      username: string;
      type: string;
      taken_at: string;
      snapshots: Array<{ timestamp: string; views: number; likes: number; comments: number }>;
      growth?: { views: number; likes: number };
    }> = {};
    
    if (data.posts_history) {
      for (const [postId, postData] of Object.entries(data.posts_history)) {
        if (postData.snapshots && postData.snapshots.length >= 1) {
          const snapshots = postData.snapshots.slice(-30); // Last 30 snapshots
          const first = snapshots[0];
          const last = snapshots[snapshots.length - 1];
          
          postsHistory[postId] = {
            ...postData,
            snapshots,
            growth: {
              views: last.views - first.views,
              likes: last.likes - first.likes
            }
          };
        }
      }
    }

    return NextResponse.json({
      status: 'ok',
      version: isV2 ? 'v2' : 'v1',
      last_updated: data.last_updated || null,
      tracked_count: accountsList.length,
      summary: {
        total_accounts: accounts.length,
        total_followers: summaryTotalFollowers,
        growth_24h: totalGrowth24h,
        avg_engagement: Math.round(avgEngagement * 100) / 100,
        avg_views: Math.round(avgViews),
        total_views_recent: summaryTotalViews,
        views_24h: summaryViews24h,
        posts_24h: totalPosts24h,
        posts_7d: totalPosts7d
      },
      accounts,
      posts_history: postsHistory
    });
  } catch (error) {
    console.error('IG Tracker API error:', error);
    return NextResponse.json({
      status: 'error',
      message: error instanceof Error ? error.message : 'Unknown error',
      accounts: [],
      summary: null
    }, { status: 500 });
  }
}
