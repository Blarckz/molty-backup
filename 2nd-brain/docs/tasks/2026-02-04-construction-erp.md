# Construction ERP System - Deep Research & Planning

**Status:** IN PROGRESS  
**Started:** 2026-02-04 12:48 UTC  
**Goal:** Design comprehensive system for tracking construction costs, margins, and profitability per item

---

## 1. REQUIREMENTS ANALYSIS

### Core Data Per Stavka (Item)
```
┌─────────────────────────────────────────────────────────────────┐
│ STAVKA (Item)                                                    │
├─────────────────────────────────────────────────────────────────┤
│ Identifikacija:                                                  │
│   - R.B. (redni broj)                                           │
│   - Kategorija (GRAĐEVINSKI, VODOVOD, ELEKTRO, STROJARSKI)      │
│   - Opis                                                         │
│   - J.M. (jedinica mjere)                                       │
│   - Količina ugovorena                                          │
│                                                                  │
│ Ugovoreno (što investitor plaća):                               │
│   - Jedinična cijena (ugovorena)                                │
│   - Ukupno ugovoreno = količina × jed.cijena                    │
│                                                                  │
│ Troškovi (moji stvarni troškovi):                               │
│   - Materijal (ukupno)                                          │
│   - Kooperant (podizvođač)                                      │
│   - Vlastiti rad (ako radim sam)                                │
│   - Ostali troškovi (transport, dizalice, najam...)             │
│   - UKUPNI TROŠAK                                               │
│                                                                  │
│ Kalkulacija:                                                     │
│   - Zarada = Ugovoreno - Ukupni trošak                          │
│   - Marža % = Zarada / Ugovoreno × 100                          │
│                                                                  │
│ Izvršenje:                                                       │
│   - Količina izvršena (po situaciji)                            │
│   - % završenosti                                                │
│   - Fakturirano do sad                                          │
│   - Plaćeno do sad                                              │
└─────────────────────────────────────────────────────────────────┘
```

### User Stories
1. **Kao tehnički direktor**, želim vidjeti koje stavke imaju najbolju/najgoru maržu
2. **Kao tehnički direktor**, želim znati koliko zarađujem na svakom kooperantu
3. **Kao tehnički direktor**, želim predvidjeti cashflow - kad će koja situacija biti plaćena
4. **Kao tehnički direktor**, želim brzo unijeti troškove kad dobijem račun od kooperanta
5. **Kao tehnički direktor**, želim vidjeti ukupnu zaradu po projektu u realnom vremenu

---

## 2. DATA MODEL

### Hijerarhija
```
Projekt (OŠ Dunjkovec)
  └── Kategorija (GRAĐEVINSKI, VODOVOD, ELEKTRO, STROJARSKI)
        └── Stavka (1.01, 1.02, ...)
              ├── Ugovoreno
              ├── Troškovi[]
              │     ├── Materijal
              │     ├── Kooperant
              │     └── Vlastiti rad
              └── Izvršenja[] (po situaciji)
```

### JSON Schema
```json
{
  "projekt": {
    "id": "dunjkovec-dvorana",
    "naziv": "OŠ Dunjkovec - Školska sportska dvorana",
    "investitor": "Općina Nedelišće",
    "ugovoreno_ukupno": 1588678.15,
    "rok": "2026-06-01"
  },
  "kategorije": [
    {
      "id": "gradevinski",
      "naziv": "GRAĐEVINSKI I OBRTNIČKI",
      "stavke": [
        {
          "id": "g-1.01",
          "rb": "1.01",
          "opis": "Iskolčenje osi...",
          "jm": "kompl.",
          "kolicina": 1,
          "ugovoreno": {
            "jed_cijena": 1860,
            "ukupno": 1860
          },
          "troskovi": {
            "materijal": 200,
            "kooperant": 1200,
            "rad": 0,
            "ostalo": 50,
            "ukupno": 1450,
            "napomena": "Geodet Horvat"
          },
          "kalkulacija": {
            "zarada": 410,
            "marza_pct": 22.04
          },
          "izvrsenja": [
            {"situacija": 1, "kolicina": 0.3, "iznos": 558},
            {"situacija": 2, "kolicina": 0, "iznos": 0},
            {"situacija": 3, "kolicina": 0, "iznos": 0},
            {"situacija": 4, "kolicina": 0, "iznos": 0}
          ],
          "status": "u_tijeku" // nije_poceto | u_tijeku | zavrseno
        }
      ]
    }
  ],
  "kooperanti": [
    {
      "id": "horvat-geo",
      "naziv": "Geodetski ured Horvat",
      "oib": "12345678901",
      "kontakt": "091-xxx-xxxx",
      "stavke": ["g-1.01", "g-2.01"],
      "ugovoreno": 15000,
      "placeno": 5000
    }
  ],
  "situacije": [
    {
      "broj": 4,
      "datum": "2025-12-31",
      "iznos_neto": 142281,
      "pdv": 35570.25,
      "iznos_bruto": 177851.25,
      "status": "poslano", // draft | poslano | odobreno | placeno
      "datum_placanja": null
    }
  ]
}
```

