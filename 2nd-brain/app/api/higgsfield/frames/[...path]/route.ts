import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

const FRAMES_DIR = '/home/petar/higgsfield-pipeline/frames';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path: pathSegments } = await params;
    const filePath = path.join(FRAMES_DIR, ...pathSegments);
    
    // Security: ensure path is within frames dir
    if (!filePath.startsWith(FRAMES_DIR)) {
      return NextResponse.json({ error: 'Invalid path' }, { status: 400 });
    }
    
    if (!existsSync(filePath)) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    
    const imageBuffer = await readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    
    const contentTypes: Record<string, string> = {
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.mp4': 'video/mp4',
    };
    
    return new NextResponse(imageBuffer, {
      headers: {
        'Content-Type': contentTypes[ext] || 'application/octet-stream',
        'Cache-Control': 'public, max-age=3600'
      }
    });
  } catch (error) {
    console.error('Error serving frame:', error);
    return NextResponse.json({ error: 'Failed to serve file' }, { status: 500 });
  }
}
