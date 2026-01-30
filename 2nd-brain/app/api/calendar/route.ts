import { NextResponse } from 'next/server';
import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';

const SA_PATH = path.join(process.env.HOME || '', '.clawdbot', 'secrets', 'sa.json');

async function getCalendarClient() {
  const creds = JSON.parse(fs.readFileSync(SA_PATH, 'utf8'));
  const auth = new google.auth.JWT({
    email: creds.client_email,
    key: creds.private_key,
    scopes: ['https://www.googleapis.com/auth/calendar.readonly'],
  });
  await auth.authorize();
  return google.calendar({ version: 'v3', auth });
}

const DEFAULT_CALENDAR = '791e6eee964905c68135d0395babb0465f887e07153f4ec8445e4ecc4ebd89b9@group.calendar.google.com';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const calendarId = url.searchParams.get('calendarId') || DEFAULT_CALENDAR;
  const hours = Number(url.searchParams.get('hours') || '24');

  try {
    const calendar = await getCalendarClient();

    const now = new Date();
    const timeMax = new Date(now.getTime() + hours * 60 * 60 * 1000);

    const res = await calendar.events.list({
      calendarId,
      timeMin: now.toISOString(),
      timeMax: timeMax.toISOString(),
      maxResults: 20,
      singleEvents: true,
      orderBy: 'startTime',
    });

    const events = (res.data.items || []).map((e) => ({
      id: e.id,
      summary: e.summary,
      start: e.start?.dateTime || e.start?.date,
      end: e.end?.dateTime || e.end?.date,
      location: e.location,
      description: e.description?.slice(0, 200),
    }));

    return NextResponse.json({ ok: true, events, calendarId, hours });
  } catch (err: unknown) {
    const error = err as Error & { code?: number };
    return NextResponse.json(
      { ok: false, error: error.message, code: error.code },
      { status: 500 }
    );
  }
}
