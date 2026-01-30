import { NextResponse } from 'next/server';
import { sheetsClient } from '@/lib/google';
import { CONSTRUCTION_SPREADSHEET_ID } from '@/lib/constructionSheet';

function num(v: unknown) {
  const n = Number(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}

export async function GET() {
  const sheets = await sheetsClient();

  // Get list of site tabs from CONFIG
  const cfgRes = await sheets.spreadsheets.values.get({
    spreadsheetId: CONSTRUCTION_SPREADSHEET_ID,
    range: `'CONFIG'!A2:A`,
    valueRenderOption: 'UNFORMATTED_VALUE',
  });
  const sites = Array.from(new Set((cfgRes.data.values || []).map((r) => String(r[0] || '').trim()).filter(Boolean)));

  const projects: Record<string, {
    name: string;
    entries: number;
    naplativo: number;
    costs: number;
    profit: number;
    margin: number;
    lastEntry: string;
    days: { date: string; profit: number }[];
  }> = {};

  for (const site of sites) {
    try {
      const res = await sheets.spreadsheets.values.get({
        spreadsheetId: CONSTRUCTION_SPREADSHEET_ID,
        range: `'${site}'!A:Q`,
        valueRenderOption: 'UNFORMATTED_VALUE',
      });

      const data = (res.data.values || []).slice(2);
      
      let naplativo = 0;
      let costs = 0;
      let entries = 0;
      let lastEntry = '';
      const dayMap: Record<string, number> = {};

      for (const r of data) {
        const rowDate = String(r[0] || '').trim();
        if (!rowDate) continue;

        entries++;
        const rowNaplativo = num(r[5]);
        const rowMat = num(r[6]);
        const rowLabor = num(r[12]);
        const rowProfit = num(r[14]);

        naplativo += rowNaplativo;
        costs += rowMat + rowLabor;
        
        if (!dayMap[rowDate]) dayMap[rowDate] = 0;
        dayMap[rowDate] += rowProfit;
        
        lastEntry = rowDate;
      }

      const profit = naplativo - costs;
      const margin = naplativo > 0 ? (profit / naplativo) * 100 : 0;

      // Get last 7 days of profit data
      const days = Object.entries(dayMap)
        .map(([date, profit]) => ({ date, profit }))
        .sort((a, b) => {
          const parseDate = (d: string) => {
            const m = d.match(/(\d{2})\.(\d{2})\.?(\d{4})?/);
            if (!m) return 0;
            return new Date(Number(m[3] || '2026'), Number(m[2]) - 1, Number(m[1])).getTime();
          };
          return parseDate(b.date) - parseDate(a.date);
        })
        .slice(0, 7);

      projects[site] = {
        name: site,
        entries,
        naplativo,
        costs,
        profit,
        margin,
        lastEntry,
        days,
      };
    } catch {
      // tab might not exist
    }
  }

  return NextResponse.json({ ok: true, projects });
}
