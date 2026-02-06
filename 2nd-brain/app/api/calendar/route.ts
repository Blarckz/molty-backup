import { NextRequest, NextResponse } from 'next/server';
import { google } from 'googleapis';
import fs from 'fs';

const SA_PATH = '/home/petar/.config/gogcli/sa-Y2xhd2Rib3QxMkBtb2RlbC1nZWFyaW5nLTQ4NTgxMi1uNS5pYW0uZ3NlcnZpY2VhY2NvdW50LmNvbQ.json';
const DEFAULT_CALENDAR = '791e6eee964905c68135d0395babb0465f887e07153f4ec8445e4ecc4ebd89b9@group.calendar.google.com';

async function getCalendarClient(scopes: string[] = ['https://www.googleapis.com/auth/calendar']) {
  const creds = JSON.parse(fs.readFileSync(SA_PATH, 'utf8'));
  const auth = new google.auth.JWT({
    email: creds.client_email,
    key: creds.private_key,
    scopes,
  });
  await auth.authorize();
  return google.calendar({ version: 'v3', auth });
}

/**
 * GET /api/calendar
 * Query params:
 *   - calendarId: override default calendar
 *   - timeMin: ISO date string (default: start of current month)
 *   - timeMax: ISO date string (default: end of current month)
 *   - hours: alternative — fetch next N hours from now
 */
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const calendarId = url.searchParams.get('calendarId') || DEFAULT_CALENDAR;

  let timeMin: string;
  let timeMax: string;

  if (url.searchParams.has('timeMin') && url.searchParams.has('timeMax')) {
    timeMin = url.searchParams.get('timeMin')!;
    timeMax = url.searchParams.get('timeMax')!;
  } else if (url.searchParams.has('hours')) {
    const hours = Number(url.searchParams.get('hours') || '24');
    const now = new Date();
    timeMin = now.toISOString();
    timeMax = new Date(now.getTime() + hours * 60 * 60 * 1000).toISOString();
  } else {
    // Default: current month
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    timeMin = startOfMonth.toISOString();
    timeMax = endOfMonth.toISOString();
  }

  try {
    const calendar = await getCalendarClient(['https://www.googleapis.com/auth/calendar.readonly']);

    const res = await calendar.events.list({
      calendarId,
      timeMin,
      timeMax,
      maxResults: 250,
      singleEvents: true,
      orderBy: 'startTime',
    });

    const events = (res.data.items || []).map((e) => ({
      id: e.id,
      summary: e.summary || '(No title)',
      start: e.start?.dateTime || e.start?.date,
      end: e.end?.dateTime || e.end?.date,
      location: e.location,
      description: e.description?.slice(0, 500),
      colorId: e.colorId,
      htmlLink: e.htmlLink,
    }));

    return NextResponse.json({ ok: true, events, calendarId, timeMin, timeMax });
  } catch (err: unknown) {
    const error = err as Error & { code?: number };
    console.error('Calendar GET error:', error.message);
    return NextResponse.json(
      { ok: false, error: error.message, code: error.code },
      { status: 500 }
    );
  }
}

/**
 * POST /api/calendar
 * Body JSON:
 *   - summary: string (required)
 *   - start: ISO datetime or date string (required)
 *   - end: ISO datetime or date string (required)
 *   - description?: string
 *   - location?: string
 *   - calendarId?: string
 *   - allDay?: boolean
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { summary, start, end, description, location, calendarId: cid, allDay } = body;

    if (!summary || !start || !end) {
      return NextResponse.json(
        { ok: false, error: 'summary, start, and end are required' },
        { status: 400 }
      );
    }

    const calendar = await getCalendarClient();
    const calendarId = cid || DEFAULT_CALENDAR;

    const eventBody: Record<string, unknown> = {
      summary,
      description: description || undefined,
      location: location || undefined,
    };

    if (allDay) {
      // All-day events use date (YYYY-MM-DD) instead of dateTime
      eventBody.start = { date: start.split('T')[0] };
      eventBody.end = { date: end.split('T')[0] };
    } else {
      eventBody.start = { dateTime: start, timeZone: 'Europe/Zagreb' };
      eventBody.end = { dateTime: end, timeZone: 'Europe/Zagreb' };
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res = await calendar.events.insert({
      calendarId,
      requestBody: eventBody,
    } as any);

    return NextResponse.json({
      ok: true,
      event: {
        id: res.data.id,
        summary: res.data.summary,
        start: res.data.start?.dateTime || res.data.start?.date,
        end: res.data.end?.dateTime || res.data.end?.date,
        htmlLink: res.data.htmlLink,
      },
    });
  } catch (err: unknown) {
    const error = err as Error & { code?: number };
    console.error('Calendar POST error:', error.message);
    return NextResponse.json(
      { ok: false, error: error.message, code: error.code },
      { status: 500 }
    );
  }
}
