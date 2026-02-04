import { NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import { join } from 'path';

export async function GET() {
  try {
    const dataPath = join(process.cwd(), '..', 'data', 'dunjkovec-troskovnik.json');
    const data = await readFile(dataPath, 'utf-8');
    return NextResponse.json(JSON.parse(data));
  } catch (error) {
    console.error('Error reading troskovnik:', error);
    return NextResponse.json({ error: 'Failed to load data' }, { status: 500 });
  }
}
