import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

interface Subreddit {
  name: string;
  subscribers: number;
  title: string;
  description: string;
  nsfw: boolean;
  status: string;
  tags: string[];
  verification: number | null;
  selling: number | null;
  rules_count: number;
}

let cachedData: Subreddit[] | null = null;

function loadData(): Subreddit[] {
  if (cachedData) return cachedData;
  const filePath = path.join(process.cwd(), 'data', 'subreddit-picker-data.json');
  const raw = fs.readFileSync(filePath, 'utf-8');
  cachedData = JSON.parse(raw) as Subreddit[];
  return cachedData;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    const search = searchParams.get('search')?.toLowerCase() || '';
    const nsfw = searchParams.get('nsfw');
    const minSubs = parseInt(searchParams.get('minSubs') || '0', 10);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '50', 10)));
    const tag = searchParams.get('tag')?.toLowerCase() || '';
    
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
    // If nsfw is not set, return all
    
    // Filter by minimum subscribers
    if (minSubs > 0) {
      data = data.filter(s => s.subscribers >= minSubs);
    }
    
    // Filter by tag
    if (tag) {
      data = data.filter(s =>
        s.tags.some(t => t.toLowerCase().includes(tag))
      );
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
