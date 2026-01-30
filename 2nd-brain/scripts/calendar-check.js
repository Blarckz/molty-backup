#!/usr/bin/env node
// Quick calendar check script
// Usage: node scripts/calendar-check.js [calendarId] [hours]

const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

const SA_PATH = path.join(process.env.HOME || '', '.clawdbot', 'secrets', 'sa.json');

async function main() {
  const calendarId = process.argv[2] || 'primary';
  const hours = Number(process.argv[3] || '24');

  const creds = JSON.parse(fs.readFileSync(SA_PATH, 'utf8'));
  const auth = new google.auth.JWT({
    email: creds.client_email,
    key: creds.private_key,
    scopes: ['https://www.googleapis.com/auth/calendar.readonly'],
  });
  await auth.authorize();

  const calendar = google.calendar({ version: 'v3', auth });

  const now = new Date();
  const timeMax = new Date(now.getTime() + hours * 60 * 60 * 1000);

  console.log(`Fetching events for ${calendarId} (next ${hours}h)...\n`);

  try {
    const res = await calendar.events.list({
      calendarId,
      timeMin: now.toISOString(),
      timeMax: timeMax.toISOString(),
      maxResults: 20,
      singleEvents: true,
      orderBy: 'startTime',
    });

    const events = res.data.items || [];
    if (events.length === 0) {
      console.log('No upcoming events.');
      return;
    }

    for (const e of events) {
      const start = e.start?.dateTime || e.start?.date;
      console.log(`• ${start} — ${e.summary}`);
      if (e.location) console.log(`  📍 ${e.location}`);
    }
  } catch (err) {
    console.error('Error:', err.message);
    if (err.message.includes('Not Found')) {
      console.log('\n⚠️  Calendar not shared with service account.');
      console.log('Share your calendar with: clawdbot12@model-gearing-485812-n5.iam.gserviceaccount.com');
    }
  }
}

main();
