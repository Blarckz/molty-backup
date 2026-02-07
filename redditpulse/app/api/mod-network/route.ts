import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data', 'mod-network.json');

interface ModNetworkData {
  subreddits: Record<string, string[]>;
  moderators: Record<string, string[]>;
  errors: Record<string, string>;
  modClassification?: {
    bots: string[];
    cqsBots: string[];
    totalBots: number;
    totalCqs: number;
  };
  stats: {
    totalSubs: number;
    totalMods: number;
    totalHumanMods?: number;
    totalBots?: number;
    topMods: Array<{ mod: string; subCount: number; subs: string[] }>;
    topHumanMods?: Array<{ mod: string; subCount: number; subs: string[] }>;
    topSubs: Array<{ sub: string; modCount: number }>;
    networks: Array<{
      size: number;
      subreddits: string[];
      sharedMods: Array<{ mod: string; subs: string[] }>;
    }>;
    humanNetworks?: Array<{
      size: number;
      subreddits: string[];
      sharedMods: Array<{ mod: string; subs: string[] }>;
    }>;
  };
  metadata: {
    scrapedAt: string;
    completedAt: string;
    totalScraped: number;
    totalErrors: number;
    totalMods: number;
  };
}

function loadData(): ModNetworkData | null {
  try {
    if (fs.existsSync(DATA_FILE)) {
      return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    }
  } catch (e) {
    console.error('Failed to load mod-network.json:', e);
  }
  return null;
}

export async function GET(request: NextRequest) {
  const data = loadData();
  
  if (!data) {
    return NextResponse.json(
      { error: 'Mod network data not available. Run the scraper first.' },
      { status: 404 }
    );
  }
  
  const { searchParams } = new URL(request.url);
  const sub = searchParams.get('sub');
  const mod = searchParams.get('mod');
  const checkSubs = searchParams.get('check'); // comma-separated list of subs to check overlap
  
  // Query by subreddit: show its mods and what else they mod
  if (sub) {
    const subLower = sub.toLowerCase();
    const subKey = Object.keys(data.subreddits).find(
      s => s.toLowerCase() === subLower
    );
    
    if (!subKey || !data.subreddits[subKey]) {
      return NextResponse.json(
        { error: `Subreddit r/${sub} not found in network data` },
        { status: 404 }
      );
    }
    
    const mods = data.subreddits[subKey];
    const botSet = new Set(data.modClassification?.bots || []);
    const cqsSet = new Set(data.modClassification?.cqsBots || []);
    
    const modDetails = mods
      .map(m => ({
        username: m,
        type: botSet.has(m) ? (cqsSet.has(m) ? 'cqs_bot' : 'bot') : 'human' as 'human' | 'bot' | 'cqs_bot',
        alsoModerates: (data.moderators[m] || []).filter(s => s !== subKey),
      }));
    
    // Find all connected subs through shared mods
    const connectedSubs = new Set<string>();
    modDetails.forEach(m => {
      m.alsoModerates.forEach(s => connectedSubs.add(s));
    });
    
    return NextResponse.json({
      subreddit: subKey,
      moderators: modDetails,
      connectedSubreddits: Array.from(connectedSubs).sort(),
      riskNote: connectedSubs.size > 0
        ? `⚠️ r/${subKey} shares moderators with ${connectedSubs.size} other subs. Posting with alt accounts across these subs carries ban risk.`
        : `✅ r/${subKey}'s moderators don't moderate other tracked subs.`,
    });
  }
  
  // Query by moderator: show all subs they control
  if (mod) {
    const modKey = Object.keys(data.moderators).find(
      m => m.toLowerCase() === mod.toLowerCase()
    );
    
    if (!modKey || !data.moderators[modKey]) {
      return NextResponse.json(
        { error: `Moderator u/${mod} not found in network data` },
        { status: 404 }
      );
    }
    
    const subs = data.moderators[modKey];
    return NextResponse.json({
      moderator: modKey,
      subreddits: subs,
      subCount: subs.length,
      warning: subs.length > 3
        ? `⚠️ u/${modKey} moderates ${subs.length} subs. Be careful with alt accounts across these.`
        : null,
    });
  }
  
  // Check overlap between specific subs
  if (checkSubs) {
    const subsToCheck = checkSubs.split(',').map(s => s.trim());
    const overlaps: Array<{
      mod: string;
      sharedSubs: string[];
    }> = [];
    
    // Find mods that appear in 2+ of the checked subs
    const modAppearances: Record<string, string[]> = {};
    for (const subName of subsToCheck) {
      const subKey = Object.keys(data.subreddits).find(
        s => s.toLowerCase() === subName.toLowerCase()
      );
      if (subKey && data.subreddits[subKey]) {
        for (const mod of data.subreddits[subKey]) {
          if (mod === 'AutoModerator' || mod === 'BotDefense') continue;
          if (!modAppearances[mod]) modAppearances[mod] = [];
          modAppearances[mod].push(subKey);
        }
      }
    }
    
    for (const [modName, subs] of Object.entries(modAppearances)) {
      if (subs.length >= 2) {
        overlaps.push({ mod: modName, sharedSubs: subs });
      }
    }
    
    const safe = overlaps.length === 0;
    return NextResponse.json({
      checked: subsToCheck,
      overlaps,
      safe,
      message: safe
        ? '✅ No shared moderators found between these subs. Likely safe to use different accounts.'
        : `⚠️ Found ${overlaps.length} moderator(s) shared between these subs. Using alt accounts is risky!`,
    });
  }
  
  // No params: return summary stats
  return NextResponse.json({
    stats: {
      ...data.stats,
      topMods: data.stats.topHumanMods || data.stats.topMods, // Default to human-only
      networks: data.stats.humanNetworks || data.stats.networks,
    },
    botStats: {
      totalBots: data.modClassification?.totalBots || 0,
      totalCqs: data.modClassification?.totalCqs || 0,
      cqsBots: data.modClassification?.cqsBots || [],
      allBots: data.modClassification?.bots || [],
    },
    metadata: data.metadata,
    endpoints: {
      bySub: '/api/mod-network?sub=gonewild',
      byMod: '/api/mod-network?mod=username',
      checkOverlap: '/api/mod-network?check=sub1,sub2,sub3',
      summary: '/api/mod-network',
    },
  });
}
