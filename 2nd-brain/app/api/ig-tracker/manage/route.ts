import { NextRequest, NextResponse } from 'next/server';
import { spawn } from 'child_process';
import { promises as fs } from 'fs';
import path from 'path';
import os from 'os';

const SCRIPT_PATH = path.join(process.cwd(), 'scripts', 'ig-tracker.py');
const COOKIES_FILE = path.join(os.homedir(), '.clawdbot', 'ig-tracker', 'cookies.json');

function runScript(args: string[], timeoutMs: number = 300000): Promise<{ success: boolean; output: string; error?: string }> {
  return new Promise((resolve) => {
    const proc = spawn('python3', [SCRIPT_PATH, ...args], {
      cwd: process.cwd(),
      env: { ...process.env, PYTHONUNBUFFERED: '1' }
    });

    let stdout = '';
    let stderr = '';

    proc.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    proc.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    proc.on('close', (code) => {
      if (code === 0) {
        resolve({ success: true, output: stdout.trim() });
      } else {
        resolve({ success: false, output: stdout.trim(), error: stderr.trim() || stdout.trim() });
      }
    });

    proc.on('error', (err) => {
      resolve({ success: false, output: '', error: err.message });
    });

    setTimeout(() => {
      proc.kill();
      resolve({ success: false, output: stdout.trim(), error: 'Timeout - scrape may still be running in background' });
    }, timeoutMs);
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    switch (action) {
      case 'set-cookies': {
        // Accept cookies in various formats
        const { cookies } = body;
        if (!cookies) {
          return NextResponse.json({ success: false, error: 'Cookies required' }, { status: 400 });
        }

        let cookiesObj: Record<string, string> = {};

        // If it's an array (from browser extension export)
        if (Array.isArray(cookies)) {
          for (const c of cookies) {
            if (c.name && c.value && c.domain?.includes('instagram')) {
              cookiesObj[c.name] = c.value;
            }
          }
        } 
        // If it's already an object
        else if (typeof cookies === 'object') {
          cookiesObj = cookies;
        }
        // If it's a string (try to parse)
        else if (typeof cookies === 'string') {
          try {
            const parsed = JSON.parse(cookies);
            if (Array.isArray(parsed)) {
              for (const c of parsed) {
                if (c.name && c.value) {
                  cookiesObj[c.name] = c.value;
                }
              }
            } else {
              cookiesObj = parsed;
            }
          } catch {
            return NextResponse.json({ success: false, error: 'Invalid cookies format' }, { status: 400 });
          }
        }

        // Validate we have required cookies
        const required = ['sessionid', 'csrftoken'];
        const missing = required.filter(r => !cookiesObj[r]);
        if (missing.length > 0) {
          return NextResponse.json({ 
            success: false, 
            error: `Missing required cookies: ${missing.join(', ')}` 
          }, { status: 400 });
        }

        // Save cookies
        const dir = path.dirname(COOKIES_FILE);
        await fs.mkdir(dir, { recursive: true });
        await fs.writeFile(COOKIES_FILE, JSON.stringify(cookiesObj, null, 2));

        return NextResponse.json({ 
          success: true, 
          output: `Saved ${Object.keys(cookiesObj).length} cookies` 
        });
      }

      case 'add': {
        const { username } = body;
        if (!username) {
          return NextResponse.json({ success: false, error: 'Username required' }, { status: 400 });
        }
        const result = await runScript(['--add', username], 30000);
        return NextResponse.json(result);
      }

      case 'remove': {
        const { username } = body;
        if (!username) {
          return NextResponse.json({ success: false, error: 'Username required' }, { status: 400 });
        }
        const result = await runScript(['--remove', username], 10000);
        return NextResponse.json(result);
      }

      case 'run': {
        const quick = body.quick === true;
        const args = quick ? ['--run', '--quick'] : ['--run'];
        // Long timeout for full scrape
        const result = await runScript(args, quick ? 120000 : 600000);
        return NextResponse.json(result);
      }

      case 'status': {
        // Check if cookies exist
        let hasCookies = false;
        try {
          await fs.access(COOKIES_FILE);
          const content = await fs.readFile(COOKIES_FILE, 'utf-8');
          const cookies = JSON.parse(content);
          hasCookies = !!cookies.sessionid;
        } catch {
          hasCookies = false;
        }
        return NextResponse.json({ success: true, loggedIn: hasCookies });
      }

      default:
        return NextResponse.json({ success: false, error: 'Unknown action' }, { status: 400 });
    }
  } catch (error) {
    console.error('IG Tracker manage error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
