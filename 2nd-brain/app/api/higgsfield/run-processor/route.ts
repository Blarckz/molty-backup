import { NextRequest, NextResponse } from 'next/server';
import { spawn } from 'child_process';

export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'nano';
    
    const pipelineDir = '/home/petar/higgsfield-pipeline';
    const pythonPath = '/usr/bin/python3';
    
    let scriptPath: string;
    let logPath: string;
    
    if (type === 'motion') {
      scriptPath = `${pipelineDir}/motion_control_processor.py`;
      logPath = '/tmp/motion.log';
    } else {
      scriptPath = `${pipelineDir}/job_processor.py`;
      logPath = '/tmp/nano.log';
    }
    
    // Run in background
    const child = spawn('bash', ['-c', `
      cd ${pipelineDir} && \
      PYTHONUNBUFFERED=1 DISPLAY=:1 ${pythonPath} ${scriptPath} 2>&1 | tee ${logPath} &
    `], {
      detached: true,
      stdio: 'ignore',
      env: { ...process.env, DISPLAY: ':1' }
    });
    
    child.unref();
    
    return NextResponse.json({ 
      message: `${type === 'motion' ? 'Motion Control' : 'Nano Banana'} processor started!`,
      pid: child.pid,
      logPath,
      note: `Check ${logPath} or VNC to monitor progress.`
    });
  } catch (error) {
    console.error('Error starting processor:', error);
    return NextResponse.json({ error: 'Failed to start processor' }, { status: 500 });
  }
}
