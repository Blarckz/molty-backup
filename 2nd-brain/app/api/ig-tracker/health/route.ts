import { NextResponse } from 'next/server';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

const DATA_FILE = join(homedir(), '.clawdbot', 'ig-tracker', 'data-v2.json');

export async function GET() {
  try {
    if (!existsSync(DATA_FILE)) {
      return NextResponse.json({ accounts: [] });
    }

    const raw = readFileSync(DATA_FILE, 'utf-8');
    const data = JSON.parse(raw);

    const accounts = Object.entries(data.accounts || {}).map(([username, acc]: [string, any]) => {
      const latest = acc.latest || {};
      const history = acc.history || [];
      const recentPosts = acc.recent_posts || [];
      
      // Calculate 7d growth from history
      const now = new Date();
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const oldEntry = history.find((h: any) => new Date(h.timestamp) <= weekAgo);
      const growth_7d = oldEntry ? (latest.followers || 0) - (oldEntry.followers || 0) : 0;

      // Calculate 24h growth
      const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      const dayOldEntry = history.find((h: any) => new Date(h.timestamp) <= dayAgo);
      const growth_24h = dayOldEntry ? (latest.followers || 0) - (dayOldEntry.followers || 0) : 0;

      return {
        username,
        followers: latest.followers || 0,
        posts: latest.posts || 0,
        engagement_rate: latest.engagement_rate || 0,
        avg_views: latest.avg_views || 0,
        avg_likes: latest.avg_likes || 0,
        total_views: latest.total_views || 0,
        views_24h: latest.views_24h || 0,
        growth_24h,
        growth_7d,
        last_check: latest.last_browser_check || null,
        recent_posts: recentPosts,
        history: history.slice(-30), // Last 30 entries
      };
    });

    return NextResponse.json({ accounts });
  } catch (error) {
    console.error('Error loading health data:', error);
    return NextResponse.json({ error: 'Failed to load data' }, { status: 500 });
  }
}
