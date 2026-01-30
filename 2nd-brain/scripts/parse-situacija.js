/* eslint-disable @typescript-eslint/no-require-imports */
/* Parse a Croatian construction "privremena situacija" workbook into a normalized BoQ JSON.
   Usage: node scripts/parse-situacija.js <input.xlsx> <out.json>
*/

const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

const input = process.argv[2];
const out = process.argv[3] || path.join(process.cwd(), 'content', 'boq.json');

if (!input) {
  console.error('Usage: node scripts/parse-situacija.js <input.xlsx> <out.json>');
  process.exit(1);
}

const wb = XLSX.readFile(input, { cellDates: true });

const disciplineSheets = wb.SheetNames.filter((n) =>
  ['GRAĐEVINSKI I OBRTNIČKI', 'VODOVOD I ODVODNJA', 'ELEKTROTEHNIČKI RADOVI', 'STROJARSKI RADOVI'].includes(n)
);

function toRows(sheetName) {
  const ws = wb.Sheets[sheetName];
  return XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '' });
}

function num(x) {
  if (x === '' || x === null || x === undefined) return null;
  if (typeof x === 'number') return x;
  const s = String(x).replace(/\s/g, '').replace(',', '.');
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

const result = {
  source: path.basename(input),
  parsedAt: new Date().toISOString(),
  disciplines: [],
};

for (const sheet of disciplineSheets) {
  const rows = toRows(sheet);
  // header at row 0 by our earlier inspection; still search defensively
  const headerIdx = rows.findIndex(
    (r) => String(r[0]).toLowerCase().includes('r.b') && String(r[1]).toLowerCase().includes('tekst')
  );
  if (headerIdx < 0) continue;

  let section = null;
  const items = [];

  for (let i = headerIdx + 2; i < rows.length; i++) {
    const r = rows[i];
    if (!r) continue;

    const rb = String(r[0] ?? '').trim();
    const desc = String(r[1] ?? '').trim();
    const unit = String(r[2] ?? '').trim();

    // section heading like 1.00 / 2.0 / A.1. etc with no unit/qty
    const qtyContract = num(r[3]);
    const unitPrice = num(r[4]);
    const totalContract = num(r[5]);

    const prevQty = num(r[6]);
    const thisQty = num(r[7]);
    const totalQty = num(r[8]);

    if (rb && desc && !unit && qtyContract === null && unitPrice === null && totalContract === null) {
      section = { code: rb, title: desc };
      continue;
    }

    // real line item: must have unit + contract qty + unit price (or total)
    const unitOk = unit && unit.length <= 12 && !/UKUPNO|€|EUR/i.test(unit);
    if (rb && desc && unitOk && qtyContract !== null && (unitPrice !== null || totalContract !== null)) {
      const id = `${sheet}::${rb}`;
      items.push({
        id,
        discipline: sheet,
        section: section ? section.title : null,
        code: rb,
        description: desc,
        unit,
        contractQty: qtyContract,
        unitPrice,
        contractTotal: totalContract,
        progress: {
          prevQty,
          thisQty,
          totalQty,
        },
      });
    }
  }

  result.disciplines.push({
    name: sheet,
    items,
  });
}

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(result, null, 2), 'utf8');
console.log('Wrote', out, 'disciplines', result.disciplines.length, 'items', result.disciplines.reduce((a,d)=>a+d.items.length,0));
