import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

interface SubredditMeta {
  verificationRequired: boolean;
  selfPromoFriendly: boolean;
  originalContentOnly: boolean;
  noMen: boolean;
}

interface Subreddit {
  name: string;
  subscribers: number;
  title: string;
  description: string;
  nsfw: boolean;
  status: string;
  tags: string[];
  meta: SubredditMeta;
  verification: number | null;
  selling: number | null;
  rules_count: number;
}

let cachedData: Subreddit[] | null = null;
let cachedTags: string[] | null = null;

function loadData(): Subreddit[] {
  if (cachedData) return cachedData;
  // Use subreddits-tagged.json (with content focus tags), fall back to old file
  const taggedPath = path.join(process.cwd(), 'data', 'subreddits-tagged.json');
  const oldPath = path.join(process.cwd(), 'data', 'subreddit-picker-data.json');
  const filePath = fs.existsSync(taggedPath) ? taggedPath : oldPath;
  const raw = fs.readFileSync(filePath, 'utf-8');
  cachedData = JSON.parse(raw) as Subreddit[];
  return cachedData;
}

function getAllTags(): string[] {
  if (cachedTags) return cachedTags;
  const data = loadData();
  const tagSet = new Set<string>();
  data.forEach(s => s.tags?.forEach(t => tagSet.add(t)));
  cachedTags = Array.from(tagSet).sort();
  return cachedTags;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    const search = searchParams.get('search')?.toLowerCase() || '';
    const nsfw = searchParams.get('nsfw');
    const minSubs = parseInt(searchParams.get('minSubs') || '0', 10);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '50', 10)));
    
    // Tag filtering - supports single tag or comma-separated multi-tag
    const tagParam = searchParams.get('tag')?.trim() || '';
    const tagsParam = searchParams.get('tags')?.trim() || '';
    // Combine both params: ?tag=Ass or ?tags=Ass,Boobs or ?tag=Ass&tags=Boobs,Feet
    const requestedTags: string[] = [];
    if (tagParam) requestedTags.push(...tagParam.split(',').map(t => t.trim()).filter(Boolean));
    if (tagsParam) requestedTags.push(...tagsParam.split(',').map(t => t.trim()).filter(Boolean));
    
    // Tag match mode: "any" (default) or "all"
    const tagMode = searchParams.get('tagMode') || 'any';
    
    // Meta filters
    const verified = searchParams.get('verified');
    const promo = searchParams.get('promo');
    
    // Special endpoint: list all available tags
    if (searchParams.get('listTags') === 'true') {
      const allTags = getAllTags();
      const data = loadData();
      const tagCounts: Record<string, number> = {};
      data.forEach(s => s.tags?.forEach(t => { tagCounts[t] = (tagCounts[t] || 0) + 1; }));
      return NextResponse.json({
        tags: allTags.map(t => ({ name: t, count: tagCounts[t] || 0 }))
          .sort((a, b) => b.count - a.count),
      });
    }
    
    let data = loadData();
    
    // Filter by search term (name, title, description)
    if (search) {
      data = data.filter(s =>
        s.name.toLowerCase().includes(search) ||
        s.title.toLowerCase().includes(search) ||
        s.description.toLowerCase().includes(search)
      );
    }
    
    // Filter by NSFW
    if (nsfw === 'true') {
      data = data.filter(s => s.nsfw);
    } else if (nsfw === 'false') {
      data = data.filter(s => !s.nsfw);
    }
    
    // Filter by minimum subscribers
    if (minSubs > 0) {
      data = data.filter(s => s.subscribers >= minSubs);
    }
    
    // Filter by tags
    if (requestedTags.length > 0) {
      const lowerTags = requestedTags.map(t => t.toLowerCase());
      if (tagMode === 'all') {
        // Must have ALL requested tags
        data = data.filter(s =>
          lowerTags.every(rt => s.tags?.some(t => t.toLowerCase() === rt))
        );
      } else {
        // Must have ANY of the requested tags (default)
        data = data.filter(s =>
          lowerTags.some(rt => s.tags?.some(t => t.toLowerCase() === rt))
        );
      }
    }
    
    // Filter by meta
    if (verified === 'true') {
      data = data.filter(s => (s as any).meta?.verificationRequired === true);
    } else if (verified === 'false') {
      data = data.filter(s => (s as any).meta?.verificationRequired !== true);
    }
    
    if (promo === 'true') {
      data = data.filter(s => (s as any).meta?.selfPromoFriendly === true);
    } else if (promo === 'false') {
      data = data.filter(s => (s as any).meta?.selfPromoFriendly !== true);
    }
    
    const total = data.length;
    const totalPages = Math.ceil(total / limit);
    const offset = (page - 1) * limit;
    const results = data.slice(offset, offset + limit);
    
    return NextResponse.json({
      results,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    console.error('Subreddits API error:', error);
    return NextResponse.json(
      { error: 'Failed to load subreddit data' },
      { status: 500 }
    );
  }
}
