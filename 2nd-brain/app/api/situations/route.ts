import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const p = path.join(process.cwd(), 'content', 'situations.json');

type Month = {
  month: string; // YYYY-MM
  siteId?: string;
  inputs: Record<string, number>; // boqItemId -> qty this month
};

type Store = { months: Record<string, Month> };

function load(): Store {
  if (!fs.existsSync(p)) return { months: {} };
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return { months: {} }; }
}

function save(s: Store) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(s, null, 2), 'utf8');
}

function log(kind: string, msg: string) {
  const ap = path.join(process.cwd(), 'content', 'activity.jsonl');
  fs.mkdirSync(path.dirname(ap), { recursive: true });
  fs.appendFileSync(ap, JSON.stringify({ ts: Date.now(), kind, msg }) + '\n', 'utf8');
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const month = url.searchParams.get('month');
  const store = load();
  if (month) return NextResponse.json(store.months[month] || { month, inputs: {} });
  return NextResponse.json(store);
}

export async function POST(req: Request) {
  const body = (await req.json()) as Month;
  const store = load();
  store.months[body.month] = body;
  save(store);
  log('situacija.save', `Saved situacija month ${body.month}`);
  return NextResponse.json({ ok: true });
}
