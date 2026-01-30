#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */

/*
  Sync Reddit karma into ACCOUNTS tab.

  Reads cookies from: ~/.clawdbot/secrets/reddit-cookies.json

  Sheet expectations:
    - ACCOUNTS tab with header row at row 1.
    - Column A: account

  This script ensures headers exist for:
    - link_karma
    - comment_karma
    - total_karma
    - reddit_created_utc
    - karma_checked_at

  Usage:
    node scripts/reddit-karma-sync.js --sheet <spreadsheetId> [--limit 50]
*/

const fs = require('fs');
const path = require('path');
const { google } = require('googleapis');

function arg(name, def = null) {
  const i = process.argv.indexOf(name);
  if (i === -1) return def;
  return process.argv[i + 1] ?? def;
}

const spreadsheetId = arg('--sheet');
const limit = Number(arg('--limit', '50'));

if (!spreadsheetId) {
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

async function fetchAbout(username, cookieHeader) {
  const url = `https://www.reddit.com/user/${encodeURIComponent(username)}/about.json?raw_json=1`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ClawdbotKarmaSync/1.0',
      'Cookie': cookieHeader,
      'Accept': 'application/json,text/plain,*/*',
    },
  });
  if (!res.ok) return { ok: false, status: res.status };
  const data = await res.json();
  const d = data?.data;
  return {
    ok: true,
    link_karma: d?.link_karma ?? null,
    comment_karma: d?.comment_karma ?? null,
    total_karma: d?.total_karma ?? null,
    created_utc: d?.created_utc ?? null,
  };
}

(async () => {
  const cookieHeader = loadCookiesHeader();
  if (!cookieHeader || cookieHeader.length < 10) {
    console.error('Cookie header looks empty.');
    process.exit(1);
  }

  const sheets = await sheetsClient();

  // Read header row
  const headerRes = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `'ACCOUNTS'!A1:Z1`,
    valueRenderOption: 'UNFORMATTED_VALUE',
  });
  const header = (headerRes.data.values?.[0] || []).map((v) => String(v || '').trim());

  function colIndex(name) {
    const idx = header.findIndex((h) => h.toLowerCase() === name.toLowerCase());
    return idx >= 0 ? idx : -1;
  }

  const needed = ['link_karma', 'comment_karma', 'total_karma', 'reddit_created_utc', 'karma_checked_at'];
  let changed = false;
  for (const n of needed) {
    if (colIndex(n) === -1) {
      header.push(n);
      changed = true;
    }
  }

  if (changed) {
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `'ACCOUNTS'!A1:${String.fromCharCode(65 + header.length - 1)}1`,
      valueInputOption: 'RAW',
      requestBody: { values: [header] },
    });
  }

  // Read accounts list
  const accRes = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `'ACCOUNTS'!A2:A`,
    valueRenderOption: 'UNFORMATTED_VALUE',
  });
  const accounts = (accRes.data.values || []).map((r) => String(r[0] || '').trim()).filter(Boolean).slice(0, limit);

  // We'll update row-by-row to avoid huge batch complexity.
  const linkIdx = colIndex('link_karma') + 1;
  const checkedIdx = colIndex('karma_checked_at') + 1;

  let ok = 0;
  let blocked = 0;

  for (let i = 0; i < accounts.length; i++) {
    const a = accounts[i];
    const rowNum = i + 2;

    const res = await fetchAbout(a, cookieHeader);
    const now = new Date().toISOString();

    if (res.ok) {
      ok++;
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `'ACCOUNTS'!${colLetter(linkIdx)}${rowNum}:${colLetter(checkedIdx)}${rowNum}`,
        valueInputOption: 'RAW',
        requestBody: {
          values: [[
            res.link_karma ?? '',
            res.comment_karma ?? '',
            res.total_karma ?? '',
            res.created_utc ?? '',
            now,
          ]],
        },
      });
    } else {
      if (res.status === 403 || res.status === 429) blocked++;
      // still write checked_at so you know it ran
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `'ACCOUNTS'!${colLetter(checkedIdx)}${rowNum}:${colLetter(checkedIdx)}${rowNum}`,
        valueInputOption: 'RAW',
        requestBody: { values: [[now]] },
      });
    }

    await new Promise((r) => setTimeout(r, 250));
  }

  console.log(JSON.stringify({ ok: true, accounts: accounts.length, updated: ok, blocked }, null, 2));
})();

function colLetter(n) {
  // 1-indexed
  let s = '';
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}
