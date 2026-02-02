import { NextRequest, NextResponse } from 'next/server';
import { readFile, writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import { spawn, exec } from 'child_process';
import path from 'path';

const PIPELINE_DIR = '/home/petar/higgsfield-pipeline';

const DATA_DIR = '/home/petar/higgsfield-pipeline/data';
const JOBS_FILE = path.join(DATA_DIR, 'jobs.json');

export interface HiggsfieldJob {
  id: string;
  instagramUrl: string;
  instagramShortcode: string;
  createdAt: string;
  updatedAt: string;
  status: 
    | 'queued'           // Just submitted
    | 'extracting'       // Pulling frames from video
    | 'frames_ready'     // 2 frames extracted (0.5s, 0.7s)
    | 'generating'       // Running Nano Banana
    | 'photos_ready'     // 8 photos available for selection
    | 'selected'         // Photo chosen, ready for motion control
    | 'motion_control'   // Motion control in progress
    | 'complete'         // All done
    | 'failed';          // Something broke
  
  // Frame extraction results
  frames?: {
    frame05s: string;  // Path to 0.5s frame
    frame15s: string;  // Path to 1.5s frame
  };
  
  // Generated photos (8 total)
  generatedPhotos?: {
    fromFrame05s: string[];  // 4 photos from 0.5s frame
    fromFrame15s: string[];  // 4 photos from 1.5s frame
  };
  
  // User selection
  selectedPhoto?: string;
  
  // Motion control output
  motionControlResult?: string;
  
  // Error info if failed
  error?: string;
}

async function ensureDataDir() {
  if (!existsSync(DATA_DIR)) {
    await mkdir(DATA_DIR, { recursive: true });
  }
}

export async function loadJobs(): Promise<HiggsfieldJob[]> {
  await ensureDataDir();
  
  if (!existsSync(JOBS_FILE)) {
    return [];
  }
  
  try {
    const data = await readFile(JOBS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

export async function saveJobs(jobs: HiggsfieldJob[]) {
  await ensureDataDir();
  await writeFile(JOBS_FILE, JSON.stringify(jobs, null, 2));
}

export async function getJob(id: string): Promise<HiggsfieldJob | null> {
  const jobs = await loadJobs();
  return jobs.find(j => j.id === id) || null;
}

export async function updateJob(id: string, updates: Partial<HiggsfieldJob>): Promise<HiggsfieldJob | null> {
  const jobs = await loadJobs();
  const idx = jobs.findIndex(j => j.id === id);
  if (idx === -1) return null;
  
  jobs[idx] = { ...jobs[idx], ...updates, updatedAt: new Date().toISOString() };
  await saveJobs(jobs);
  return jobs[idx];
}

// Trigger background processing (runs queue processor if not already running)
function triggerProcessing() {
  // Check if queue processor is running, start if not
  exec('pgrep -f "process_queued.py"', (error) => {
    if (error) {
      // Not running, start it
      console.log('[Higgsfield] Starting queue processor...');
      const proc = spawn('python3', ['process_queued.py'], {
        cwd: PIPELINE_DIR,
        detached: true,
        stdio: ['ignore', 'pipe', 'pipe']
      });
      
      proc.stdout?.on('data', (data) => {
        console.log(`[Queue] ${data.toString().trim()}`);
      });
      
      proc.stderr?.on('data', (data) => {
        console.error(`[Queue Error] ${data.toString().trim()}`);
      });
      
      proc.unref();
    } else {
      console.log('[Higgsfield] Queue processor already running');
    }
  });
  
  // Also check job processor
  exec('pgrep -f "job_processor.py"', (error) => {
    if (error) {
      console.log('[Higgsfield] Starting job processor...');
      const proc = spawn('python3', ['job_processor.py'], {
        cwd: PIPELINE_DIR,
        detached: true,
        stdio: ['ignore', 'pipe', 'pipe']
      });
      
      proc.stdout?.on('data', (data) => {
        console.log(`[Nano] ${data.toString().trim()}`);
      });
      
      proc.unref();
    }
  });
}

// Extract shortcode from Instagram URL
function extractShortcode(url: string): string | null {
  // Handle various Instagram URL formats
  const patterns = [
    /instagram\.com\/(?:p|reel|reels)\/([A-Za-z0-9_-]+)/,
    /instagram\.com\/([A-Za-z0-9_-]+)\/(?:p|reel)\/([A-Za-z0-9_-]+)/,
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return match[2] || match[1];
    }
  }
  return null;
}

// GET - List all jobs
export async function GET() {
  try {
    const jobs = await loadJobs();
    return NextResponse.json({ jobs });
  } catch (error) {
    console.error('Error loading jobs:', error);
    return NextResponse.json({ error: 'Failed to load jobs' }, { status: 500 });
  }
}

// POST - Create new job from Instagram URL
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { instagramUrl } = body;
    
    if (!instagramUrl) {
      return NextResponse.json({ error: 'Instagram URL required' }, { status: 400 });
    }
    
    const shortcode = extractShortcode(instagramUrl);
    if (!shortcode) {
      return NextResponse.json({ error: 'Invalid Instagram URL' }, { status: 400 });
    }
    
    const jobs = await loadJobs();
    
    // Check for duplicate
    const existing = jobs.find(j => j.instagramShortcode === shortcode);
    if (existing) {
      return NextResponse.json({ 
        error: 'Job already exists', 
        job: existing 
      }, { status: 409 });
    }
    
    const newJob: HiggsfieldJob = {
      id: `job_${Date.now()}_${shortcode}`,
      instagramUrl,
      instagramShortcode: shortcode,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'queued'
    };
    
    jobs.unshift(newJob);
    await saveJobs(jobs);
    
    // Trigger background processing immediately
    triggerProcessing();
    
    return NextResponse.json({ job: newJob });
  } catch (error) {
    console.error('Error creating job:', error);
    return NextResponse.json({ error: 'Failed to create job' }, { status: 500 });
  }
}
