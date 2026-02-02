import { NextResponse } from 'next/server';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

const DATA_FILE = join(homedir(), '.clawdbot', 'ig-tracker', 'data-v2.json');

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const format = searchParams.get('format') || 'json';

  if (!existsSync(DATA_FILE)) {
    return NextResponse.json({ error: 'No data' }, { status: 404 });
  }

  try {
    const raw = readFileSync(DATA_FILE, 'utf-8');
    const data = JSON.parse(raw);

    if (format === 'csv') {
      // Generate CSV
      const rows: string[] = [
        'Account,Followers,Posts,Total Views,24h Views,Engagement Rate,Last Updated',
      ];

      for (const [username, acc] of Object.entries(data.accounts || {})) {
        const account = acc as any;
        const latest = account.latest || {};
        rows.push([
          username,
          latest.followers || 0,
          latest.posts_count || 0,
          latest.total_views || 0,
          latest.views_24h || 0,
          latest.engagement_rate || 0,
          latest.last_browser_check || '',
        ].join(','));
      }

      const csv = rows.join('\n');
      
      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="ig-tracker-${new Date().toISOString().split('T')[0]}.csv"`,
        },
      });
    }

    if (format === 'posts') {
      // Export all posts
      const allPosts: any[] = [];
      
      for (const [username, acc] of Object.entries(data.accounts || {})) {
        const account = acc as any;
        const posts = account.recent_posts || [];
        
        for (const post of posts) {
          allPosts.push({
            username,
            ...post,
          });
        }
      }

      allPosts.sort((a, b) => (b.views || 0) - (a.views || 0));

      return NextResponse.json({ posts: allPosts, count: allPosts.length });
    }

    // Default: return full data
    return NextResponse.json(data);
  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json({ error: 'Failed to export' }, { status: 500 });
  }
}
