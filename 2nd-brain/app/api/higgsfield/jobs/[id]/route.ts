import { NextRequest, NextResponse } from 'next/server';
import { loadJobs, saveJobs, HiggsfieldJob } from '../route';

// GET - Get single job by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const jobs = await loadJobs();
    const job = jobs.find(j => j.id === id);
    
    if (!job) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }
    
    return NextResponse.json({ job });
  } catch (error) {
    console.error('Error loading job:', error);
    return NextResponse.json({ error: 'Failed to load job' }, { status: 500 });
  }
}

// PATCH - Update job (status, photos, selection, etc.)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const updates = await request.json();
    
    const jobs = await loadJobs();
    const idx = jobs.findIndex(j => j.id === id);
    
    if (idx === -1) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }
    
    // Merge updates
    jobs[idx] = {
      ...jobs[idx],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    
    await saveJobs(jobs);
    
    return NextResponse.json({ job: jobs[idx] });
  } catch (error) {
    console.error('Error updating job:', error);
    return NextResponse.json({ error: 'Failed to update job' }, { status: 500 });
  }
}

// DELETE - Remove job
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const jobs = await loadJobs();
    const idx = jobs.findIndex(j => j.id === id);
    
    if (idx === -1) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }
    
    jobs.splice(idx, 1);
    await saveJobs(jobs);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting job:', error);
    return NextResponse.json({ error: 'Failed to delete job' }, { status: 500 });
  }
}

// POST - Special actions (select photo, etc.)
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { action, selectedPhoto } = body;
    
    const jobs = await loadJobs();
    const idx = jobs.findIndex(j => j.id === id);
    
    if (idx === -1) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }
    
    if (action === 'select') {
      if (!selectedPhoto) {
        return NextResponse.json({ error: 'selectedPhoto required' }, { status: 400 });
      }
      
      jobs[idx].selectedPhoto = selectedPhoto;
      jobs[idx].status = 'selected';
      jobs[idx].updatedAt = new Date().toISOString();
      
      await saveJobs(jobs);
      return NextResponse.json({ job: jobs[idx] });
    }
    
    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    console.error('Error processing action:', error);
    return NextResponse.json({ error: 'Failed to process action' }, { status: 500 });
  }
}
