import { NextRequest, NextResponse } from 'next/server';
import { spawn, exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'nano';
    const action = searchParams.get('action');
    
    // Handle stop action
    if (action === 'stop') {
      try {
        await execAsync('pkill -f job_processor || true');
        await execAsync('pkill -f motion_control_processor.py || true');
        await execAsync('pkill -f process_queued.py || true');
        return NextResponse.json({ 
          message: 'Processors stopped',
          success: true
        });
      } catch (e) {
        return NextResponse.json({ 
          message: 'Stop attempted',
          success: true
        });
      }
    }
    
    const pipelineDir = '/home/petar/higgsfield-pipeline';
    const pythonPath = '/usr/bin/python3';
    
    let scriptPath: string;
    let logPath: string;
    
    if (type === 'motion') {
      scriptPath = `${pipelineDir}/motion_control_processor.py`;
      logPath = '/tmp/motion.log';
    } else if (type === 'queue') {
      scriptPath = `${pipelineDir}/process_queued.py`;
      logPath = '/tmp/queued.log';
    } else {
      scriptPath = `${pipelineDir}/job_processor_v2.py`;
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
    
    const typeNames: Record<string, string> = {
      motion: 'Motion Control',
      queue: 'Queue Processor',
      nano: 'Nano Banana'
    };
    
    return NextResponse.json({ 
      message: `${typeNames[type] || 'Nano Banana'} processor started!`,
      pid: child.pid,
      logPath,
      note: `Check ${logPath} or VNC to monitor progress.`
    });
  } catch (error) {
    console.error('Error starting processor:', error);
    return NextResponse.json({ error: 'Failed to start processor' }, { status: 500 });
  }
}
