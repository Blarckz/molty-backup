import { NextResponse } from 'next/server';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';

const DATA_FILE = join(process.cwd(), '..', 'data', 'dunjkovec-editor.json');

// Default structure with R.B. numbers from parsing
const defaultData = {
  projekt: "OŠ Dunjkovec - Školska sportska dvorana",
  kategorije: [
    {
      naziv: "1. RUŠENJE I PRIPREMNI RADOVI",
      stavke: Array.from({length: 12}, (_, i) => ({
        rb: `1.${String(i+1).padStart(2, '0')}`,
        opis: "",
        jm: "",
        kolicina: null,
        jed_cijena: null,
        ugovoreno: null
      }))
    },
    {
      naziv: "2. ZEMLJANI RADOVI",
      stavke: Array.from({length: 8}, (_, i) => ({
        rb: `2.${String(i+1).padStart(2, '0')}`,
        opis: "",
        jm: "",
        kolicina: null,
        jed_cijena: null,
        ugovoreno: null
      }))
    },
    {
      naziv: "3. BETONSKI I AB RADOVI",
      stavke: Array.from({length: 20}, (_, i) => ({
        rb: `3.${String(i+1).padStart(2, '0')}`,
        opis: "",
        jm: "",
        kolicina: null,
        jed_cijena: null,
        ugovoreno: null
      }))
    },
    {
      naziv: "4. IZOLATERSKI RADOVI",
      stavke: Array.from({length: 15}, (_, i) => ({
        rb: `4.${String(i+1).padStart(2, '0')}`,
        opis: "",
        jm: "",
        kolicina: null,
        jed_cijena: null,
        ugovoreno: null
      }))
    },
    {
      naziv: "5. ZIDARSKI RADOVI",
      stavke: Array.from({length: 5}, (_, i) => ({
        rb: `5.${String(i+1).padStart(2, '0')}`,
        opis: "",
        jm: "",
        kolicina: null,
        jed_cijena: null,
        ugovoreno: null
      }))
    },
    {
      naziv: "6. ČELIČNA KONSTRUKCIJA",
      stavke: Array.from({length: 3}, (_, i) => ({
        rb: `6.${String(i+1).padStart(2, '0')}`,
        opis: "",
        jm: "",
        kolicina: null,
        jed_cijena: null,
        ugovoreno: null
      }))
    },
    {
      naziv: "7. KROVOPOKRIVAČKI RADOVI",
      stavke: Array.from({length: 5}, (_, i) => ({
        rb: `7.${String(i+1).padStart(2, '0')}`,
        opis: "",
        jm: "",
        kolicina: null,
        jed_cijena: null,
        ugovoreno: null
      }))
    },
    {
      naziv: "8. ASFALTERSKI RADOVI",
      stavke: Array.from({length: 3}, (_, i) => ({
        rb: `8.${String(i+1).padStart(2, '0')}`,
        opis: "",
        jm: "",
        kolicina: null,
        jed_cijena: null,
        ugovoreno: null
      }))
    },
    {
      naziv: "9. OSTALI GRAĐEVINSKI RADOVI",
      stavke: Array.from({length: 3}, (_, i) => ({
        rb: `9.${String(i+1).padStart(2, '0')}`,
        opis: "",
        jm: "",
        kolicina: null,
        jed_cijena: null,
        ugovoreno: null
      }))
    },
    {
      naziv: "ZANATSKI - AL BRAVARIJA",
      stavke: Array.from({length: 40}, (_, i) => ({
        rb: `1.${String(i+1).padStart(2, '0')}`,
        opis: "",
        jm: "",
        kolicina: null,
        jed_cijena: null,
        ugovoreno: null
      }))
    },
    {
      naziv: "VODOVOD I ODVODNJA",
      stavke: Array.from({length: 30}, (_, i) => ({
        rb: `V.${String(i+1).padStart(2, '0')}`,
        opis: "",
        jm: "",
        kolicina: null,
        jed_cijena: null,
        ugovoreno: null
      }))
    },
    {
      naziv: "ELEKTROTEHNIČKI RADOVI",
      stavke: Array.from({length: 50}, (_, i) => ({
        rb: `E.${String(i+1).padStart(2, '0')}`,
        opis: "",
        jm: "",
        kolicina: null,
        jed_cijena: null,
        ugovoreno: null
      }))
    },
    {
      naziv: "STROJARSKI RADOVI",
      stavke: Array.from({length: 50}, (_, i) => ({
        rb: `S.${String(i+1).padStart(2, '0')}`,
        opis: "",
        jm: "",
        kolicina: null,
        jed_cijena: null,
        ugovoreno: null
      }))
    }
  ]
};

export async function GET() {
  try {
    if (existsSync(DATA_FILE)) {
      const data = JSON.parse(readFileSync(DATA_FILE, 'utf-8'));
      return NextResponse.json(data);
    }
    return NextResponse.json(defaultData);
  } catch (error) {
    return NextResponse.json(defaultData);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Validate
    if (!body.kategorije || !Array.isArray(body.kategorije)) {
      return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
    }
    
    // Save
    writeFileSync(DATA_FILE, JSON.stringify(body, null, 2), 'utf-8');
    
    return NextResponse.json({ ok: true, saved: new Date().toISOString() });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to save' }, { status: 500 });
  }
}
