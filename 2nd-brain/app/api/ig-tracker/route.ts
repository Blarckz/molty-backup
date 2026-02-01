import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import os from 'os';

const DATA_FILE = path.join(os.homedir(), '.clawdbot', 'ig-tracker', 'data.json');
const ACCOUNTS_FILE = path.join(os.homedir(), '.clawdbot', 'ig-tracker', 'accounts.json');

interface AccountMetrics {
  followers: number;
  following: number;
  posts: number;
  avg_likes: number;
  avg_comments: number;
  engagement_rate: number;
  bio?: string;
  is_private?: boolean;
  is_verified?: boolean;
  error?: string;
}

interface AccountData {
  latest?: AccountMetrics;
  history?: Array<{
    timestamp: string;
    followers: number;
    engagement_rate: number;
  }>;
}

interface TrackerData {
  last_updated?: string;
  accounts: Record<string, AccountData>;
  snapshots: Array<{
    timestamp: string;
    metrics: Record<string, AccountMetrics>;
  }>;
}

export async function GET() {
  try {
    // Check if data file exists
    try {
      await fs.access(DATA_FILE);
    } catch {
      return NextResponse.json({
        status: 'not_configured',
        message: 'IG Tracker not configured. Run: python scripts/ig-tracker.py --login',
        accounts: [],
        summary: null
      });
    }

    const dataRaw = await fs.readFile(DATA_FILE, 'utf-8');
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
      const latest = accData.latest || {};
      const history = accData.history || [];
      
      // Calculate 24h growth
      let growth24h = 0;
      if (history.length >= 2) {
        const now = history[history.length - 1];
        const yesterday = history.find(h => {
          const diff = new Date(now.timestamp).getTime() - new Date(h.timestamp).getTime();
          return diff >= 20 * 60 * 60 * 1000; // ~20h ago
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
          return diff >= 6 * 24 * 60 * 60 * 1000; // ~6 days ago
        });
        if (weekAgo) {
          growth7d = now.followers - weekAgo.followers;
        }
      }

      return {
        username,
        ...latest,
        growth_24h: growth24h,
        growth_7d: growth7d,
        history: history.slice(-30) // Last 30 data points
      };
    });

    // Sort by followers descending
    accounts.sort((a, b) => (b.followers || 0) - (a.followers || 0));

    // Calculate summary
    const totalFollowers = accounts.reduce((sum, a) => sum + (a.followers || 0), 0);
    const totalGrowth24h = accounts.reduce((sum, a) => sum + (a.growth_24h || 0), 0);
    const avgEngagement = accounts.length > 0
      ? accounts.reduce((sum, a) => sum + (a.engagement_rate || 0), 0) / accounts.length
      : 0;

    return NextResponse.json({
      status: 'ok',
      last_updated: data.last_updated || null,
      tracked_count: accountsList.length,
      summary: {
        total_accounts: accounts.length,
        total_followers: totalFollowers,
        growth_24h: totalGrowth24h,
        avg_engagement: Math.round(avgEngagement * 100) / 100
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
