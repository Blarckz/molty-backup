import { NextResponse } from 'next/server';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

const DATA_FILE = join(homedir(), '.clawdbot', 'ig-tracker', 'data-v2.json');

export async function GET() {
  try {
    if (!existsSync(DATA_FILE)) {
      return NextResponse.json({ videos: [] });
    }

    const raw = readFileSync(DATA_FILE, 'utf-8');
    const data = JSON.parse(raw);

    const videos: any[] = [];

    for (const [username, acc] of Object.entries(data.accounts || {})) {
      const account = acc as any;
      const posts = account.recent_posts || [];
      const followers = account.latest?.followers || 1;

      for (const post of posts) {
        if (post.type === 'video' || post.views > 0) {
          const likes = post.likes || 0;
          const comments = post.comments || 0;
          const views = post.views || 0;
          
          // Calculate engagement rate for this post
          const engagement = followers > 0 
            ? ((likes + comments) / followers) * 100 
            : 0;

          videos.push({
            id: post.id,
            username,
            views,
            likes,
            comments,
            caption: post.caption || null,
            url: post.url || `https://instagram.com/p/${post.id}`,
            thumbnail: post.thumbnail || null,
            posted_at: post.posted_at || null,
            engagement: Math.round(engagement * 100) / 100,
          });
        }
      }
    }

    // Sort by views by default
    videos.sort((a, b) => (b.views || 0) - (a.views || 0));

    return NextResponse.json({ videos });
  } catch (error) {
    console.error('Error loading leaderboard data:', error);
    return NextResponse.json({ error: 'Failed to load data' }, { status: 500 });
  }
}
