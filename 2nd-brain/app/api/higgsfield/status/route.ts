import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import { readFile, writeFile, stat } from 'fs/promises';
import { existsSync } from 'fs';

const execAsync = promisify(exec);
const QUEUE_STATUS_FILE = '/home/petar/higgsfield-pipeline/data/higgsfield-queue.json';
const JOBS_FILE = '/home/petar/higgsfield-pipeline/data/jobs.json';
const STALE_THRESHOLD_MS = 30 * 60 * 1000; // 30 minutes

export async function GET() {
  try {
    // Check if process_queued (downloader) is running
    let downloaderRunning = false;
    let downloaderPid = null;
    
    try {
      const { stdout } = await execAsync('ps aux | grep "[p]rocess_queued.py" | head -1 || true');
      if (stdout.trim()) {
        downloaderRunning = true;
        const parts = stdout.trim().split(/\s+/);
        downloaderPid = parts[1];
      }
    } catch (e) {}
    
    // Check if job_processor (nano) is running
    let nanoRunning = false;
    let nanoPid = null;
    
    try {
      const { stdout } = await execAsync('ps aux | grep "[j]ob_processor" | grep -v grep | head -1 || true');
      if (stdout.trim()) {
        nanoRunning = true;
        const parts = stdout.trim().split(/\s+/);
        nanoPid = parts[1];
      }
    } catch (e) {}
    
    // Check if motion_control_processor is running
    let motionRunning = false;
    let motionPid = null;
    
    try {
      const { stdout } = await execAsync('ps aux | grep "[m]otion_control_processor.py" | head -1 || true');
      if (stdout.trim()) {
        motionRunning = true;
        const parts = stdout.trim().split(/\s+/);
        motionPid = parts[1];
      }
    } catch (e) {}
    
    // Determine active processor
    const processorRunning = nanoRunning || motionRunning || downloaderRunning;
    const activeProcessor = downloaderRunning ? 'downloader' : nanoRunning ? 'nano' : motionRunning ? 'motion' : null;
    const processorPid = downloaderPid || nanoPid || motionPid;
    
    // Auto-reset stale jobs if no processor running
    let staleJobsReset: string[] = [];
    if (!processorRunning && existsSync(JOBS_FILE)) {
      try {
        const jobsContent = await readFile(JOBS_FILE, 'utf-8');
        const jobs = JSON.parse(jobsContent);
        const now = Date.now();
        let modified = false;
        
        for (const job of jobs) {
          const updatedAt = job.updatedAt ? new Date(job.updatedAt).getTime() : 0;
          const age = now - updatedAt;
          
          if (job.status === 'generating' && age > STALE_THRESHOLD_MS) {
            job.status = 'frames_ready';
            job.updatedAt = new Date().toISOString();
            staleJobsReset.push(`${job.instagramShortcode}: generating → frames_ready`);
            modified = true;
          } else if (job.status === 'motion_control' && age > STALE_THRESHOLD_MS) {
            job.status = 'selected';
            job.updatedAt = new Date().toISOString();
            staleJobsReset.push(`${job.instagramShortcode}: motion_control → selected`);
            modified = true;
          }
        }
        
        if (modified) {
          await writeFile(JOBS_FILE, JSON.stringify(jobs, null, 2));
        }
      } catch (e) {
        console.error('Stale job check failed:', e);
      }
    }
    
    // Check for screen session
    let screenSession = null;
    try {
      const { stdout } = await execAsync('screen -ls 2>/dev/null | grep -E "nano|motion" || true');
      if (stdout.trim()) {
        screenSession = stdout.trim();
      }
    } catch (e) {}
    
    // Get last log lines from all processors
    let lastLog: string[] = [];
    let logAge = null;
    const logPath = activeProcessor === 'motion' ? '/tmp/motion.log' : 
                    activeProcessor === 'downloader' ? '/tmp/queued.log' : '/tmp/nano.log';
    
    if (existsSync(logPath)) {
      try {
        const logStat = await stat(logPath);
        logAge = Math.floor((Date.now() - logStat.mtimeMs) / 1000);
        
        const content = await readFile(logPath, 'utf-8');
        const lines = content.trim().split('\n');
        lastLog = lines.slice(-10);
      } catch (e) {}
    }
    
    // Build status summary
    const runningProcesses: string[] = [];
    if (downloaderRunning) runningProcesses.push('📥 Downloading videos');
    if (nanoRunning) runningProcesses.push('🍌 Generating photos');
    if (motionRunning) runningProcesses.push('🎥 Motion control');
    
    // Get Higgsfield queue status
    let higgsfieldQueue = null;
    if (existsSync(QUEUE_STATUS_FILE)) {
      try {
        const content = await readFile(QUEUE_STATUS_FILE, 'utf-8');
        higgsfieldQueue = JSON.parse(content);
      } catch (e) {}
    }
    
    return NextResponse.json({
      processorRunning,
      activeProcessor,
      processorPid,
      runningProcesses,
      downloaderRunning,
      nanoRunning,
      motionRunning,
      screenSession,
      lastLog,
      logAge,
      higgsfieldQueue,
      staleJobsReset: staleJobsReset.length > 0 ? staleJobsReset : undefined,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Status check error:', error);
    return NextResponse.json({ error: 'Failed to check status' }, { status: 500 });
  }
}
