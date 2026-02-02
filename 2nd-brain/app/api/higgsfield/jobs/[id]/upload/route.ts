import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { loadJobs, saveJobs } from '../../route';

const FRAMES_DIR = '/home/petar/higgsfield-pipeline/frames';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const formData = await request.formData();
    const file = formData.get('video') as File;
    
    if (!file) {
      return NextResponse.json({ error: 'No video file provided' }, { status: 400 });
    }
    
    // Verify job exists
    const jobs = await loadJobs();
    const jobIdx = jobs.findIndex(j => j.id === id);
    
    if (jobIdx === -1) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }
    
    // Save video
    const jobDir = path.join(FRAMES_DIR, id);
    if (!existsSync(jobDir)) {
      await mkdir(jobDir, { recursive: true });
    }
    
    const videoPath = path.join(jobDir, 'reel.mp4');
    const bytes = await file.arrayBuffer();
    await writeFile(videoPath, Buffer.from(bytes));
    
    // Update job status
    jobs[jobIdx].status = 'extracting';
    jobs[jobIdx].updatedAt = new Date().toISOString();
    await saveJobs(jobs);
    
    return NextResponse.json({ 
      success: true, 
      message: 'Video uploaded. Run processor to extract frames.',
      videoPath 
    });
  } catch (error) {
    console.error('Error uploading video:', error);
    return NextResponse.json({ error: 'Failed to upload video' }, { status: 500 });
  }
}
