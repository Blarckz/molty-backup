import { NextResponse } from 'next/server';
import { sheetsClient } from '@/lib/google';
import { CONSTRUCTION_CONFIG_TAB, CONSTRUCTION_SPREADSHEET_ID, type ConstructionConfigRow } from '@/lib/constructionSheet';

function toNum(v: unknown) {
  const n = Number(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}

export async function GET() {
  const sheets = await sheetsClient();

  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: CONSTRUCTION_SPREADSHEET_ID,
    range: `'${CONSTRUCTION_CONFIG_TAB}'!A2:H`,
    valueRenderOption: 'UNFORMATTED_VALUE',
  });

  const rows = (res.data.values || []).map((r) => {
    const row: ConstructionConfigRow = {
      site: String(r[0] ?? '').trim(),
      category: String(r[1] ?? '').trim(),
      item: String(r[2] ?? '').trim(),
      unit: String(r[3] ?? '').trim(),
      sell_price_per_unit: toNum(r[4]),
      material_cost_per_unit: toNum(r[5]),
      default_people: toNum(r[6]),
      default_hourly_rate: toNum(r[7]),
    };
    return row;
  }).filter((r) => r.site && r.category && r.item);

  return NextResponse.json({ rows });
}

export async function POST(req: Request) {
  // Simple append (no upsert yet): add config row to the bottom.
  const body = (await req.json()) as Partial<ConstructionConfigRow>;

  const row: ConstructionConfigRow = {
    site: String(body.site ?? '').trim(),
    category: String(body.category ?? '').trim(),
    item: String(body.item ?? '').trim(),
    unit: String(body.unit ?? '').trim(),
    sell_price_per_unit: Number(body.sell_price_per_unit ?? 0),
    material_cost_per_unit: Number(body.material_cost_per_unit ?? 0),
    default_people: Number(body.default_people ?? 0),
    default_hourly_rate: Number(body.default_hourly_rate ?? 0),
  };

  if (!row.site || !row.category || !row.item) {
    return NextResponse.json({ ok: false, error: 'Missing required fields (site/category/item).' }, { status: 400 });
  }

  const sheets = await sheetsClient();

  await sheets.spreadsheets.values.append({
    spreadsheetId: CONSTRUCTION_SPREADSHEET_ID,
    range: `'${CONSTRUCTION_CONFIG_TAB}'!A2:H`,
    valueInputOption: 'RAW',
    insertDataOption: 'INSERT_ROWS',
    requestBody: {
      values: [[
        row.site,
        row.category,
        row.item,
        row.unit,
        row.sell_price_per_unit,
        row.material_cost_per_unit,
        row.default_people,
        row.default_hourly_rate,
      ]],
    },
  });

  return NextResponse.json({ ok: true });
}
