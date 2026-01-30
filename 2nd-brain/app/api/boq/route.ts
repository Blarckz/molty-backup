import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const boqPath = path.join(process.cwd(), 'content', 'boq.json');

export async function GET() {
  if (!fs.existsSync(boqPath)) return NextResponse.json({ disciplines: [] });
  try {
    const data = JSON.parse(fs.readFileSync(boqPath, 'utf8'));
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ disciplines: [] });
  }
}
