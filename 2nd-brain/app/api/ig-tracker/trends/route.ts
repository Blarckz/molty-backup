import { NextResponse } from 'next/server';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

const DATA_FILE = join(homedir(), '.clawdbot', 'ig-tracker', 'data-v2.json');

export async function GET() {
  try {
    if (!existsSync(DATA_FILE)) {
      return NextResponse.json({ accounts: [], totals: { dates: [], followers: [], views: [] } });
    }

    const raw = readFileSync(DATA_FILE, 'utf-8');
    const data = JSON.parse(raw);

    const accounts: any[] = [];
    const allDates = new Set<string>();

    // Process each account
    for (const [username, acc] of Object.entries(data.accounts || {})) {
      const account = acc as any;
      const history = account.history || [];
      
      if (history.length === 0) continue;

      // Sort history by timestamp
      const sortedHistory = [...history].sort(
        (a: any, b: any) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );

      // Collect dates
      for (const h of sortedHistory) {
        const dateKey = new Date(h.timestamp).toISOString().split('T')[0];
        allDates.add(dateKey);
      }

      // Calculate growth metrics
      const now = new Date();
      const d7ago = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const d30ago = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

      const latestEntry = sortedHistory[sortedHistory.length - 1];
      const entry7dAgo = sortedHistory.find((h: any) => new Date(h.timestamp) <= d7ago);
      const entry30dAgo = sortedHistory.find((h: any) => new Date(h.timestamp) <= d30ago);

      const growth = {
        followers7d: entry7dAgo 
          ? (latestEntry.followers || 0) - (entry7dAgo.followers || 0)
          : 0,
        followers30d: entry30dAgo
          ? (latestEntry.followers || 0) - (entry30dAgo.followers || 0)
          : 0,
        views7d: entry7dAgo
          ? (latestEntry.total_views || 0) - (entry7dAgo.total_views || 0)
          : 0,
      };

      accounts.push({
        username,
        history: sortedHistory.map((h: any) => ({
          timestamp: h.timestamp,
          followers: h.followers || 0,
          views: h.total_views || 0,
        })),
        growth,
      });
    }

    // Calculate totals by date
    const sortedDates = Array.from(allDates).sort();
    const totalsByDate: Record<string, { followers: number; views: number }> = {};

    for (const account of accounts) {
      for (const entry of account.history) {
        const dateKey = new Date(entry.timestamp).toISOString().split('T')[0];
        if (!totalsByDate[dateKey]) {
          totalsByDate[dateKey] = { followers: 0, views: 0 };
        }
        // Use max value for each date (latest reading)
        totalsByDate[dateKey].followers = Math.max(
          totalsByDate[dateKey].followers,
          entry.followers
        );
        totalsByDate[dateKey].views = Math.max(
          totalsByDate[dateKey].views,
          entry.views
        );
      }
    }

    // Aggregate totals across all accounts for each date
    const aggregatedTotals: Record<string, { followers: number; views: number }> = {};
    
    for (const dateKey of sortedDates) {
      let totalFollowers = 0;
      let totalViews = 0;
      
      for (const account of accounts) {
        // Find closest entry to this date
        const entries = account.history.filter((h: any) => 
          new Date(h.timestamp).toISOString().split('T')[0] <= dateKey
        );
        if (entries.length > 0) {
          const latest = entries[entries.length - 1];
          totalFollowers += latest.followers;
          totalViews += latest.views;
        }
      }
      
      aggregatedTotals[dateKey] = { followers: totalFollowers, views: totalViews };
    }

    const totals = {
      dates: sortedDates,
      followers: sortedDates.map(d => aggregatedTotals[d]?.followers || 0),
      views: sortedDates.map(d => aggregatedTotals[d]?.views || 0),
    };

    return NextResponse.json({ accounts, totals });
  } catch (error) {
    console.error('Error loading trends:', error);
    return NextResponse.json({ error: 'Failed to load trends' }, { status: 500 });
  }
}
