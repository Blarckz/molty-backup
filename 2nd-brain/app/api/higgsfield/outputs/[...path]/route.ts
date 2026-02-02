import { NextRequest, NextResponse } from 'next/server';
import { readFile, readdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

const OUTPUTS_DIR = '/home/petar/higgsfield-pipeline/outputs';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path: pathSegments } = await params;
    const filePath = path.join(OUTPUTS_DIR, ...pathSegments);
    
    // Security: ensure path is within outputs dir
    if (!filePath.startsWith(OUTPUTS_DIR)) {
      return NextResponse.json({ error: 'Invalid path' }, { status: 400 });
    }
    
    if (!existsSync(filePath)) {
      // If it's a directory, list files
      const dirPath = path.join(OUTPUTS_DIR, pathSegments[0] || '');
      if (existsSync(dirPath)) {
        const files = await readdir(dirPath);
        return NextResponse.json({ files });
      }
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    
    const imageBuffer = await readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    
    const contentTypes: Record<string, string> = {
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.gif': 'image/gif',
      '.webp': 'image/webp'
    };
    
    return new NextResponse(imageBuffer, {
      headers: {
        'Content-Type': contentTypes[ext] || 'application/octet-stream',
        'Cache-Control': 'public, max-age=3600'
      }
    });
  } catch (error) {
    console.error('Error serving output:', error);
    return NextResponse.json({ error: 'Failed to serve file' }, { status: 500 });
  }
}
