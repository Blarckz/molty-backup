import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const memPath = path.join(process.cwd(), 'content', 'memory-entries.json');

type Entry = {
  id: string;
  ts: number;
  title: string;
  content: string;
  tags?: string[];
};

type MemData = { entries: Entry[] };

function load(): MemData {
  if (!fs.existsSync(memPath)) return { entries: [] };
  try {
    return JSON.parse(fs.readFileSync(memPath, 'utf8'));
  } catch {
    return { entries: [] };
  }
}

function save(data: MemData) {
  fs.mkdirSync(path.dirname(memPath), { recursive: true });
  fs.writeFileSync(memPath, JSON.stringify(data, null, 2), 'utf8');
}

function log(kind: string, msg: string) {
  const p = path.join(process.cwd(), 'content', 'activity.jsonl');
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.appendFileSync(p, JSON.stringify({ ts: Date.now(), kind, msg }) + '\n', 'utf8');
}

export async function GET() {
  const data = load();
  data.entries.sort((a, b) => b.ts - a.ts);
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const entry = (await req.json()) as Entry;
  const data = load();
  const idx = data.entries.findIndex((e) => e.id === entry.id);
  if (idx >= 0) {
    data.entries[idx] = entry;
  } else {
    data.entries.push(entry);
  }
  save(data);
  log('memory.add', `Added/updated memory: ${entry.title}`);
  return NextResponse.json({ ok: true });
}
