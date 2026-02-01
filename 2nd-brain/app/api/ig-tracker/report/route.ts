import { NextResponse } from 'next/server';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

const DATA_FILE = join(homedir(), '.clawdbot', 'ig-tracker', 'data-v2.json');

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || '7d';

    if (!existsSync(DATA_FILE)) {
      return NextResponse.json({ error: 'No data' }, { status: 404 });
    }

    const raw = readFileSync(DATA_FILE, 'utf-8');
    const data = JSON.parse(raw);

    // Determine time range
    const now = new Date();
    let cutoffDate: Date;
    let periodLabel: string;

    switch (period) {
      case '24h':
        cutoffDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        periodLabel = 'Last 24 Hours';
        break;
      case '30d':
        cutoffDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        periodLabel = 'Last 30 Days';
        break;
      default:
        cutoffDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        periodLabel = 'Last 7 Days';
    }

    // Calculate stats
    let totalFollowers = 0;
    let totalViews = 0;
    let followersGrowth = 0;
    let viewsGrowth = 0;
    let totalEngagement = 0;
    let engagementCount = 0;
    let topPerformer = '';
    let topPerformerViews = 0;
    const allVideos: any[] = [];
    const accounts: any[] = [];

    for (const [username, acc] of Object.entries(data.accounts || {})) {
      const account = acc as any;
      const latest = account.latest || {};
      const history = account.history || [];
      const posts = account.recent_posts || [];

      // Current stats
      totalFollowers += latest.followers || 0;
      totalViews += latest.total_views || 0;

      if (latest.engagement_rate) {
        totalEngagement += latest.engagement_rate;
        engagementCount++;
      }

      // Find old data for comparison
      const oldEntry = history.find((h: any) => {
        const entryDate = new Date(h.timestamp);
        return entryDate <= cutoffDate;
      });

      if (oldEntry) {
        followersGrowth += (latest.followers || 0) - (oldEntry.followers || 0);
        viewsGrowth += (latest.total_views || 0) - (oldEntry.total_views || 0);
      }

      // Track top performer by views
      if ((latest.total_views || 0) > topPerformerViews) {
        topPerformerViews = latest.total_views || 0;
        topPerformer = username;
      }

      // Collect videos
      for (const post of posts) {
        if (post.views > 0) {
          allVideos.push({
            id: post.id,
            username,
            views: post.views,
            likes: post.likes || 0,
            caption: post.caption,
            thumbnail: post.thumbnail,
            url: post.url,
          });
        }
      }

      accounts.push({
        username,
        followers: latest.followers || 0,
        views: latest.total_views || 0,
        engagement: latest.engagement_rate || 0,
      });
    }

    // Sort videos by views
    allVideos.sort((a, b) => b.views - a.views);
    const topVideos = allVideos.slice(0, 10);

    // Calculate average engagement
    const avgEngagement = engagementCount > 0 
      ? Math.round((totalEngagement / engagementCount) * 10) / 10 
      : 0;

    return NextResponse.json({
      generated: now.toISOString(),
      period: periodLabel,
      summary: {
        totalAccounts: Object.keys(data.accounts || {}).length,
        totalFollowers,
        followersGrowth,
        totalViews,
        viewsGrowth,
        avgEngagement,
        topPerformer,
        topVideo: topVideos[0] || null,
      },
      accounts: accounts.sort((a, b) => b.views - a.views),
      topVideos,
    });
  } catch (error) {
    console.error('Error generating report:', error);
    return NextResponse.json({ error: 'Failed to generate report' }, { status: 500 });
  }
}
