import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const name = searchParams.get('name') || 'nano_banana_result';
  const download = searchParams.get('download') === 'true';
  
  const screenshotPath = `/tmp/${name}.png`;
  
  if (!existsSync(screenshotPath)) {
    return NextResponse.json({ error: 'Screenshot not found' }, { status: 404 });
  }
  
  try {
    const imageBuffer = await readFile(screenshotPath);
    
    const headers: Record<string, string> = {
      'Content-Type': 'image/png',
      'Cache-Control': 'no-cache',
    };
    
    if (download) {
      headers['Content-Disposition'] = `attachment; filename="${name}.png"`;
    }
    
    return new NextResponse(imageBuffer, { headers });
  } catch (error) {
    console.error('Error reading screenshot:', error);
    return NextResponse.json({ error: 'Failed to read screenshot' }, { status: 500 });
  }
}
