import { NextRequest, NextResponse } from 'next/server';
import { spawn } from 'child_process';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const referenceFrame = body.referenceFrame || '';
    
    // Run the automation script
    const scriptPath = '/home/petar/higgsfield-pipeline/nano_banana_auto.py';
    const pythonPath = '/home/petar/clawd/.venv/bin/python';
    
    const args = [scriptPath];
    if (referenceFrame) {
      args.push(referenceFrame);
    }
    
    const child = spawn(pythonPath, args, {
      env: { ...process.env, DISPLAY: ':1' },
      detached: true,
      stdio: 'ignore'
    });
    
    child.unref();
    
    return NextResponse.json({ 
      message: 'Automation started!',
      pid: child.pid,
      note: 'Check VNC to see progress. Results will appear in ~5 minutes.'
    });
  } catch (error) {
    console.error('Error starting automation:', error);
    return NextResponse.json({ error: 'Failed to start automation' }, { status: 500 });
  }
}
