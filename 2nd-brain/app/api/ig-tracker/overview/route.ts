import { NextResponse } from 'next/server';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

const DATA_FILE = join(homedir(), '.clawdbot', 'ig-tracker', 'data-v2.json');
const ALERTS_FILE = join(homedir(), '.clawdbot', 'ig-tracker', 'alerts.json');

function calculateHealthScore(account: any): { level: string; score: number } {
  let score = 100;
  
  if ((account.engagement_rate || 0) < 1) score -= 30;
  else if ((account.engagement_rate || 0) < 2) score -= 15;
  
  if ((account.growth_24h || 0) < 0) score -= 20;
  else if ((account.growth_24h || 0) === 0 && (account.followers || 0) > 100) score -= 10;
  
  if ((account.avg_views || 0) > 0 && (account.views_24h || 0) === 0) score -= 15;
  
  const recentPosts = account.recent_posts?.length || 0;
  if (recentPosts === 0) score -= 20;
  else if (recentPosts < 3) score -= 10;
  
  score = Math.max(0, Math.min(100, score));
  
  let level = 'excellent';
  if (score < 40) level = 'critical';
  else if (score < 60) level = 'warning';
  else if (score < 80) level = 'good';
  
  return { level, score };
}

export async function GET() {
  try {
    if (!existsSync(DATA_FILE)) {
      return NextResponse.json({
        summary: { totalAccounts: 0, totalFollowers: 0, totalViews: 0, views24h: 0, followers24h: 0, topPerformer: null, needsAttention: 0 },
        topVideos: [],
        recentAlerts: [],
        healthSummary: { critical: 0, warning: 0, good: 0, excellent: 0 },
        lastUpdated: null,
      });
    }

    const raw = readFileSync(DATA_FILE, 'utf-8');
    const data = JSON.parse(raw);

    // Calculate summary
    let totalFollowers = 0;
    let totalViews = 0;
    let views24h = 0;
    let followers24h = 0;
    let topPerformer = '';
    let maxViews = 0;
    const healthSummary = { critical: 0, warning: 0, good: 0, excellent: 0 };
    const allVideos: any[] = [];

    for (const [username, acc] of Object.entries(data.accounts || {})) {
      const account = acc as any;
      const latest = account.latest || {};
      const posts = account.recent_posts || [];
      
      totalFollowers += latest.followers || 0;
      totalViews += latest.total_views || 0;
      views24h += latest.views_24h || 0;
      
      // Calculate 24h follower growth from history
      const history = account.history || [];
      const now = new Date();
      const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      const oldEntry = history.find((h: any) => new Date(h.timestamp) <= dayAgo);
      if (oldEntry) {
        followers24h += (latest.followers || 0) - (oldEntry.followers || 0);
      }
      
      // Track top performer
      if ((latest.total_views || 0) > maxViews) {
        maxViews = latest.total_views || 0;
        topPerformer = username;
      }
      
      // Calculate health
      const health = calculateHealthScore({
        ...latest,
        recent_posts: posts,
        growth_24h: oldEntry ? (latest.followers || 0) - (oldEntry.followers || 0) : 0,
      });
      healthSummary[health.level as keyof typeof healthSummary]++;
      
      // Collect videos
      for (const post of posts) {
        if (post.views > 0) {
          allVideos.push({
            id: post.id,
            username,
            views: post.views,
            likes: post.likes || 0,
            thumbnail: post.thumbnail,
            url: post.url,
          });
        }
      }
    }

    // Sort videos by views and take top 10
    allVideos.sort((a, b) => b.views - a.views);
    const topVideos = allVideos.slice(0, 10);

    // Load recent alerts
    let recentAlerts: any[] = [];
    if (existsSync(ALERTS_FILE)) {
      try {
        const alertsRaw = readFileSync(ALERTS_FILE, 'utf-8');
        const alerts = JSON.parse(alertsRaw);
        recentAlerts = (alerts.pending || []).slice(0, 5);
      } catch {}
    }

    return NextResponse.json({
      summary: {
        totalAccounts: Object.keys(data.accounts || {}).length,
        totalFollowers,
        totalViews,
        views24h,
        followers24h,
        topPerformer,
        needsAttention: healthSummary.critical + healthSummary.warning,
      },
      topVideos,
      recentAlerts,
      healthSummary,
      lastUpdated: data.last_updated,
    });
  } catch (error) {
    console.error('Error loading overview:', error);
    return NextResponse.json({ error: 'Failed to load data' }, { status: 500 });
  }
}
