import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

const OUTPUTS_DIR = '/home/petar/higgsfield-pipeline/outputs';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const generationId = formData.get('generationId') as string || Date.now().toString();
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }
    
    // Ensure outputs directory exists
    if (!existsSync(OUTPUTS_DIR)) {
      await mkdir(OUTPUTS_DIR, { recursive: true });
    }
    
    // Create generation subdirectory
    const genDir = path.join(OUTPUTS_DIR, generationId);
    if (!existsSync(genDir)) {
      await mkdir(genDir, { recursive: true });
    }
    
    // Save file
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const filename = `${Date.now()}_${file.name}`;
    const filepath = path.join(genDir, filename);
    
    await writeFile(filepath, buffer);
    
    return NextResponse.json({ 
      success: true,
      path: filepath,
      url: `/api/higgsfield/outputs/${generationId}/${filename}`
    });
  } catch (error) {
    console.error('Error uploading file:', error);
    return NextResponse.json({ error: 'Failed to upload file' }, { status: 500 });
  }
}
