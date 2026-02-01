import { NextResponse } from 'next/server';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

const DATA_FILE = join(homedir(), '.clawdbot', 'ig-tracker', 'data-v2.json');

export async function GET() {
  try {
    if (!existsSync(DATA_FILE)) {
      return NextResponse.json({ accounts: {}, last_updated: null });
    }

    const raw = readFileSync(DATA_FILE, 'utf-8');
    const data = JSON.parse(raw);

    // Transform to simpler format for the posts page
    const accounts: Record<string, any> = {};
    
    for (const [username, acc] of Object.entries(data.accounts || {})) {
      const account = acc as any;
      accounts[username] = {
        username,
        followers: account.latest?.followers || 0,
        posts: account.latest?.posts || 0,
        recent_posts: account.recent_posts || [],
        latest: account.latest,
      };
    }

    return NextResponse.json({
      accounts,
      last_updated: data.last_updated,
    });
  } catch (error) {
    console.error('Error loading posts data:', error);
    return NextResponse.json({ error: 'Failed to load data' }, { status: 500 });
  }
}
