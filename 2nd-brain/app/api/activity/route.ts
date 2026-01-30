import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const logPath = path.join(process.cwd(), 'content', 'activity.jsonl');

type Activity = {
  ts: number;
  kind: string;
  msg: string;
  meta?: Record<string, unknown>;
};

function append(a: Activity) {
  fs.mkdirSync(path.dirname(logPath), { recursive: true });
  fs.appendFileSync(logPath, JSON.stringify(a) + '\n', 'utf8');
}

export async function GET() {
  if (!fs.existsSync(logPath)) return NextResponse.json({ items: [] });
  const lines = fs.readFileSync(logPath, 'utf8').trim().split('\n').filter(Boolean);
  const items = lines.slice(-200).map((l) => {
    try { return JSON.parse(l); } catch { return null; }
  }).filter(Boolean);
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const body = (await req.json()) as Partial<Activity>;
  const a: Activity = {
    ts: typeof body.ts === 'number' ? body.ts : Date.now(),
    kind: String(body.kind || 'event'),
    msg: String(body.msg || ''),
    meta: body.meta || undefined,
  };
  append(a);
  return NextResponse.json({ ok: true });
}
