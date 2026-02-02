import { NextRequest, NextResponse } from 'next/server';
import { readFile, writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

const DATA_DIR = '/home/petar/higgsfield-pipeline/data';
const GENERATIONS_FILE = path.join(DATA_DIR, 'generations.json');

interface Generation {
  id: string;
  timestamp: string;
  status: 'pending' | 'completed' | 'failed';
  referenceImage: string;
  outputImages: string[];
  selectedImage?: string;
  aspectRatio: string;
}

async function ensureDataDir() {
  if (!existsSync(DATA_DIR)) {
    await mkdir(DATA_DIR, { recursive: true });
  }
}

async function loadGenerations(): Promise<Generation[]> {
  await ensureDataDir();
  
  if (!existsSync(GENERATIONS_FILE)) {
    return [];
  }
  
  try {
    const data = await readFile(GENERATIONS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function saveGenerations(generations: Generation[]) {
  await ensureDataDir();
  await writeFile(GENERATIONS_FILE, JSON.stringify(generations, null, 2));
}

export async function GET() {
  try {
    const generations = await loadGenerations();
    return NextResponse.json({ generations });
  } catch (error) {
    console.error('Error loading generations:', error);
    return NextResponse.json({ error: 'Failed to load generations' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const generations = await loadGenerations();
    
    const newGen: Generation = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      status: body.status || 'pending',
      referenceImage: body.referenceImage || '',
      outputImages: body.outputImages || [],
      aspectRatio: body.aspectRatio || '9:16'
    };
    
    generations.unshift(newGen);
    await saveGenerations(generations);
    
    return NextResponse.json({ generation: newGen });
  } catch (error) {
    console.error('Error creating generation:', error);
    return NextResponse.json({ error: 'Failed to create generation' }, { status: 500 });
  }
}
