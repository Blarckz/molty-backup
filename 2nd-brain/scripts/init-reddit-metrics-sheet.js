#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */

/*
  Initialize the Reddit ops spreadsheet with tabs needed for tracking.

  Creates (if missing):
    - ACCOUNTS
    - DAILY_ACCOUNT_STATS

  Seeds ACCOUNTS.account with unique accounts found in Subreddits!C.

  Usage:
    node scripts/init-reddit-metrics-sheet.js --sheet <spreadsheetId>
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

async function ensureSheetTab(sheets, title) {
  const meta = await sheets.spreadsheets.get({
    spreadsheetId,
    fields: 'sheets(properties(title,sheetId))',
  });
  const existing = (meta.data.sheets || []).find((s) => s.properties?.title === title);
  if (existing?.properties?.sheetId) return { created: false, sheetId: existing.properties.sheetId };

  const res = await sheets.spreadsheets.batchUpdate({
    spreadsheetId,
    requestBody: {
      requests: [{ addSheet: { properties: { title } } }],
    },
  });

  const sheetId = res.data.replies?.[0]?.addSheet?.properties?.sheetId;
  return { created: true, sheetId };
}

(async () => {
  const sheets = await sheetsClient();

  await ensureSheetTab(sheets, 'ACCOUNTS');
  await ensureSheetTab(sheets, 'DAILY_ACCOUNT_STATS');

  // Headers
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `'ACCOUNTS'!A1:D1`,
    valueInputOption: 'RAW',
    requestBody: {
      values: [[
        'account',
        'of_tracking_link',
        'infloww_pipeline',
        'status',
      ]],
    },
  });

  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `'DAILY_ACCOUNT_STATS'!A1:F1`,
    valueInputOption: 'RAW',
    requestBody: {
      values: [[
        'date',
        'account',
        'posts_made',
        'clicks',
        'clicks_per_post',
        'notes',
      ]],
    },
  });

  // Read existing accounts already in ACCOUNTS
  const accRes = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `'ACCOUNTS'!A2:A`,
    valueRenderOption: 'UNFORMATTED_VALUE',
  });
  const existingAccounts = new Set((accRes.data.values || []).map((r) => String(r[0] || '').trim()).filter(Boolean));

  // Extract accounts from Subreddits column C
  const subRes = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `'Subreddits'!C2:C`,
    valueRenderOption: 'UNFORMATTED_VALUE',
  });
  const found = Array.from(
    new Set((subRes.data.values || []).map((r) => String(r[0] || '').trim()).filter(Boolean))
  );

  const toAdd = found.filter((a) => !existingAccounts.has(a));

  if (toAdd.length) {
    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: `'ACCOUNTS'!A2:D`,
      valueInputOption: 'RAW',
      insertDataOption: 'INSERT_ROWS',
      requestBody: {
        values: toAdd.map((a) => [a, '', '', 'active']),
      },
    });
  }

  console.log(JSON.stringify({ ok: true, addedAccounts: toAdd.length, accounts: toAdd }, null, 2));
})().catch((e) => {
  console.error('Fatal:', e);
  process.exit(1);
});
