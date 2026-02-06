import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import os from 'os';

const DATA_FILE_V2 = path.join(os.homedir(), '.clawdbot', 'ig-tracker', 'data-v2.json');
const ACCOUNTS_FILE = path.join(os.homedir(), '.clawdbot', 'ig-tracker', 'accounts.json');

interface ViewSnapshot {
  timestamp: string;
  total_views: number;
  post_views?: Record<string, number>;
}

interface HistoryEntry {
  timestamp: string;
  followers: number;
  engagement_rate?: number;
  total_views?: number;
  views_24h?: number;
}

interface RawPost {
  id: string;
  type: string;
  url?: string;
  likes: number;
  comments: number;
  views: number;
  thumbnail?: string;
  caption?: string;
  taken_at?: string;
}

interface PostHistoryEntry {
  username: string;
  type: string;
  taken_at?: string;
  snapshots: Array<{
    timestamp: string;
    views: number;
    likes: number;
    comments: number;
  }>;
}

interface RawAccountData {
  latest?: {
    followers: number;
    following: number;
    posts: number;
    is_private?: boolean;
    total_views?: number;
    views_24h?: number;
    avg_likes?: number;
    avg_views?: number;
    last_browser_check?: string;
  };
  history?: HistoryEntry[];
  recent_posts?: RawPost[];
  view_snapshots?: ViewSnapshot[];
}

interface TrackerData {
  last_updated?: string;
  accounts: Record<string, RawAccountData>;
  posts_history?: Record<string, PostHistoryEntry>;
}

