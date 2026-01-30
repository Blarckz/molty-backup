import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const tasksPath = path.join(process.cwd(), 'content', 'tasks.json');

function readJson() {
  if (!fs.existsSync(tasksPath)) {
    return { columns: [] };
  }
  const raw = fs.readFileSync(tasksPath, 'utf8');
  return JSON.parse(raw);
}

export async function GET() {
  return NextResponse.json(readJson());
}

function log(kind: string, msg: string, meta?: Record<string, unknown>) {
  const p = path.join(process.cwd(), 'content', 'activity.jsonl');
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.appendFileSync(p, JSON.stringify({ ts: Date.now(), kind, msg, meta }) + '\n', 'utf8');
}

export async function PUT(req: Request) {
  const body = await req.json();
  fs.mkdirSync(path.dirname(tasksPath), { recursive: true });
  fs.writeFileSync(tasksPath, JSON.stringify(body, null, 2), 'utf8');
  log('tasks.save', 'Saved Task Board');
  return NextResponse.json({ ok: true });
}
