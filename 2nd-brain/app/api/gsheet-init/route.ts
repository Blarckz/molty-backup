import { NextResponse } from 'next/server';
import { sheetsClient } from '@/lib/google';

const SPREADSHEET_ID = '1WUMdhLNVeZXccM3T8IygAhYs9vG-Dnvx869RpeIggqk';
const CONFIG_TAB = 'CONFIG';

export async function POST() {
  const sheets = await sheetsClient();

  const meta = await sheets.spreadsheets.get({
    spreadsheetId: SPREADSHEET_ID,
    fields: 'sheets(properties(title,sheetId))',
  });

  const existing = (meta.data.sheets || []).find((s) => s.properties?.title === CONFIG_TAB);

  if (!existing?.properties?.sheetId) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: SPREADSHEET_ID,
      requestBody: {
        requests: [
          {
            addSheet: {
              properties: {
                title: CONFIG_TAB,
              },
            },
          },
        ],
      },
    });
  }

  // Set header row (row 1)
  await sheets.spreadsheets.values.update({
    spreadsheetId: SPREADSHEET_ID,
    range: `'${CONFIG_TAB}'!A1:H1`,
    valueInputOption: 'RAW',
    requestBody: {
      values: [[
        'site',
        'category',
        'item',
        'unit',
        'sell_price_per_unit',
        'material_cost_per_unit',
        'default_people',
        'default_hourly_rate',
      ]],
    },
  });

  // Seed minimal defaults if sheet is empty (check A2)
  const check = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: `'${CONFIG_TAB}'!A2:A2`,
    valueRenderOption: 'UNFORMATTED_VALUE',
  });

  const a2 = check.data.values?.[0]?.[0];
  if (!a2) {
    await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: `'${CONFIG_TAB}'!A2:H`,
      valueInputOption: 'RAW',
      insertDataOption: 'INSERT_ROWS',
      requestBody: {
        values: [
          ['DUNJKOVEC', 'BETON', 'beton zid', 'm3', 200, 120, 2, 30],
          ['DUNJKOVEC', 'OPLATA', 'oplata zid', 'm2', 28, 15, 2, 30],
          ['DUNJKOVEC', 'ZIDANJE', 'zidanje blok', 'm2', 25, 10, 2, 30],
          ['VRATIŠINEC', 'BETON', 'beton zid', 'm3', 200, 120, 2, 30],
          ['VRATIŠINEC', 'OPLATA', 'oplata zid', 'm2', 28, 15, 2, 30],
          ['VRATIŠINEC', 'ZIDANJE', 'zidanje blok', 'm2', 25, 10, 2, 30],
        ],
      },
    });
  }

  return NextResponse.json({ ok: true, createdTab: !existing, seeded: !a2 });
}
