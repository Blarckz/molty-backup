import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import { promises as fs } from 'fs';
import path from 'path';
import os from 'os';

const execAsync = promisify(exec);
const DATA_FILE = path.join(os.homedir(), '.clawdbot', 'ig-tracker', 'data-v2.json');
const STATE_FILE = path.join(os.homedir(), '.clawdbot', 'ig-tracker', 'browser-state.json');

export async function GET() {
  try {
    // Get recent logs from journalctl
    let logs: string[] = [];
    try {
      const { stdout } = await execAsync(
        'journalctl --user -u ig-browser-tracker --since "30 min ago" --no-pager 2>/dev/null | grep -E "Checking|deep scan|Total views|Followers|Updated|✓|✅|⚠️|❌|Next check" | tail -30',
        { timeout: 5000 }
      );
      logs = stdout.trim().split('\n').filter(l => l.length > 0).reverse();
    } catch {
      logs = ['Unable to fetch logs'];
    }

    // Get scanner state
    let state: any = {};
    try {
      const stateRaw = await fs.readFile(STATE_FILE, 'utf-8');
      state = JSON.parse(stateRaw);
    } catch {}

    // Get per-account scan status
    let accountStatus: Array<{
      username: string;
      lastCheck: string | null;
      lastDeepScan: string | null;
      totalViews: number;
      followers: number;
    }> = [];

    try {
      const dataRaw = await fs.readFile(DATA_FILE, 'utf-8');
      const data = JSON.parse(dataRaw);
      const today = new Date().toISOString().slice(0, 10);

      for (const [username, acc] of Object.entries(data.accounts || {})) {
        const accData = acc as any;
        accountStatus.push({
          username,
          lastCheck: accData.latest?.last_browser_check || null,
          lastDeepScan: accData.last_deep_scan || null,
          totalViews: accData.latest?.total_views || 0,
          followers: accData.latest?.followers || 0
        });
      }

      // Sort by last check time (most recent first)
      accountStatus.sort((a, b) => {
        if (!a.lastCheck) return 1;
        if (!b.lastCheck) return -1;
        return b.lastCheck.localeCompare(a.lastCheck);
      });
    } catch {}

    // Check if scanner is running
    let isRunning = false;
    try {
      const { stdout } = await execAsync('pgrep -f "ig-browser-tracker.py" | head -1', { timeout: 2000 });
      isRunning = stdout.trim().length > 0;
    } catch {}

    // Calculate stats
    const today = new Date().toISOString().slice(0, 10);
    const scannedToday = accountStatus.filter(a => a.lastCheck?.startsWith(today)).length;
    const deepScannedToday = accountStatus.filter(a => a.lastDeepScan?.startsWith(today)).length;
    const totalAccounts = accountStatus.length;

    return NextResponse.json({
      status: 'ok',
      scanner: {
        isRunning,
        checksToday: state.checks_today || 0,
        queuePosition: state.queue_position || 0,
        lastCheck: state.last_check ? new Date(state.last_check * 1000).toISOString() : null
      },
      progress: {
        scannedToday,
        deepScannedToday,
        totalAccounts,
        pendingDeepScan: totalAccounts - deepScannedToday
      },
      accounts: accountStatus,
      logs
    });
  } catch (error) {
    console.error('Activity API error:', error);
    return NextResponse.json({ status: 'error', error: String(error) }, { status: 500 });
  }
}
