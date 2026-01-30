#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */

/*
  Ensure DAILY_ACCOUNT_STATS has rows for today's date per account, and fill posts_made.

  Reads:
    - ACCOUNTS!A:D (account, of_tracking_link, infloww_pipeline, status)
    - History!A:G (date, account, subreddit, redgifs, reddit_url, score, caption)

  Writes:
    - DAILY_ACCOUNT_STATS rows for today with posts_made filled
    - clicks_per_post formula (clicks/posts)

  Usage:
    node scripts/sync-daily-account-stats.js --sheet <spreadsheetId> [--date dd.MM.yyyy.]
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
if (!spreadsheetId) {
  console.error('Missing --sheet <spreadsheetId>');
  process.exit(1);
}

const explicitDate = arg('--date');

function formatDateCET(d) {
  // CET is UTC+1 (ignoring DST; fine for winter ops). Spreadsheet uses dd.MM.yyyy.
  const ms = d.getTime() + 60 * 60 * 1000;
  const x = new Date(ms);
  const dd = String(x.getUTCDate()).padStart(2, '0');
  const mm = String(x.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = x.getUTCFullYear();
  return `${dd}.${mm}.${yyyy}.`;
}

const dateStr = explicitDate || formatDateCET(new Date());

const home = process.env.HOME || '';
const saPath = path.join(home, '.clawdbot', 'secrets', 'sa.json');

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

(async () => {
  const sheets = await sheetsClient();

  const accountsRes = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `'ACCOUNTS'!A2:D`,
    valueRenderOption: 'UNFORMATTED_VALUE',
  });

  const accounts = (accountsRes.data.values || [])
    .map((r) => ({
      account: String(r[0] || '').trim(),
      link: String(r[1] || '').trim(),
      pipeline: String(r[2] || '').trim(),
      status: String(r[3] || '').trim() || 'active',
    }))
    .filter((a) => a.account && a.status !== 'banned');

  // History: get enough rows (A:G)
  const histRes = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `'History'!A2:G`,
    valueRenderOption: 'UNFORMATTED_VALUE',
  });

  const history = (histRes.data.values || []).map((r) => ({
    date: String(r[0] || '').trim(),
    account: String(r[1] || '').trim(),
    subreddit: String(r[2] || '').trim(),
    redgifs: String(r[3] || '').trim(),
    redditUrl: String(r[4] || '').trim(),
  }));

  const postsByAccount = new Map();
  for (const h of history) {
    if (h.date !== dateStr) continue;
    if (!h.account) continue;
    postsByAccount.set(h.account, (postsByAccount.get(h.account) || 0) + 1);
  }

  // Read existing DAILY_ACCOUNT_STATS for today
  const dasRes = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `'DAILY_ACCOUNT_STATS'!A2:F`,
    valueRenderOption: 'UNFORMATTED_VALUE',
  });

  const existing = (dasRes.data.values || [])
    .map((r, idx) => ({
      row: idx + 2,
      date: String(r[0] || '').trim(),
      account: String(r[1] || '').trim(),
    }))
    .filter((r) => r.date === dateStr && r.account);

  const existingSet = new Set(existing.map((r) => r.account.toLowerCase()));

  const toAppend = [];
  for (const a of accounts) {
    if (existingSet.has(a.account.toLowerCase())) continue;
    const posts = postsByAccount.get(a.account) || 0;
    // clicks blank; clicks_per_post formula in column E
    toAppend.push([dateStr, a.account, posts, '', `=IFERROR(D${0}/C${0},"")`, '']);
  }

  if (toAppend.length) {
    // Append with placeholder formulas; then patch formulas correctly after we know row numbers.
    const appendRes = await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: `'DAILY_ACCOUNT_STATS'!A2:F`,
      valueInputOption: 'USER_ENTERED',
      insertDataOption: 'INSERT_ROWS',
      requestBody: { values: toAppend },
    });

    const updatedRange = appendRes.data.updates?.updatedRange; // e.g. DAILY_ACCOUNT_STATS!A9:F15
    // Determine first appended row index
    let firstRow = null;
    if (updatedRange) {
      const m = updatedRange.match(/!A(\d+):/);
      if (m) firstRow = Number(m[1]);
    }

    if (firstRow) {
      const formulas = toAppend.map((_, i) => {
        const r = firstRow + i;
        return [`=IFERROR(D${r}/C${r},"")`];
      });
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `'DAILY_ACCOUNT_STATS'!E${firstRow}:E${firstRow + toAppend.length - 1}`,
        valueInputOption: 'USER_ENTERED',
        requestBody: { values: formulas },
      });
    }
  }

  // Also update posts_made for existing rows for today
  if (existing.length) {
    const updates = existing.map((r) => {
      const posts = postsByAccount.get(r.account) || 0;
      return [posts];
    });
    // Find contiguous? easiest: update each row individually to avoid range complexity
    for (let i = 0; i < existing.length; i++) {
      const rowNum = existing[i].row;
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `'DAILY_ACCOUNT_STATS'!C${rowNum}:C${rowNum}`,
        valueInputOption: 'RAW',
        requestBody: { values: [updates[i]] },
      });
      // ensure formula present
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `'DAILY_ACCOUNT_STATS'!E${rowNum}:E${rowNum}`,
        valueInputOption: 'USER_ENTERED',
        requestBody: { values: [[`=IFERROR(D${rowNum}/C${rowNum},"")`]] },
      });
    }
  }

  console.log(JSON.stringify({ ok: true, date: dateStr, accounts: accounts.length, appended: toAppend.length }, null, 2));
})().catch((e) => {
  console.error('Fatal:', e);
  process.exit(1);
});
