import { NextResponse } from 'next/server';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

const ALERTS_FILE = join(homedir(), '.clawdbot', 'ig-tracker', 'alerts.json');

export async function GET() {
  try {
    if (!existsSync(ALERTS_FILE)) {
      return NextResponse.json({ pending: [], sent: {} });
    }

    const raw = readFileSync(ALERTS_FILE, 'utf-8');
    const alerts = JSON.parse(raw);

    return NextResponse.json(alerts);
  } catch (error) {
    console.error('Error loading alerts:', error);
    return NextResponse.json({ error: 'Failed to load alerts' }, { status: 500 });
  }
}

// Clear pending alerts after they've been shown
export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    if (body.action === 'clear') {
      if (existsSync(ALERTS_FILE)) {
        const raw = readFileSync(ALERTS_FILE, 'utf-8');
        const alerts = JSON.parse(raw);
        alerts.pending = [];
        writeFileSync(ALERTS_FILE, JSON.stringify(alerts, null, 2));
      }
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    console.error('Error processing alerts:', error);
    return NextResponse.json({ error: 'Failed to process' }, { status: 500 });
  }
}