---

## 3. UI/UX DESIGN

### Dashboard - Glavni pregled
```
┌─────────────────────────────────────────────────────────────────┐
│ 🏗️ OŠ DUNJKOVEC - DVORANA                     [Situacija 4]    │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  UGOVORENO          TROŠKOVI           ZARADA           MARŽA   │
│  €1,588,678         €1,200,000         €388,678          24.5%  │
│  ████████████       ██████████░░       ██████░░░░               │
│                                                                  │
│  IZVRŠENO           FAKTURIRANO        NAPLAĆENO                │
│  €478,604 (30%)     €356,000           €280,000                 │
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│ KATEGORIJE                          UGOVORENO    MARŽA   STATUS │
│ ├─ GRAĐEVINSKI I OBRTNIČKI          €1,149,649   23%     ███░░  │
│ ├─ VODOVOD I ODVODNJA               €142,281     28%     ██░░░  │
│ ├─ ELEKTROTEHNIČKI                  €116,019     31%     █░░░░  │
│ └─ STROJARSKI                       €180,730     19%     ░░░░░  │
├─────────────────────────────────────────────────────────────────┤
│ 🔴 RIZICI                                                        │
│ • STROJARSKI - niska marža (19%), pregovaraj s kooperantom      │
│ • Situacija 3 - još nije plaćena (45 dana)                      │
│ • Rok 01.06.2026 - ostalo 118 dana, izvršeno 30%                │
└─────────────────────────────────────────────────────────────────┘
```

### Stavke - Lista s troškovima
```
┌─────────────────────────────────────────────────────────────────┐
│ GRAĐEVINSKI I OBRTNIČKI                        [Dodaj trošak]   │
├─────────────────────────────────────────────────────────────────┤
│ R.B.  │ Opis              │ Ugovoreno │ Trošak  │ Marža │ Status│
│───────┼───────────────────┼───────────┼─────────┼───────┼───────│
│ 1.01  │ Iskolčenje osi... │   €1,860  │  €1,450 │  22%  │ ██░░░ │
│ 1.02  │ Fasadna skela...  │   €7,812  │  €5,500 │  30%  │ █████ │
│ 1.03  │ Rušenje pomoćne...│     €930  │    €720 │  23%  │ █████ │
│ ...                                                              │
├─────────────────────────────────────────────────────────────────┤
│ Filteri: [Sve] [Bez troškova] [Niska marža <20%] [Kooperant X]  │
└─────────────────────────────────────────────────────────────────┘
```

### Unos troškova - Quick entry
```
┌─────────────────────────────────────────────────────────────────┐
│ 💰 UNOS TROŠKA                                                   │
├─────────────────────────────────────────────────────────────────┤
│ Stavka: [1.01 - Iskolčenje osi...        ▼]                     │
│                                                                  │
│ Vrsta:  ○ Materijal  ● Kooperant  ○ Rad  ○ Ostalo               │
│                                                                  │
│ Kooperant: [Geodetski ured Horvat        ▼]                     │
│ Iznos:     [1,200.00] €                                         │
│ Račun br.: [R-2026-0045]                                        │
│ Napomena:  [Iskolčenje + elaborat]                              │
│                                                                  │
│                              [Odustani]  [💾 Spremi]            │
└─────────────────────────────────────────────────────────────────┘
```

### Kooperanti - Pregled
```
┌─────────────────────────────────────────────────────────────────┐
│ 👷 KOOPERANTI                                                    │
├─────────────────────────────────────────────────────────────────┤
│ Naziv                    │ Stavke │ Ugovoreno │ Plaćeno │ Dug   │
│──────────────────────────┼────────┼───────────┼─────────┼───────│
│ Elektro Horvat d.o.o.    │   23   │  €85,000  │ €45,000 │€40,000│
│ Vodoinstalacije Novak    │   18   │  €62,000  │ €62,000 │   €0  │
│ Geodetski ured Horvat    │    3   │  €15,000  │  €5,000 │€10,000│
│ ...                                                              │
└─────────────────────────────────────────────────────────────────┘
```

