import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const JOBS_FILE = path.join(process.cwd(), 'content', 'video-jobs.json');

interface ReferenceOption {
  id: string;
  imageUrl: string;
  selected: boolean;
}

interface VideoJob {
  id: string;
  name: string;
  status: 'pending' | 'generating-refs' | 'awaiting-selection' | 'processing' | 'done' | 'failed';
  sourceVideoUrl?: string;
  sourceVideoName?: string;
  screenshots: string[];
  referenceOptions: ReferenceOption[];
  selectedReference?: string;
  outputVideoUrl?: string;
  createdAt: string;
  updatedAt?: string;
}

async function loadJobs(): Promise<VideoJob[]> {
  try {
    const data = await fs.readFile(JOBS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function saveJobs(jobs: VideoJob[]): Promise<void> {
  await fs.writeFile(JOBS_FILE, JSON.stringify(jobs, null, 2));
}

// GET - List all jobs
export async function GET() {
  const jobs = await loadJobs();
  return NextResponse.json(jobs);
}

// POST - Create new job or update existing
export async function POST(request: Request) {
  const body = await request.json();
  const jobs = await loadJobs();
  
  if (body.id) {
    // Update existing job
    const index = jobs.findIndex(j => j.id === body.id);
    if (index !== -1) {
      jobs[index] = { ...jobs[index], ...body, updatedAt: new Date().toISOString() };
      await saveJobs(jobs);
      return NextResponse.json(jobs[index]);
    }
    return NextResponse.json({ error: 'Job not found' }, { status: 404 });
  }
  
  // Create new job
  const newJob: VideoJob = {
    id: `job-${Date.now()}`,
    name: body.name || 'Untitled Job',
    status: 'pending',
    sourceVideoUrl: body.sourceVideoUrl,
    sourceVideoName: body.sourceVideoName,
    screenshots: [],
    referenceOptions: [],
    createdAt: new Date().toISOString(),
    ...body
  };
  
  jobs.push(newJob);
  await saveJobs(jobs);
  
  return NextResponse.json(newJob, { status: 201 });
}

// DELETE - Remove a job
export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  
  if (!id) {
    return NextResponse.json({ error: 'Job ID required' }, { status: 400 });
  }
  
  const jobs = await loadJobs();
  const filtered = jobs.filter(j => j.id !== id);
  
  if (filtered.length === jobs.length) {
    return NextResponse.json({ error: 'Job not found' }, { status: 404 });
  }
  
  await saveJobs(filtered);
  return NextResponse.json({ success: true });
}
