import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const TEMPLATES_FILE = path.join(DATA_DIR, 'title-templates.json');
const ANALYSIS_FILE = path.join(DATA_DIR, 'title-analysis.json');

interface SubTemplates {
  avgTopScore: number;
  avgTitleLength: number;
  focus: string;
  patterns: string[];
  templates: string[];
  topTitles: string[];
}

interface TemplatesData {
  [sub: string]: SubTemplates;
}

function loadTemplates(): TemplatesData | null {
  try {
    return JSON.parse(fs.readFileSync(TEMPLATES_FILE, 'utf8'));
  } catch {
    return null;
  }
}

function loadAnalysis(): Record<string, unknown> | null {
  try {
    return JSON.parse(fs.readFileSync(ANALYSIS_FILE, 'utf8'));
  } catch {
    return null;
  }
}

// Body parts by focus area
const BODY_PART_MAP: Record<string, string[]> = {
  ass: ['ass', 'booty', 'butt', 'cake', 'peach'],
  asshole: ['asshole', 'hole', 'tight hole', 'starfish'],
  pussy: ['pussy', 'kitty', 'little pussy', 'wet pussy'],
  tits: ['tits', 'boobs', 'titties', 'chest', 'rack'],
  nipples: ['nipples', 'nips', 'perky nipples'],
  clit: ['clit', 'little clit', 'button'],
  labia: ['lips', 'labia', 'pussy lips'],
  areolas: ['areolas', 'big areolas', 'dark areolas'],
  feet: ['feet', 'soles', 'toes', 'cute feet'],
  legs: ['legs', 'long legs', 'thighs'],
  body: ['body', 'figure', 'curves', 'physique'],
  curves: ['curves', 'thick body', 'hips'],
  general: ['body', 'figure', 'curves', 'self']
};

const ACTIONS = ['fuck', 'eat', 'lick', 'taste', 'breed', 'smash', 'enjoy', 'worship', 'handle', 'use', 'devour'];
const DESCRIPTORS = ['college girl', 'good girl', 'naughty girl', 'bad girl', 'little slut', 'babe', 'cutie'];
const ADJECTIVES = ['perky', 'thick', 'tight', 'wet', 'juicy', 'pretty', 'perfect'];

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateTitle(sub: string, templates: SubTemplates, focus?: string): string {
  const effectiveFocus = focus?.toLowerCase() || templates.focus || 'general';
  const bodyParts = BODY_PART_MAP[effectiveFocus] || BODY_PART_MAP['general'];

  const template = pickRandom(templates.templates);

  return template
    .replace(/\{body_part\}/g, pickRandom(bodyParts))
    .replace(/\{action\}/g, pickRandom(ACTIONS))
    .replace(/\{descriptor\}/g, pickRandom(DESCRIPTORS))
    .replace(/\{adjective\}/g, pickRandom(ADJECTIVES))
    .replace(/\{age\}/g, String(18 + Math.floor(Math.random() * 4)));
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const sub = searchParams.get('sub');
  const generate = searchParams.get('generate');
  const focus = searchParams.get('focus');
  const count = parseInt(searchParams.get('count') || '5');
  const withAnalysis = searchParams.get('analysis') === 'true';

  const templates = loadTemplates();
  if (!templates) {
    return NextResponse.json(
      { error: 'Title templates not yet generated. Run analyze-titles.js first.' },
      { status: 503 }
    );
  }

  // Generate title for specific sub
  if (generate === 'true' && sub) {
    const subData = templates[sub];
    if (!subData) {
      return NextResponse.json(
        { error: `No data for r/${sub}`, availableSubs: Object.keys(templates) },
        { status: 404 }
      );
    }

    const generated = Array.from({ length: Math.min(count, 20) }, () =>
      generateTitle(sub, subData, focus || undefined)
    );

    return NextResponse.json({
      subreddit: sub,
      focus: focus || subData.focus,
      generated,
      patterns: subData.patterns,
      avgTopScore: subData.avgTopScore,
      topTitles: subData.topTitles.slice(0, 3)
    });
  }

  // Get templates for specific sub
  if (sub) {
    const subData = templates[sub];
    if (!subData) {
      return NextResponse.json(
        { error: `No data for r/${sub}`, availableSubs: Object.keys(templates) },
        { status: 404 }
      );
    }

    const response: Record<string, unknown> = { subreddit: sub, ...subData };

    if (withAnalysis) {
      const analysis = loadAnalysis();
      if (analysis && (analysis as { bySubreddit?: Record<string, unknown> }).bySubreddit) {
        response.analysis = (analysis as { bySubreddit: Record<string, unknown> }).bySubreddit[sub];
      }
    }

    return NextResponse.json(response);
  }

  // Get all templates (summary view)
  const summary = Object.entries(templates).map(([name, data]) => ({
    subreddit: name,
    avgTopScore: data.avgTopScore,
    focus: data.focus,
    patterns: data.patterns,
    templateCount: data.templates.length,
    sampleTemplate: data.templates[0]
  }));

  // Sort by avgTopScore descending
  summary.sort((a, b) => b.avgTopScore - a.avgTopScore);

  return NextResponse.json({
    totalSubs: summary.length,
    subs: summary
  });
}
