import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import { readFile, stat } from 'fs/promises';
import { existsSync } from 'fs';

const execAsync = promisify(exec);

export async function GET() {
  try {
    // Check if job_processor is running
    let processorRunning = false;
    let processorPid = null;
    
    try {
      const { stdout } = await execAsync('pgrep -f "job_processor.py" || true');
      if (stdout.trim()) {
        processorRunning = true;
        processorPid = stdout.trim().split('\n')[0];
      }
    } catch (e) {
      // pgrep not found or no process
    }
    
    // Check for screen session
    let screenSession = null;
    try {
      const { stdout } = await execAsync('screen -ls 2>/dev/null | grep nano || true');
      if (stdout.trim()) {
        screenSession = stdout.trim();
      }
    } catch (e) {}
    
    // Get last log lines
    let lastLog: string[] = [];
    let logAge = null;
    const logPath = '/tmp/nano.log';
    
    if (existsSync(logPath)) {
      try {
        const logStat = await stat(logPath);
        logAge = Math.floor((Date.now() - logStat.mtimeMs) / 1000);
        
        const content = await readFile(logPath, 'utf-8');
        const lines = content.trim().split('\n');
        lastLog = lines.slice(-10);
      } catch (e) {}
    }
    
    return NextResponse.json({
      processorRunning,
      processorPid,
      screenSession,
      lastLog,
      logAge,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Status check error:', error);
    return NextResponse.json({ error: 'Failed to check status' }, { status: 500 });
  }
}