export async function GET() {
  try {
    let dataRaw: string;
    
    try {
      await fs.access(DATA_FILE_V2);
      dataRaw = await fs.readFile(DATA_FILE_V2, 'utf-8');
    } catch {
      return NextResponse.json({
        status: 'not_configured',
        message: 'IG Tracker not configured',
        accounts: [],
        summary: null
      });
    }

    const data: TrackerData = JSON.parse(dataRaw);
    const now = Date.now();
    const h24 = 24 * 60 * 60 * 1000;
    const h7d = 7 * 24 * 60 * 60 * 1000;

    // Load accounts list
    let accountsList: string[] = [];
    try {
      const accountsRaw = await fs.readFile(ACCOUNTS_FILE, 'utf-8');
      accountsList = JSON.parse(accountsRaw);
    } catch {}

    // Process each account
    const accounts = Object.entries(data.accounts || {}).map(([username, accData]) => {
      const latest = accData.latest ?? {
        followers: 0,
        following: 0,
        posts: 0,
        total_views: 0,
        views_24h: 0,
        avg_likes: 0,
        avg_views: 0
      };
      const history = accData.history || [];
      const viewSnapshots = accData.view_snapshots || [];
      const recentPosts = accData.recent_posts || [];
      
      // Get latest view snapshot with per-post data
      const latestViewSnapshot = viewSnapshots.length > 0 ? viewSnapshots[viewSnapshots.length - 1] : null;
      const postViewsMap = latestViewSnapshot?.post_views || {};
      
      // Get posts_history data for this user
      const userPostsHistory: Record<string, PostHistoryEntry> = {};
      if (data.posts_history) {
        for (const [postId, postData] of Object.entries(data.posts_history)) {
          if (postData.username === username) {
            userPostsHistory[postId] = postData;
          }
        }
      }
      
      // Enrich posts with view data from view_snapshots and likes/comments from posts_history
      const enrichedPosts = recentPosts.map(post => {
        const viewsFromSnapshot = postViewsMap[post.id] || 0;
        const postHistory = userPostsHistory[post.id];
        const latestPostSnapshot = postHistory?.snapshots?.[postHistory.snapshots.length - 1];
        
        return {
          ...post,
          views: viewsFromSnapshot || post.views || 0,
          likes: latestPostSnapshot?.likes || post.likes || 0,
          comments: latestPostSnapshot?.comments || post.comments || 0,
        };
      }).sort((a, b) => b.views - a.views); // Sort by views desc
      
      // Calculate total views and engagement from enriched posts
      const totalViewsFromPosts = enrichedPosts.reduce((sum, p) => sum + p.views, 0);
      const totalLikes = enrichedPosts.reduce((sum, p) => sum + p.likes, 0);
      const totalComments = enrichedPosts.reduce((sum, p) => sum + p.comments, 0);
      const postCount = enrichedPosts.length;
      
      // Use the higher of calculated or stored total views
      const totalViews = Math.max(totalViewsFromPosts, latest.total_views || 0);
      
      // Calculate averages
      const avgViewsAllTime = postCount > 0 ? Math.round(totalViews / postCount) : 0;
      const avgLikes = postCount > 0 ? Math.round(totalLikes / postCount) : 0;
      const avgComments = postCount > 0 ? Math.round(totalComments / postCount) : 0;
      
      // Calculate engagement rate: (likes + comments) / followers * 100
      const followers = latest.followers || 0;
      const engagementRate = followers > 0 && postCount > 0
        ? ((totalLikes + totalComments) / postCount) / followers * 100
        : 0;
      
      // Calculate views gained from view_snapshots (use first non-zero to latest)
      let views24h = 0;
      let viewsToday = 0;
      if (viewSnapshots.length >= 2) {
        const latestSnapshot = viewSnapshots[viewSnapshots.length - 1];
        const latestViews = latestSnapshot.total_views || 0;
        const latestTime = new Date(latestSnapshot.timestamp).getTime();
        
        // Find first snapshot with meaningful data (>0 views or first of today)
        const firstValidSnapshot = viewSnapshots.find(s => (s.total_views || 0) > 0) || viewSnapshots[0];
        const firstViews = firstValidSnapshot.total_views || 0;
        
        // Views gained since first snapshot (effectively "today" since tracking just started)
        viewsToday = latestViews - firstViews;
        
        // Try to find 24h ago snapshot
        const snapshot24hAgo = [...viewSnapshots].reverse().find(s => {
          const sTime = new Date(s.timestamp).getTime();
          return latestTime - sTime >= h24 * 0.8;
        });
        
        if (snapshot24hAgo && (snapshot24hAgo.total_views || 0) > 0) {
          views24h = Math.max(0, latestViews - (snapshot24hAgo.total_views || 0));
        } else {
          // Fallback to views gained today
          views24h = Math.max(0, viewsToday);
        }
      }
      
      // Also check history for view deltas
      if (views24h === 0 && history.length >= 2) {
        const historyWithViews = history.filter(h => (h.total_views || 0) > 0);
        if (historyWithViews.length >= 2) {
          const first = historyWithViews[0];
          const last = historyWithViews[historyWithViews.length - 1];
          views24h = Math.max(0, (last.total_views || 0) - (first.total_views || 0));
        }
      }
      
      // Calculate follower growth from history
      let growth24h = 0;
      let growth7d = 0;
      if (history.length >= 2) {
        const latestHistory = history[history.length - 1];
        const latestTime = new Date(latestHistory.timestamp).getTime();
        
        // 24h growth
        const history24hAgo = history.find(h => {
          const hTime = new Date(h.timestamp).getTime();
          return latestTime - hTime >= h24 * 0.8;
        });
        if (history24hAgo) {
          growth24h = latestHistory.followers - history24hAgo.followers;
        }
        
        // 7d growth (or since tracking started if <7d of data)
        const history7dAgo = history.find(h => {
          const hTime = new Date(h.timestamp).getTime();
          return latestTime - hTime >= h7d * 0.8;
        });
        if (history7dAgo) {
          growth7d = latestHistory.followers - history7dAgo.followers;
        } else {
          // Less than 7 days of data - use oldest available
          const oldestHistory = history[0];
          growth7d = latestHistory.followers - oldestHistory.followers;
        }
      }
      
      // Calculate avg views for different periods from view_snapshots
      let avgViews7d = avgViewsAllTime;
      if (viewSnapshots.length >= 2) {
        const latestSnapshot = viewSnapshots[viewSnapshots.length - 1];
        const latestTime = new Date(latestSnapshot.timestamp).getTime();
        
        const snapshot7dAgo = viewSnapshots.find(s => {
          const sTime = new Date(s.timestamp).getTime();
          return latestTime - sTime >= h7d * 0.8;
        });
        
        if (snapshot7dAgo && postCount > 0) {
          const viewsGained7d = (latestSnapshot.total_views || 0) - (snapshot7dAgo.total_views || 0);
          // Estimate posts in 7d (rough: assume consistent posting)
          avgViews7d = Math.round(viewsGained7d / Math.max(1, Math.min(postCount, 7)));
        }
      }
      
      // Top post
      const topPost = enrichedPosts.length > 0 ? enrichedPosts[0] : null;
      
      // Viral score: how much top post outperforms average
      const viralScore = topPost && avgViewsAllTime > 0 
        ? Math.round((topPost.views / avgViewsAllTime) * 100) / 100 
        : 1;
      
      // Views velocity (views per hour in last 24h)
      const viewsVelocity = views24h > 0 ? Math.round(views24h / 24) : 0;
      
      // Velocity trend: compare last 6h vs previous 6h
      let velocityTrend: 'up' | 'down' | 'stable' = 'stable';
      if (viewSnapshots.length >= 3) {
        const now = Date.now();
        const h6 = 6 * 60 * 60 * 1000;
        const h12 = 12 * 60 * 60 * 1000;
        
        // Find snapshots for recent 6h and previous 6h
        const recent = viewSnapshots.filter(s => {
          const t = new Date(s.timestamp).getTime();
          return now - t <= h6;
        });
        const older = viewSnapshots.filter(s => {
          const t = new Date(s.timestamp).getTime();
          return now - t > h6 && now - t <= h12;
        });
        
        if (recent.length >= 1 && older.length >= 1) {
          const recentFirst = recent[0];
          const recentLast = recent[recent.length - 1];
          const olderFirst = older[0];
          const olderLast = older[older.length - 1];
          
          const recentGain = (recentLast.total_views || 0) - (recentFirst.total_views || 0);
          const olderGain = (olderLast.total_views || 0) - (olderFirst.total_views || 0);
          
          if (recentGain > olderGain * 1.2) velocityTrend = 'up';
          else if (recentGain < olderGain * 0.8) velocityTrend = 'down';
        }
      }
      
      // Build sparkline data from history (last 6 entries)
      const sparklineData = history.slice(-6).map(h => h.total_views || 0);
      
      return {
        username,
        followers: latest.followers || 0,
        following: latest.following || 0,
        posts: latest.posts || postCount,
        
        // Views
        total_views: totalViews,
        views_24h: views24h,
        views_velocity: viewsVelocity,
        velocity_trend: velocityTrend,
        sparkline: sparklineData,
        
        // Averages
        avg_views_all_time: avgViewsAllTime,
        avg_views_7d: avgViews7d,
        avg_likes: avgLikes,
        avg_comments: avgComments,
        
        // Engagement
        engagement_rate: Math.round(engagementRate * 100) / 100,
        total_likes: totalLikes,
        total_comments: totalComments,
        
        // Growth
        growth_24h: growth24h,
        growth_7d: growth7d,
        
        // Performance
        top_post_views: topPost?.views || 0,
        viral_score: viralScore,
        
        // Posts
        recent_posts: enrichedPosts.slice(0, 12),
        
        // History for charts
        history: history.slice(-30).map(h => ({
          timestamp: h.timestamp,
          followers: h.followers,
          total_views: h.total_views || 0
        })),
        
        // Metadata
        is_private: latest.is_private,
        last_updated: latest.last_browser_check,
        error: undefined
      };
    });

    // Sort by total views descending by default
    accounts.sort((a, b) => b.total_views - a.total_views);

    // Calculate summary stats
    const totalAccounts = accounts.length;
    const totalFollowers = accounts.reduce((sum, a) => sum + a.followers, 0);
    const totalViews = accounts.reduce((sum, a) => sum + a.total_views, 0);
    // totalViews24h will be set after dailyTimeline is built
    let totalViews24h = 0;
    const totalGrowth24h = accounts.reduce((sum, a) => sum + a.growth_24h, 0);
    const totalGrowth7d = accounts.reduce((sum, a) => sum + a.growth_7d, 0);
    const totalLikes = accounts.reduce((sum, a) => sum + a.total_likes, 0);
    const totalComments = accounts.reduce((sum, a) => sum + a.total_comments, 0);
    const totalPosts = accounts.reduce((sum, a) => sum + a.posts, 0);
    
    const avgEngagement = totalAccounts > 0
      ? accounts.reduce((sum, a) => sum + a.engagement_rate, 0) / totalAccounts
      : 0;
    
    const avgViewsPerPost = totalPosts > 0 ? Math.round(totalViews / totalPosts) : 0;
    const avgViewsPerAccount = totalAccounts > 0 ? Math.round(totalViews / totalAccounts) : 0;
    
    // Top performer
    const topPerformer = accounts.length > 0 ? accounts[0] : null;
    
    // Fastest growing
    const fastestGrowing = [...accounts].sort((a, b) => b.views_24h - a.views_24h)[0] || null;
    
    // Most viral (highest single post)
    const mostViral = [...accounts].sort((a, b) => b.top_post_views - a.top_post_views)[0] || null;

    // Build DAILY views data from RAW view_snapshots (most accurate source)
    // Strategy: For each day, get the LAST snapshot for EACH account, then SUM across accounts
    
    // Step 1: Get all unique days from view_snapshots
    const allDays = new Set<string>();
    const rawAccounts = data.accounts || {};
    for (const [username, accData] of Object.entries(rawAccounts)) {
      const snapshots = (accData as RawAccountData).view_snapshots || [];
      for (const s of snapshots) {
        allDays.add(s.timestamp.slice(0, 10));
      }
    }
    const sortedDays = Array.from(allDays).sort();
    
    // Step 2: For each day, calculate total views from view_snapshots
    const dailyTimeline: Array<{ date: string; views: number; followers: number; viewsGained: number; followersGained: number }> = [];
    
    // Track last known views per account
    const lastKnownViews: Record<string, number> = {};
    for (const username of Object.keys(rawAccounts)) {
      lastKnownViews[username] = 0;
    }
    
    for (const day of sortedDays) {
      // Update last known values from view_snapshots for this day
      for (const [username, accData] of Object.entries(rawAccounts)) {
        const snapshots = (accData as RawAccountData).view_snapshots || [];
        const daySnapshots = snapshots.filter(s => s.timestamp.slice(0, 10) === day);
        if (daySnapshots.length > 0) {
          // Get the latest snapshot for this day
          const latestSnapshot = daySnapshots.reduce((latest, s) => 
            s.timestamp > latest.timestamp ? s : latest
          );
          lastKnownViews[username] = latestSnapshot.total_views || lastKnownViews[username];
        }
      }
      
      // Sum all accounts' last known views for this day
      const totalViewsForDay = Object.values(lastKnownViews).reduce((sum, v) => sum + v, 0);
      
      const prevEntry = dailyTimeline.length > 0 ? dailyTimeline[dailyTimeline.length - 1] : null;
      
      dailyTimeline.push({
        date: day,
        views: totalViewsForDay,
        followers: totalFollowers, // Use current total since we don't track daily followers
        viewsGained: prevEntry ? Math.max(0, totalViewsForDay - prevEntry.views) : 0,
        followersGained: 0 // Not tracking daily follower changes
      });
    }
    
    // Set totalViews24h from today's entry in dailyTimeline
    const todayKey = new Date().toISOString().slice(0, 10);
    const todayEntry = dailyTimeline.find(d => d.date === todayKey);
    totalViews24h = todayEntry?.viewsGained || 0;
    
    // Also build hourly timeline for today (more granular view)
    // Same strategy: sum each account's latest known views per hour
    // (todayKey already defined above)
    const hourlyTimeline: Array<{ timestamp: string; views: number }> = [];
    
    // Get all unique hours for today
    const allHours = new Set<string>();
    for (const acc of accounts) {
      for (const h of acc.history || []) {
        if (h.timestamp.startsWith(todayKey)) {
          allHours.add(h.timestamp.slice(0, 13));
        }
      }
    }
    const sortedHours = Array.from(allHours).sort();
    
    // Track last known views per account for hourly
    const hourlyLastKnown: Record<string, number> = {};
    for (const acc of accounts) {
      // Initialize with last known value before today
      const beforeToday = (acc.history || [])
        .filter(h => !h.timestamp.startsWith(todayKey))
        .sort((a, b) => b.timestamp.localeCompare(a.timestamp))[0];
      hourlyLastKnown[acc.username] = beforeToday?.total_views || 0;
    }
    
    for (const hourKey of sortedHours) {
      for (const acc of accounts) {
        const hourEntries = (acc.history || []).filter(h => h.timestamp.slice(0, 13) === hourKey);
        if (hourEntries.length > 0) {
          const latestEntry = hourEntries.reduce((latest, h) => 
            h.timestamp > latest.timestamp ? h : latest
          );
          if ((latestEntry.total_views || 0) > 0) {
            hourlyLastKnown[acc.username] = latestEntry.total_views || hourlyLastKnown[acc.username];
          }
        }
      }
      
      const totalViewsForHour = Object.values(hourlyLastKnown).reduce((sum, v) => sum + v, 0);
      hourlyTimeline.push({ timestamp: hourKey + ':00:00Z', views: totalViewsForHour });
    }

    return NextResponse.json({
      status: 'ok',
      last_updated: data.last_updated || null,
      tracked_count: accountsList.length,
      summary: {
        total_accounts: totalAccounts,
        total_followers: totalFollowers,
        total_views: totalViews,
        total_views_24h: totalViews24h,
        total_growth_24h: totalGrowth24h,
        total_growth_7d: totalGrowth7d,
        total_likes: totalLikes,
        total_comments: totalComments,
        total_posts: totalPosts,
        avg_engagement: Math.round(avgEngagement * 100) / 100,
        avg_views_per_post: avgViewsPerPost,
        avg_views_per_account: avgViewsPerAccount,
        top_performer: topPerformer ? {
          username: topPerformer.username,
          views: topPerformer.total_views,
          views_24h: topPerformer.views_24h,
          followers_growth: topPerformer.growth_24h
        } : null,
        fastest_growing: fastestGrowing ? {
          username: fastestGrowing.username,
          views_24h: fastestGrowing.views_24h,
          followers_growth_24h: fastestGrowing.growth_24h,
          followers_growth_7d: fastestGrowing.growth_7d
        } : null,
        most_viral: mostViral ? {
          username: mostViral.username,
          top_post_views: mostViral.top_post_views,
          viral_score: mostViral.viral_score
        } : null,
        daily_timeline: dailyTimeline.slice(-30), // Last 30 days
        hourly_timeline: hourlyTimeline // Today's hourly data
      },
      accounts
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
