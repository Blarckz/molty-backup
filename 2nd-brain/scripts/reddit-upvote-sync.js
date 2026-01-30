#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */

/*
  Sync Reddit post scores into a Google Sheet.

  - Reads cookies from: ~/.clawdbot/secrets/reddit-cookies.json (EditThisCookie export)
  - Uses Google service account: ~/.clawdbot/secrets/sa.json
  - Updates History!F with current `score` for the last N rows where History!E has a reddit URL.

  Usage:
    node scripts/reddit-upvote-sync.js --sheet <spreadsheetId> [--tab History] [--n 300]
*/

const fs = require('fs');
const path = require('path');
const { google } = require('googleapis');

function arg(name, def = null) {
  const i = process.argv.indexOf(name);
  if (i === -1) return def;
  return process.argv[i + 1] ?? def;
}

const sheetId = arg('--sheet');
const tab = arg('--tab', 'History');
const n = Number(arg('--n', '300'));

if (!sheetId) {
  console.error('Missing --sheet <spreadsheetId>');
  process.exit(1);
}

const home = process.env.HOME || '';
const cookiePath = path.join(home, '.clawdbot', 'secrets', 'reddit-cookies.json');
const saPath = path.join(home, '.clawdbot', 'secrets', 'sa.json');

function loadCookiesHeader() {
  const raw = fs.readFileSync(cookiePath, 'utf8');
  const cookies = JSON.parse(raw);
  const pairs = cookies
    .filter((c) => c && c.name && typeof c.value !== 'undefined')
    .map((c) => `${c.name}=${c.value}`);
  return pairs.join('; ');
}

async function sheetsClient() {
  const creds = JSON.parse(fs.readFileSync(saPath, 'utf8'));
  const auth = new google.auth.JWT({
    email: creds.client_email,
    key: creds.private_key,
    scopes: [
      'https://www.googleapis.com/auth/spreadsheets',
      'https://www.googleapis.com/auth/drive',
    ],
  });
  await auth.authorize();
  return google.sheets({ version: 'v4', auth });
}

async function resolveShareUrl(url, cookieHeader) {
  // Mobile share URLs like reddit.com/r/sub/s/xxxxx need to be resolved
  if (!url.includes('/s/')) return url;

  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ClawdbotUpvoteSync/1.0',
        'Cookie': cookieHeader,
      },
      redirect: 'manual',
    });

    const location = res.headers.get('location');
    if (location && location.includes('/comments/')) {
      return location;
    }
  } catch {}

  return url;
}

async function fetchScore(url, cookieHeader) {
  // Resolve mobile share URLs first
  const resolvedUrl = await resolveShareUrl(url, cookieHeader);

  // Only process if it's a comments URL
  if (!resolvedUrl.includes('/comments/')) {
    return { ok: false, status: 0 };
  }

  const jsonUrl = resolvedUrl.split('?')[0].replace(/\/$/, '') + '.json?raw_json=1';
  const res = await fetch(jsonUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ClawdbotUpvoteSync/1.0',
      'Cookie': cookieHeader,
      'Accept': 'application/json,text/plain,*/*',
    },
    redirect: 'follow',
  });

  if (!res.ok) {
    return { ok: false, status: res.status };
  }

  const data = await res.json();
  const post = data?.[0]?.data?.children?.[0]?.data;
  const score = post?.score;
  if (typeof score === 'number') return { ok: true, score };
  return { ok: false, status: 200 };
}

(async () => {
  const cookieHeader = loadCookiesHeader();
  if (!cookieHeader || cookieHeader.length < 10) {
    console.error('Cookie header looks empty. Did you export reddit cookies correctly?');
    process.exit(1);
  }

  const sheets = await sheetsClient();

  // Determine last row: read column E (urls) only.
  const colERes = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range: `'${tab}'!E:E`,
    valueRenderOption: 'UNFORMATTED_VALUE',
  });

  const colE = colERes.data.values || [];
  const lastRow = colE.length; // includes row 1 if present
  if (lastRow < 2) {
    console.log('No data rows.');
    return;
  }

  const startRow = Math.max(2, lastRow - n + 1);

  // Read E and existing F for those rows
  const range = `'${tab}'!E${startRow}:F${lastRow}`;
  const dataRes = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range,
    valueRenderOption: 'UNFORMATTED_VALUE',
  });

  const rows = dataRes.data.values || [];

  let updated = 0;
  let blocked = 0;

  const outF = [];
  for (let i = 0; i < rows.length; i++) {
    const url = String(rows[i]?.[0] || '').trim();
    const existing = rows[i]?.[1];

    if (!url.includes('reddit.com')) {
      outF.push([existing ?? '']);
      continue;
    }

    try {
      const r = await fetchScore(url, cookieHeader);
      if (r.ok) {
        outF.push([r.score]);
        updated++;
      } else {
        outF.push([existing ?? '']);
        if (r.status === 403 || r.status === 429) blocked++;
      }
    } catch {
      outF.push([existing ?? '']);
    }

    // small pacing
    await new Promise((res) => setTimeout(res, 250));
  }

  // Write only column F
  await sheets.spreadsheets.values.update({
    spreadsheetId: sheetId,
    range: `'${tab}'!F${startRow}:F${lastRow}`,
    valueInputOption: 'RAW',
    requestBody: { values: outF },
  });

  console.log(`Done. rows=${rows.length} updated=${updated} blocked=${blocked} startRow=${startRow} lastRow=${lastRow}`);
})().catch((e) => {
  console.error('Fatal:', e);
  process.exit(1);
});
