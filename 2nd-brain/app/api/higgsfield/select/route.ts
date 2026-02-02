import { NextRequest, NextResponse } from 'next/server';
import { readFile, writeFile } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

const DATA_DIR = '/home/petar/higgsfield-pipeline/data';
const GENERATIONS_FILE = path.join(DATA_DIR, 'generations.json');

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { generationId, selectedImage } = body;
    
    if (!generationId || !selectedImage) {
      return NextResponse.json({ error: 'Missing generationId or selectedImage' }, { status: 400 });
    }
    
    if (!existsSync(GENERATIONS_FILE)) {
      return NextResponse.json({ error: 'No generations found' }, { status: 404 });
    }
    
    const data = await readFile(GENERATIONS_FILE, 'utf-8');
    const generations = JSON.parse(data);
    
    const genIndex = generations.findIndex((g: any) => g.id === generationId);
    if (genIndex === -1) {
      return NextResponse.json({ error: 'Generation not found' }, { status: 404 });
    }
    
    generations[genIndex].selectedImage = selectedImage;
    await writeFile(GENERATIONS_FILE, JSON.stringify(generations, null, 2));
    
    return NextResponse.json({ 
      success: true, 
      generation: generations[genIndex] 
    });
  } catch (error) {
    console.error('Error selecting image:', error);
    return NextResponse.json({ error: 'Failed to select image' }, { status: 500 });
  }
}
