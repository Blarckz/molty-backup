import { NextResponse } from 'next/server';
import { sheetsClient } from '@/lib/google';

const DEFAULT_SPREADSHEET_ID = '1WUMdhLNVeZXccM3T8IygAhYs9vG-Dnvx869RpeIggqk';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const spreadsheetId = url.searchParams.get('spreadsheetId') || DEFAULT_SPREADSHEET_ID;

  const sheets = await sheetsClient();

  // list tabs
  const meta = await sheets.spreadsheets.get({
    spreadsheetId,
    fields: 'sheets(properties(title,sheetId,index))',
  });

  const tabs = (meta.data.sheets || []).map((s) => s.properties?.title).filter(Boolean) as string[];

  const schema: Record<string, string[]> = {};

  for (const t of tabs) {
    // Row 2 headers (A2:ZZ2). Google will trim trailing empties.
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: `'${t}'!2:2`,
      valueRenderOption: 'UNFORMATTED_VALUE',
    });
    const row = (res.data.values?.[0] || []) as Array<string | number | boolean>;
    schema[t] = row.map((v) => String(v));
  }

  return NextResponse.json({ spreadsheetId, tabs, headerRow: 2, schema });
}
