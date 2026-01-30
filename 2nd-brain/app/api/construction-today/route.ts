/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from 'next/server';
import { sheetsClient } from '@/lib/google';
import { CONSTRUCTION_SPREADSHEET_ID } from '@/lib/constructionSheet';

function num(v: unknown) {
  const n = Number(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}

function todayCET(): string {
  const d = new Date(Date.now() + 60 * 60 * 1000);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = d.getUTCFullYear();
  return `${dd}.${mm}.${yyyy}.`;
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const dateParam = url.searchParams.get('date') || todayCET();

  const sheets = await sheetsClient();

  // Get list of site tabs from CONFIG (unique sites)
  const cfgRes = await sheets.spreadsheets.values.get({
    spreadsheetId: CONSTRUCTION_SPREADSHEET_ID,
    range: `'CONFIG'!A2:A`,
    valueRenderOption: 'UNFORMATTED_VALUE',
  });
  const sites = Array.from(new Set((cfgRes.data.values || []).map((r) => String(r[0] || '').trim()).filter(Boolean)));

  const rows: any[] = [];

  for (const site of sites) {
    try {
      const res = await sheets.spreadsheets.values.get({
        spreadsheetId: CONSTRUCTION_SPREADSHEET_ID,
        range: `'${site}'!A:Q`,
        valueRenderOption: 'UNFORMATTED_VALUE',
      });

      const data = (res.data.values || []).slice(2); // skip header rows

      for (const r of data) {
        const rowDate = String(r[0] || '').trim();
        if (rowDate !== dateParam) continue;

        const itemLabel = String(r[1] || '').trim();
        const [category, item] = itemLabel.includes('•')
          ? itemLabel.split('•').map((s) => s.trim())
          : ['', itemLabel];

        rows.push({
          site,
          date: rowDate,
          category: category || 'Uncategorized',
          item: item || itemLabel,
          qty: num(r[2]),
          sell: num(r[3]),
          matPer: num(r[4]),
          naplativo: num(r[5]),
          trosakMat: num(r[6]),
          naplativoMinusMat: num(r[7]),
          people: num(r[8]),
          hours: num(r[9]),
          ukupnoSati: num(r[10]),
          hourly: num(r[11]),
          trosakSati: num(r[12]),
          brutoProfit: num(r[14]),
          note: String(r[16] || '').trim(),
        });
      }
    } catch {
      // tab might not exist
    }
  }

  // Aggregate
  const totals = {
    naplativo: 0,
    mat: 0,
    labor: 0,
    profit: 0,
    rows: rows.length,
  };

  const bySite: Record<string, typeof totals> = {};
  const byCategory: Record<string, typeof totals> = {};

  for (const r of rows) {
    totals.naplativo += r.naplativo;
    totals.mat += r.trosakMat;
    totals.labor += r.trosakSati;
    totals.profit += r.brutoProfit;

    if (!bySite[r.site]) bySite[r.site] = { naplativo: 0, mat: 0, labor: 0, profit: 0, rows: 0 };
    bySite[r.site].naplativo += r.naplativo;
    bySite[r.site].mat += r.trosakMat;
    bySite[r.site].labor += r.trosakSati;
    bySite[r.site].profit += r.brutoProfit;
    bySite[r.site].rows++;

    if (!byCategory[r.category]) byCategory[r.category] = { naplativo: 0, mat: 0, labor: 0, profit: 0, rows: 0 };
    byCategory[r.category].naplativo += r.naplativo;
    byCategory[r.category].mat += r.trosakMat;
    byCategory[r.category].labor += r.trosakSati;
    byCategory[r.category].profit += r.brutoProfit;
    byCategory[r.category].rows++;
  }

  return NextResponse.json({ date: dateParam, totals, bySite, byCategory, rows });
}
