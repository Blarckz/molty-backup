import { NextResponse } from 'next/server';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

const DATA_DIR = join(homedir(), '.clawdbot', 'ig-tracker');
const ACCOUNTS_FILE = join(DATA_DIR, 'accounts.json');
const STATE_FILE = join(DATA_DIR, 'browser-state.json');

// Default milestones
const FOLLOWER_MILESTONES = [100, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000];
const VIEW_MILESTONES = [1000, 5000, 10000, 25000, 50000, 100000, 500000, 1000000];

function loadAccounts(): string[] {
  try {
    if (existsSync(ACCOUNTS_FILE)) {
      const data = JSON.parse(readFileSync(ACCOUNTS_FILE, 'utf-8'));
      return data.accounts || [];
    }
  } catch {}
  return [];
}

function saveAccounts(accounts: string[]) {
  writeFileSync(ACCOUNTS_FILE, JSON.stringify({ accounts }, null, 2));
}

function loadState(): any {
  try {
    if (existsSync(STATE_FILE)) {
      return JSON.parse(readFileSync(STATE_FILE, 'utf-8'));
    }
  } catch {}
  return {};
}

async function isTrackerRunning(): Promise<boolean> {
  try {
    const { stdout } = await execAsync('pgrep -f "ig-browser-tracker"', { timeout: 5000 });
    return stdout.trim().length > 0;
  } catch {
    return false;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const includeStatus = searchParams.get('status') === '1';

  const accounts = loadAccounts();
  const state = loadState();
  const running = await isTrackerRunning();

  const response: any = {
    accounts,
    checkIntervalMin: 18,
    checkIntervalMax: 22,
    alertsEnabled: true,
    followerMilestones: FOLLOWER_MILESTONES,
    viewMilestones: VIEW_MILESTONES,
  };

  if (includeStatus) {
    response.status = {
      running,
      queuePosition: state.queue_position ?? 0,
      checksToday: state.checks_today ?? 0,
      lastCheck: state.last_check 
        ? new Date(state.last_check * 1000).toISOString()
        : null,
    };
  }

  return NextResponse.json(response);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action } = body;

    switch (action) {
      case 'addAccount': {
        const { handle } = body;
        if (!handle) {
          return NextResponse.json({ error: 'Handle required' }, { status: 400 });
        }
        const accounts = loadAccounts();
        const cleanHandle = handle.toLowerCase().replace('@', '');
        if (!accounts.includes(cleanHandle)) {
          accounts.push(cleanHandle);
          saveAccounts(accounts);
        }
        return NextResponse.json({ success: true, accounts });
      }

      case 'removeAccount': {
        const { handle } = body;
        if (!handle) {
          return NextResponse.json({ error: 'Handle required' }, { status: 400 });
        }
        const accounts = loadAccounts();
        const cleanHandle = handle.toLowerCase().replace('@', '');
        const filtered = accounts.filter(a => a !== cleanHandle);
        saveAccounts(filtered);
        return NextResponse.json({ success: true, accounts: filtered });
      }

      case 'restart': {
        // Kill existing tracker and restart
        try {
          await execAsync('pkill -f "ig-browser-tracker"', { timeout: 5000 });
        } catch {} // Ignore if not running
        
        // Wait a moment then restart
        await new Promise(r => setTimeout(r, 2000));
        
        // Start tracker in background
        const scriptPath = join(homedir(), 'clawd', '2nd-brain', 'scripts', 'ig-browser-tracker.py');
        execAsync(`cd ${join(homedir(), 'clawd')} && nohup uv run python3 ${scriptPath} --run > /tmp/ig-tracker.log 2>&1 &`);
        
        return NextResponse.json({ success: true, message: 'Tracker restarting' });
      }

      default:
        return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
    }
  } catch (error: any) {
    console.error('Settings error:', error);
    return NextResponse.json({ error: error.message || 'Failed' }, { status: 500 });
  }
}
