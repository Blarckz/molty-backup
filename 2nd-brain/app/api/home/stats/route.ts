import { NextResponse } from 'next/server';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

const IG_DATA_FILE = join(homedir(), '.clawdbot', 'ig-tracker', 'data-v2.json');
const VA_TASKS_FILE = join(homedir(), '.clawdbot', 'ig-tracker', 'va-tasks.json');

export async function GET() {
  const stats: any = {
    igTracker: null,
    phoneFarm: null,
    vaTasks: null,
    lastUpdated: new Date().toISOString(),
  };

  // IG Tracker stats
  try {
    if (existsSync(IG_DATA_FILE)) {
      const raw = readFileSync(IG_DATA_FILE, 'utf-8');
      const data = JSON.parse(raw);
      
      let totalFollowers = 0;
      let views24h = 0;
      let needsAttention = 0;

      for (const [_, acc] of Object.entries(data.accounts || {})) {
        const account = acc as any;
        const latest = account.latest || {};
        
        totalFollowers += latest.followers || 0;
        views24h += latest.views_24h || 0;
        
        // Check if needs attention (explicit errors OR known low engagement)
        // Don't flag accounts that simply lack data yet
        if (latest.error || (latest.engagement_rate !== undefined && latest.engagement_rate < 2)) {
          needsAttention++;
        }
      }

      stats.igTracker = {
        accounts: Object.keys(data.accounts || {}).length,
        totalFollowers,
        views24h,
        needsAttention,
      };
      stats.lastUpdated = data.last_updated;
    }
  } catch (err) {
    console.error('Error loading IG stats:', err);
  }

  // VA Tasks stats
  try {
    if (existsSync(VA_TASKS_FILE)) {
      const raw = readFileSync(VA_TASKS_FILE, 'utf-8');
      const data = JSON.parse(raw);
      const today = new Date().toISOString().split('T')[0];
      
      if (data.date === today) {
        const tasks = data.tasks || [];
        stats.vaTasks = {
          completed: tasks.filter((t: any) => t.done).length,
          total: tasks.length,
        };
      }
    }
  } catch (err) {
    console.error('Error loading VA tasks:', err);
  }

  // Phone Farm stats (ADB devices)
  try {
    const { stdout } = await execAsync('adb devices 2>/dev/null', { timeout: 5000 });
    const lines = stdout.split('\n').filter(line => line.includes('\t'));
    
    let online = 0;
    let offline = 0;

    for (const line of lines) {
      const [_, state] = line.split('\t');
      if (state === 'device') online++;
      else offline++;
    }

    stats.phoneFarm = { online, offline };
  } catch (err) {
    // ADB not available
    stats.phoneFarm = { online: 0, offline: 0 };
  }

  return NextResponse.json(stats);
}
