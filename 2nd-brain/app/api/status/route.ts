import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const statusPath = path.join(process.cwd(), 'content', 'status.json');

function readStatus() {
  try {
    if (!fs.existsSync(statusPath)) return { state: 'idle' };
    return JSON.parse(fs.readFileSync(statusPath, 'utf8'));
  } catch {
    return { state: 'idle' };
  }
}

export async function GET() {
  return NextResponse.json(readStatus());
}
