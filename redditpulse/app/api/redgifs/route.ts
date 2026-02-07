import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

interface RedGif {
  id: string;
  url: string;
  views: number;
  likes: number;
  tags: string[];
  niches: string[];
  duration: number;
  width: number;
  height: number;
  hasAudio: boolean;
  createdAt: string;
  thumbnail: string;
  poster: string;
  hdUrl: string;
  sdUrl: string;
  contentFocus: string;
}

interface AccountData {
  redgifsUsername: string | null;
  totalGifs: number;
  totalViews: number;
  gifs: RedGif[];
  error?: string;
}

interface Inventory {
  accounts: Record<string, AccountData>;
  metadata: {
    scrapedAt: string;
    totalGifs: number;
    totalViews: number;
  };
}

let cachedInventory: Inventory | null = null;
let cachedAt: number = 0;
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

function loadInventory(): Inventory {
  const now = Date.now();
  if (cachedInventory && now - cachedAt < CACHE_TTL_MS) {
    return cachedInventory;
  }

  const filePath = path.join(process.cwd(), 'data', 'redgifs-inventory.json');
  if (!fs.existsSync(filePath)) {
    return {
      accounts: {},
      metadata: { scrapedAt: '', totalGifs: 0, totalViews: 0 },
    };
  }

  const raw = fs.readFileSync(filePath, 'utf-8');
  cachedInventory = JSON.parse(raw) as Inventory;
  cachedAt = now;
  return cachedInventory;
}

export async function GET(request: NextRequest) {
  try {
    const inventory = loadInventory();
    const { searchParams } = new URL(request.url);

    const account = searchParams.get('account');
    const sort = searchParams.get('sort'); // views, likes, date, duration
    const tag = searchParams.get('tag');
    const contentFocus = searchParams.get('contentFocus');
    const limit = parseInt(searchParams.get('limit') || '0', 10);
    const page = parseInt(searchParams.get('page') || '1', 10);
    const perPage = parseInt(searchParams.get('perPage') || '50', 10);

    // If requesting a specific account
    if (account) {
      const accountData = inventory.accounts[account];
      if (!accountData) {
        return NextResponse.json(
          { error: `Account '${account}' not found` },
          { status: 404 }
        );
      }

      let gifs = [...accountData.gifs];

      // Filter by tag
      if (tag) {
        gifs = gifs.filter((g) =>
          g.tags.some((t) => t.toLowerCase() === tag.toLowerCase())
        );
      }

      // Filter by content focus
      if (contentFocus) {
        gifs = gifs.filter(
          (g) => g.contentFocus.toLowerCase() === contentFocus.toLowerCase()
        );
      }

      // Sort
      if (sort) {
        switch (sort) {
          case 'views':
            gifs.sort((a, b) => b.views - a.views);
            break;
          case 'likes':
            gifs.sort((a, b) => b.likes - a.likes);
            break;
          case 'date':
            gifs.sort(
              (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime()
            );
            break;
          case 'duration':
            gifs.sort((a, b) => b.duration - a.duration);
            break;
        }
      }

      // Pagination
      const total = gifs.length;
      if (limit > 0) {
        gifs = gifs.slice(0, limit);
      } else if (perPage > 0) {
        const start = (page - 1) * perPage;
        gifs = gifs.slice(start, start + perPage);
      }

      return NextResponse.json({
        account: account,
        redgifsUsername: accountData.redgifsUsername,
        totalGifs: accountData.totalGifs,
        totalViews: accountData.totalViews,
        filteredTotal: total,
        gifs,
      });
    }

    // Return summary of all accounts (no gifs array to keep response small)
    const summary = Object.entries(inventory.accounts).map(([name, data]) => ({
      account: name,
      redgifsUsername: data.redgifsUsername,
      totalGifs: data.totalGifs,
      totalViews: data.totalViews,
      topContentFocus: getTopContentFocus(data.gifs),
    }));

    // Sort by views desc by default
    summary.sort((a, b) => b.totalViews - a.totalViews);

    return NextResponse.json({
      accounts: summary,
      metadata: inventory.metadata,
    });
  } catch (error) {
    console.error('RedGIFs API error:', error);
    return NextResponse.json(
      { error: 'Failed to load RedGIFs inventory' },
      { status: 500 }
    );
  }
}

function getTopContentFocus(gifs: RedGif[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const gif of gifs) {
    counts[gif.contentFocus] = (counts[gif.contentFocus] || 0) + 1;
  }
  // Return top 5
  return Object.fromEntries(
    Object.entries(counts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
  );
}
