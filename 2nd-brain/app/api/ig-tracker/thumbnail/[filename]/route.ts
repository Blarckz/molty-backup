import { NextRequest, NextResponse } from 'next/server';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

const THUMBNAILS_DIR = join(homedir(), '.clawdbot', 'ig-tracker', 'thumbnails');

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await params;
    
    // Security: only allow jpg/png files, no path traversal
    if (!filename.match(/^[\w\-_.]+\.(jpg|jpeg|png)$/i)) {
      return NextResponse.json({ error: 'Invalid filename' }, { status: 400 });
    }

    const filePath = join(THUMBNAILS_DIR, filename);
    
    if (!existsSync(filePath)) {
      // Return a placeholder or 404
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const imageBuffer = readFileSync(filePath);
    const contentType = filename.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';

    return new NextResponse(imageBuffer, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch (error) {
    console.error('Error serving thumbnail:', error);
    return NextResponse.json({ error: 'Failed to load image' }, { status: 500 });
  }
}
