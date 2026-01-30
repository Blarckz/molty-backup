import { NextResponse } from 'next/server';
import { sheetsClient } from '@/lib/google';
import { CONSTRUCTION_SPREADSHEET_ID } from '@/lib/constructionSheet';

function num(v: unknown) {
  const n = Number(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}

function parseDate(d: string): { parsed: Date | null; original: string } {
  const m = d.match(/(\d{1,2})\.(\d{1,2})\.?(\d{4})?/);
  if (!m) return { parsed: null, original: d };
  return { 
    parsed: new Date(Number(m[3] || '2026'), Number(m[2]) - 1, Number(m[1])),
    original: d
  };
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const days = Number(url.searchParams.get('days') || '14');

  const sheets = await sheetsClient();

  // Get sites from CONFIG
  const cfgRes = await sheets.spreadsheets.values.get({
    spreadsheetId: CONSTRUCTION_SPREADSHEET_ID,
    range: `'CONFIG'!A2:A`,
    valueRenderOption: 'UNFORMATTED_VALUE',
  });
  const sites = Array.from(new Set((cfgRes.data.values || []).map((r) => String(r[0] || '').trim()).filter(Boolean)));

  // Aggregate by date
  const dayMap: Record<string, { date: string; naplativo: number; mat: number; labor: number; profit: number; rows: number }> = {};

  for (const site of sites) {
    try {
      const res = await sheets.spreadsheets.values.get({
        spreadsheetId: CONSTRUCTION_SPREADSHEET_ID,
        range: `'${site}'!A:Q`,
        valueRenderOption: 'UNFORMATTED_VALUE',
      });

      const data = (res.data.values || []).slice(2);
      
      for (const r of data) {
        const rowDate = String(r[0] || '').trim();
        if (!rowDate) continue;

        const { parsed, original } = parseDate(rowDate);
        if (!parsed) continue;
        
        const key = parsed.toISOString().slice(0, 10);
        
        const rowNaplativo = num(r[5]);
        const rowMat = num(r[6]);
        const rowLabor = num(r[12]);
        const rowProfit = num(r[14]);

        if (!dayMap[key]) dayMap[key] = { date: original, naplativo: 0, mat: 0, labor: 0, profit: 0, rows: 0 };
        dayMap[key].naplativo += rowNaplativo;
        dayMap[key].mat += rowMat;
        dayMap[key].labor += rowLabor;
        dayMap[key].profit += rowProfit;
        dayMap[key].rows += 1;
      }
    } catch {
      // skip
    }
  }

  // Sort by date (newest first) and take last N days
  const history = Object.entries(dayMap)
    .map(([, data]) => data)
    .sort((a, b) => {
      const pa = parseDate(a.date).parsed?.getTime() || 0;
      const pb = parseDate(b.date).parsed?.getTime() || 0;
      return pb - pa; // newest first
    })
    .slice(0, days);

  // Calculate totals
  const totals = history.reduce(
    (acc, d) => ({
      naplativo: acc.naplativo + d.naplativo,
      mat: acc.mat + d.mat,
      labor: acc.labor + d.labor,
      profit: acc.profit + d.profit,
      rows: acc.rows + d.rows,
    }),
    { naplativo: 0, mat: 0, labor: 0, profit: 0, rows: 0 }
  );

  return NextResponse.json({ 
    days,
    totals,
    history,
    sites,
  });
}
