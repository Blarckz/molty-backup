/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from 'next/server';
import { sheetsClient } from '@/lib/google';
import { CONSTRUCTION_SPREADSHEET_ID, type ConstructionConfigRow } from '@/lib/constructionSheet';

function num(v: unknown) {
  const n = Number(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}

type DailyLine = {
  category: string;
  item: string;
  qty: number;
  hoursMode?: 'peopleHours' | 'totalHours';
  people?: number;
  hours?: number;
  totalHours?: number;
  note?: string;
};

type DailyBody =
  | {
      site: string; // tab name e.g. DUNJKOVEC
      date: string; // dd.MM.yyyy.
      category: string;
      item: string;
      qty: number;
      people: number;
      hours: number;
      note?: string;
    }
  | {
      site: string;
      date: string;
      dayNote?: string;
      lines: DailyLine[];
    };

async function loadConfigFor(sheets: any, site: string, category: string, item: string): Promise<ConstructionConfigRow | null> {
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: CONSTRUCTION_SPREADSHEET_ID,
    range: `'CONFIG'!A2:H`,
    valueRenderOption: 'UNFORMATTED_VALUE',
  });

  const rows = (res.data.values || []) as any[];
  for (const r of rows) {
    const s = String(r[0] ?? '').trim();
    const c = String(r[1] ?? '').trim();
    const it = String(r[2] ?? '').trim();
    if (s === site && c === category && it === item) {
      return {
        site: s,
        category: c,
        item: it,
        unit: String(r[3] ?? '').trim(),
        sell_price_per_unit: num(r[4]),
        material_cost_per_unit: num(r[5]),
        default_people: num(r[6]),
        default_hourly_rate: num(r[7]),
      };
    }
  }

  return null;
}

export async function POST(req: Request) {
  const body = (await req.json()) as DailyBody;
  const site = String((body as any).site ?? '').trim();
  const date = String((body as any).date ?? '').trim();

  if (!site || !date) {
    return NextResponse.json({ ok: false, error: 'Missing site/date' }, { status: 400 });
  }

  const lines: DailyLine[] = Array.isArray((body as any).lines)
    ? ((body as any).lines as DailyLine[])
    : [
        {
          category: String((body as any).category ?? '').trim(),
          item: String((body as any).item ?? '').trim(),
          qty: (body as any).qty,
          people: (body as any).people,
          hours: (body as any).hours,
          note: (body as any).note,
        },
      ];

  const dayNote = String((body as any).dayNote ?? '').trim();

  if (!lines.length) {
    return NextResponse.json({ ok: false, error: 'No lines provided' }, { status: 400 });
  }

  const sheets = await sheetsClient();

  const appendRows: any[] = [];
  const computedRows: any[] = [];

  for (const ln of lines) {
    const category = String(ln.category ?? '').trim();
    const item = String(ln.item ?? '').trim();
    if (!category || !item) continue;

    const qty = num(ln.qty);

    const hoursMode = ln.hoursMode === 'totalHours' ? 'totalHours' : 'peopleHours';
    const people = hoursMode === 'peopleHours' ? num(ln.people) : 0;
    const hours = hoursMode === 'peopleHours' ? num(ln.hours) : 0;
    const totalHours = hoursMode === 'totalHours' ? num(ln.totalHours) : 0;

    const noteLine = String(ln.note ?? '').trim();
    const note = [dayNote, noteLine].filter(Boolean).join(' | ');

    const cfg = await loadConfigFor(sheets, site, category, item);
    const sell = cfg?.sell_price_per_unit ?? 0;
    const matPer = cfg?.material_cost_per_unit ?? 0;
    const hourly = cfg?.default_hourly_rate ?? 0;

    const naplativo = qty * sell;
    const trosakMat = qty * matPer;
    const naplativoMinusMat = naplativo - trosakMat;
    const ukupnoSati = hoursMode === 'totalHours' ? totalHours : people * hours;
    const trosakSati = ukupnoSati * hourly;
    const brutoProfit = naplativoMinusMat - trosakSati;

    const itemLabel = `${category} • ${item}`;
    appendRows.push([
      date, // A
      itemLabel, // B
      qty || '',
      sell || '',
      matPer || '',
      naplativo || '',
      trosakMat || '',
      naplativoMinusMat || '',
      hoursMode === 'totalHours' ? '' : (people || ''),
      hoursMode === 'totalHours' ? '' : (hours || ''),
      ukupnoSati || '',
      hourly || '',
      trosakSati || '',
      '',
      brutoProfit || '',
      '',
      note || '',
    ]);

    computedRows.push({ item, naplativo, trosakMat, brutoProfit, ukupnoSati });
  }

  if (!appendRows.length) {
    return NextResponse.json({ ok: false, error: 'No valid lines (missing category/item)' }, { status: 400 });
  }

  await sheets.spreadsheets.values.append({
    spreadsheetId: CONSTRUCTION_SPREADSHEET_ID,
    range: `'${site}'!A3:Q`,
    valueInputOption: 'RAW',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: appendRows },
  });

  return NextResponse.json({ ok: true, appended: appendRows.length, computedRows });
}
