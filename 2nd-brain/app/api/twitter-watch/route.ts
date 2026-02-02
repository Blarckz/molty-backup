import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

const execAsync = promisify(exec);

const DATA_DIR = join(homedir(), '.clawdbot', 'twitter-watch');
const CACHE_FILE = join(DATA_DIR, 'cache.json');

// Watchlist accounts
const WATCHLIST = [
  'AnthropicAI',
  'steipete',
  'mattprd',
  'alexalbert__',
];

// Auth tokens from environment
const AUTH_TOKEN = process.env.AUTH_TOKEN || '5cbf11a9b8649c06f4b150c42ce71912332a8a1c';
const CT0 = process.env.CT0 || '40eb14bec846e96617d37972e002c195035110a00d9781120cb92f4d7121a4b2824f024cdbe2d063f71eb15126d8312b96b54723d2ee4c79f59ae1be825863c9dedfe9780ac0052995f36e6276eb0f73';

async function fetchUserTweets(handle: string): Promise<any[]> {
  try {
    const cmd = `AUTH_TOKEN="${AUTH_TOKEN}" CT0="${CT0}" bird user-tweets @${handle} -n 5 --json`;
    const { stdout } = await execAsync(cmd, { timeout: 30000 });
    
    const tweets = JSON.parse(stdout);
    return tweets.map((t: any) => ({
      id: t.id,
      text: t.text || t.full_text || '',
      author: handle,
      authorName: t.user?.name || handle,
      timestamp: t.created_at,
      likes: t.favorite_count || t.likes || 0,
      retweets: t.retweet_count || t.retweets || 0,
      replies: t.reply_count || 0,
      url: `https://x.com/${handle}/status/${t.id}`,
    }));
  } catch (err: any) {
    console.error(`Failed to fetch @${handle}:`, err.message);
    return [];
  }
}

function loadCache(): any {
  try {
    if (existsSync(CACHE_FILE)) {
      return JSON.parse(readFileSync(CACHE_FILE, 'utf-8'));
    }
  } catch {}
  return { tweets: [], lastFetched: null, errors: [] };
}

function saveCache(data: any) {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
  writeFileSync(CACHE_FILE, JSON.stringify(data, null, 2));
}

export async function GET() {
  const cache = loadCache();
  return NextResponse.json({
    accounts: WATCHLIST,
    tweets: cache.tweets || [],
    lastFetched: cache.lastFetched,
    errors: cache.errors || [],
  });
}

export async function POST() {
  const allTweets: any[] = [];
  const errors: string[] = [];

  for (const handle of WATCHLIST) {
    const tweets = await fetchUserTweets(handle);
    if (tweets.length > 0) {
      allTweets.push(...tweets);
    } else {
      errors.push(`@${handle}`);
    }
    
    // Small delay between requests
    await new Promise(r => setTimeout(r, 1000));
  }

  // Sort by timestamp (newest first)
  allTweets.sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const data = {
    tweets: allTweets.slice(0, 50), // Keep top 50
    lastFetched: new Date().toISOString(),
    errors,
  };

  saveCache(data);

  return NextResponse.json({
    success: true,
    fetched: allTweets.length,
    errors,
  });
}
