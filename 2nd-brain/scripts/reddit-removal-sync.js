#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */

/*
  Sync Reddit post removal status into the History tab.

  Sheet expectations (current):
    History columns A-G:
      A date
      B account
      C subreddit
      D media (redgifs)
      E reddit_url
      F upvotes/score
      G caption

  This script adds (if missing) headers starting at H:
      H post_id
      I removal_status
      J removed_by_category
      K removal_checked_at

  removal_status values:
    - live
    - removed_mod
    - removed_reddit
    - deleted
    - unknown

  Uses logged-in cookies at ~/.clawdbot/secrets/reddit-cookies.json

  Usage:
    node scripts/reddit-removal-sync.js --sheet <spreadsheetId> [--tab History] [--n 300]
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
  return cookies
    .filter((c) => c && c.name && typeof c.value !== 'undefined')
    .map((c) => `${c.name}=${c.value}`)
    .join('; ');
}

async function sheetsClient() {
  const creds = JSON.parse(fs.readFileSync(saPath, 'utf8'));
  const auth = new google.auth.JWT({
    email: creds.client_email,
    key: creds.private_key,
    scopes: ['https://www.googleapis.com/auth/spreadsheets', 'https://www.googleapis.com/auth/drive'],
  });
  await auth.authorize();
  return google.sheets({ version: 'v4', auth });
}

function parsePostId(redditUrl) {
  const m = redditUrl.match(/\/comments\/([a-z0-9]+)\//i);
  return m ? m[1] : '';
}

async function resolveShareUrl(url, cookieHeader) {
  // Mobile share URLs like reddit.com/r/sub/s/xxxxx need to be resolved
  if (!url.includes('/s/')) return url;

  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ClawdbotRemovalSync/1.0',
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

async function fetchPostData(redditUrl, cookieHeader) {
  // Resolve mobile share URLs first
  const resolvedUrl = await resolveShareUrl(redditUrl, cookieHeader);
  
  // Only process if it's a comments URL
  if (!resolvedUrl.includes('/comments/')) {
    return { ok: false, status: 0 };
  }
  
  const jsonUrl = resolvedUrl.split('?')[0].replace(/\/$/, '') + '.json?raw_json=1';
  const res = await fetch(jsonUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ClawdbotRemovalSync/1.0',
      'Cookie': cookieHeader,
      'Accept': 'application/json,text/plain,*/*',
    },
    redirect: 'follow',
  });
  if (!res.ok) return { ok: false, status: res.status };
  const data = await res.json();
  const post = data?.[0]?.data?.children?.[0]?.data;
  return { ok: true, post };
}

function classify(post) {
  const removedBy = post?.removed_by_category || '';
  const author = post?.author;
  const selftext = (post?.selftext || '').toLowerCase();
  const title = (post?.title || '').toLowerCase();

  if (author === '[deleted]') return { status: 'deleted', removedBy };

  // Many removals show title/selftext as [removed] while author still exists.
  const looksRemoved = selftext === '[removed]' || selftext === '[deleted]' || title === '[removed]';

  if (removedBy) {
    if (removedBy === 'moderator' || removedBy === 'automod_filtered') return { status: 'removed_mod', removedBy };
    if (removedBy === 'reddit' || removedBy === 'content_takedown' || removedBy === 'anti_evil_ops')
      return { status: 'removed_reddit', removedBy };
    // other categories: deleted, user, etc.
    if (removedBy === 'deleted' || removedBy === 'user') return { status: 'deleted', removedBy };
    return { status: 'unknown', removedBy };
  }

  if (looksRemoved) return { status: 'unknown', removedBy: '' };

  return { status: 'live', removedBy: '' };
}

(async () => {
  const cookieHeader = loadCookiesHeader();
  const sheets = await sheetsClient();

  // Ensure headers for H-K exist (row 1)
  const headerRes = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range: `'${tab}'!A1:K1`,
    valueRenderOption: 'UNFORMATTED_VALUE',
  });
  const header = headerRes.data.values?.[0] || [];
  const needs = ['post_id', 'removal_status', 'removed_by_category', 'removal_checked_at'];
  const startCol = 8; // H

  let mustWriteHeader = false;
  for (let i = 0; i < needs.length; i++) {
    if (String(header[startCol - 1 + i] || '').trim() !== needs[i]) {
      mustWriteHeader = true;
    }
  }

  if (mustWriteHeader) {
    const newHeader = [...header];
    while (newHeader.length < startCol - 1) newHeader.push('');
    for (let i = 0; i < needs.length; i++) newHeader[startCol - 1 + i] = needs[i];

    await sheets.spreadsheets.values.update({
      spreadsheetId: sheetId,
      range: `'${tab}'!A1:K1`,
      valueInputOption: 'RAW',
      requestBody: { values: [newHeader.slice(0, 11)] },
    });
  }

  // Determine last row from column E
  const colERes = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range: `'${tab}'!E:E`,
    valueRenderOption: 'UNFORMATTED_VALUE',
  });
  const colE = colERes.data.values || [];
  const lastRow = colE.length;
  if (lastRow < 2) {
    console.log('No data rows.');
    return;
  }

  const startRow = Math.max(2, lastRow - n + 1);

  // Read E and existing H-K for those rows
  const readRange = `'${tab}'!E${startRow}:K${lastRow}`; // E..K includes url + score + caption + our cols
  const dataRes = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range: readRange,
    valueRenderOption: 'UNFORMATTED_VALUE',
  });

  const rows = dataRes.data.values || [];

  const out = [];
  let updated = 0;
  let blocked = 0;

  for (let i = 0; i < rows.length; i++) {
    const url = String(rows[i]?.[0] || '').trim(); // E
    const existingPostId = String(rows[i]?.[3] || '').trim(); // H is at index 3 within E..K
    const existingStatus = String(rows[i]?.[4] || '').trim();
    const existingRemovedBy = String(rows[i]?.[5] || '').trim();

    const now = new Date().toISOString();

    if (!url.includes('reddit.com')) {
      out.push([existingPostId || '', existingStatus || '', existingRemovedBy || '', now]);
      continue;
    }

    const postId = existingPostId || parsePostId(url);

    try {
      const r = await fetchPostData(url, cookieHeader);
      if (r.ok) {
        const c = classify(r.post);
        out.push([postId, c.status, c.removedBy || '', now]);
        updated++;
      } else {
        if (r.status === 403 || r.status === 429) blocked++;
        out.push([postId, existingStatus || '', existingRemovedBy || '', now]);
      }
    } catch {
      out.push([postId, existingStatus || '', existingRemovedBy || '', now]);
    }

    await new Promise((res) => setTimeout(res, 250));
  }

  // Write H-K
  await sheets.spreadsheets.values.update({
    spreadsheetId: sheetId,
    range: `'${tab}'!H${startRow}:K${lastRow}`,
    valueInputOption: 'RAW',
    requestBody: { values: out },
  });

  console.log(`Done. rows=${rows.length} updated=${updated} blocked=${blocked} startRow=${startRow} lastRow=${lastRow}`);
})();
