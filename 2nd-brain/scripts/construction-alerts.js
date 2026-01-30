#!/usr/bin/env node
/**
 * Construction Alerts
 * Checks project margins and activity, outputs alerts for Clawdbot to send
 */

const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

const SA_PATH = path.join(process.env.HOME, '.clawdbot', 'secrets', 'sa.json');
const SPREADSHEET_ID = '1WUMdhLNVeZXccM3T8IygAhYs9vG-Dnvx869RpeIggqk';

function num(v) {
  const n = Number(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}

function parseDate(d) {
  const m = String(d).match(/(\d{1,2})\.(\d{1,2})\.?(\d{4})?/);
  if (!m) return null;
  const now = new Date();
  let year = m[3] ? Number(m[3]) : now.getFullYear();
  let date = new Date(year, Number(m[2]) - 1, Number(m[1]));
  // If date is in the future, it's probably from last year
  if (date > now) {
    date = new Date(year - 1, Number(m[2]) - 1, Number(m[1]));
  }
  return date;
}

async function main() {
  const creds = JSON.parse(fs.readFileSync(SA_PATH, 'utf8'));
  const auth = new google.auth.JWT({
    email: creds.client_email,
    key: creds.private_key,
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
  });
  await auth.authorize();
  const sheets = google.sheets({ version: 'v4', auth });

  // Get sites
  const cfgRes = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: `'CONFIG'!A2:A`,
    valueRenderOption: 'UNFORMATTED_VALUE',
  });
  const sites = [...new Set((cfgRes.data.values || []).map(r => String(r[0] || '').trim()).filter(Boolean))];

  const alerts = [];
  const now = new Date();

  for (const site of sites) {
    try {
      const res = await sheets.spreadsheets.values.get({
        spreadsheetId: SPREADSHEET_ID,
        range: `'${site}'!A:Q`,
        valueRenderOption: 'UNFORMATTED_VALUE',
      });

      const data = (res.data.values || []).slice(2);
      if (!data.length) continue;

      let naplativo = 0;
      let costs = 0;
      let lastDate = null;

      for (const r of data) {
        const rowDate = String(r[0] || '').trim();
        if (!rowDate) continue;

        naplativo += num(r[5]);
        costs += num(r[6]) + num(r[12]);
        
        const parsed = parseDate(rowDate);
        if (parsed && (!lastDate || parsed > lastDate)) {
          lastDate = parsed;
        }
      }

      const profit = naplativo - costs;
      const margin = naplativo > 0 ? (profit / naplativo) * 100 : 0;

      // Alert: margin below 10%
      if (margin < 10 && naplativo > 0) {
        alerts.push({
          type: 'low_margin',
          site,
          margin: margin.toFixed(1),
          message: `⚠️ ${site}: Margin at ${margin.toFixed(1)}% (below 10%)`
        });
      }

      // Alert: no entry for 3+ days
      if (lastDate) {
        const daysSince = Math.floor((now - lastDate) / (1000 * 60 * 60 * 24));
        if (daysSince >= 3) {
          alerts.push({
            type: 'stale',
            site,
            daysSince,
            message: `📋 ${site}: No entries for ${daysSince} days (last: ${lastDate.toLocaleDateString('hr-HR')})`
          });
        }
      }
    } catch (e) {
      // skip
    }
  }

  if (alerts.length === 0) {
    console.log('OK');
  } else {
    console.log(JSON.stringify({ alerts }));
  }
}

main().catch(e => {
  console.error('Error:', e.message);
  process.exit(1);
});