---

## 4. SEGREGACIJA PODATAKA

### Po vrsti troška
```
MATERIJAL    → Računi dobavljača, fakture, otpremnice
KOOPERANT    → Ugovori, situacije kooperanata, računi
RAD          → Satnice, dnevnice (ako radiš sam/zaposlenici)
OSTALO       → Najam opreme, transport, dizalice, sitni troškovi
```

### Po statusu stavke
```
NIJE_POČETO  → Ugovoreno ali nema izvršenja
U_TIJEKU     → Djelomično izvršeno (0% < x < 100%)
ZAVRŠENO     → Potpuno izvršeno (100%)
PROBLEMATIČNO → Stavka s niskom maržom ili kašnjenjem
```

### Po marži
```
ODLIČNA      → Marža > 30%
DOBRA        → Marža 20-30%
PRIHVATLJIVA → Marža 10-20%
LOŠA         → Marža < 10%
GUBITAK      → Marža < 0% (trošak > ugovoreno)
```

---

## 5. ANALITIKA I IZVJEŠTAJI

### Automatski izvještaji
1. **Dnevni**: Promjene troškova, nova izvršenja
2. **Tjedni**: Cashflow prognoza, statusni pregled
3. **Mjesečni**: P&L po projektu, usporedba s planom

### KPIs
- Ukupna marža projekta (%)
- Prosječna marža po kategoriji
- Cash conversion cycle (dani od izvršenja do naplate)
- Burn rate (troškovi/mjesec)
- Runway (koliko još možemo potrošiti unutar budžeta)

### Upozorenja (Alerts)
- Stavka s maržom < 10%
- Situacija neplaćena > 60 dana
- Trošak prelazi ugovoreno
- Rok projekta u riziku

---

## 6. INTEGRACIJE

### Postojeći sustavi
- **Google Sheets**: Export/import za dijeljenje s računovodstvom
- **Excel**: Export situacija u format investitora
- **PDF**: Generiranje izvještaja za sastanke

### Buduće integracije (opciono)
- Bankovni izvodi → automatsko uparivanje uplata
- OCR računa → automatski unos troškova
- Kalendar → rokovi i podsjetnici

---

## 7. IMPLEMENTACIJSKI PLAN

### Faza 1: Osnovna struktura (ODMAH)
- [x] Parser troškovnika → JSON
- [x] Editor za verifikaciju stavki
- [ ] Proširiti data model s troškovima
- [ ] UI za unos troškova

### Faza 2: Dashboard (OVAJ TJEDAN)
- [ ] Glavni pregled projekta
- [ ] Lista stavki s maržama
- [ ] Filteri i sortiranje

### Faza 3: Kooperanti i izvještaji (SLJEDEĆI TJEDAN)
- [ ] CRUD kooperanata
- [ ] Povezivanje troškova s kooperantima
- [ ] Osnovni izvještaji

### Faza 4: Analitika (KASNIJE)
- [ ] Grafovi i trendovi
- [ ] Prediktivna analitika
- [ ] Automatska upozorenja

---

## 8. POHRANA PODATAKA

### Lokalno (za sad)
```
/home/petar/clawd/data/
├── dunjkovec-editor.json      # Stavke (trenutno)
├── dunjkovec-troskovi.json    # Troškovi po stavci (novo)
├── dunjkovec-kooperanti.json  # Lista kooperanata (novo)
└── dunjkovec-situacije.json   # Situacije (novo)
```

### Buduće opcije
- SQLite za kompleksnije upite
- Supabase/Firebase za sync više uređaja
- Google Sheets kao backup/dijeljenje

---

## 9. SLJEDEĆI KORACI

1. **Petar verificira stavke** u editoru
2. **Ja dodajem polja za troškove** u editor
3. **Petar unosi troškove** za nekoliko stavki (test)
4. **Gradimo dashboard** s prikazom marži
5. **Iteriramo** na temelju feedbacka

---

## PITANJA ZA PETRA

1. Želiš li unositi troškove na razini stavke ili agregirano po kooperantu?
2. Imaš li već popis kooperanata s ugovorenim iznosima?
3. Kako dobivaš informacije o troškovima - računi, mailovi, WhatsApp?
4. Koliko detaljan prikaz marži trebaš - po stavci ili je dovoljno po kategoriji?
5. Trebamo li pratiti i PDV posebno ili samo neto iznose?

---

*Last updated: 2026-02-04 12:48 UTC*
