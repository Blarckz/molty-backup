'use client';

import { useState, useEffect } from 'react';
import { Save, Plus, Trash2, ChevronDown, ChevronRight, Check } from 'lucide-react';

interface Stavka {
  rb: string;
  opis: string;
  jm: string;
  kolicina: number | null;
  jed_cijena: number | null;
  ugovoreno: number | null;
  // Cost tracking
  trosak_materijal: number | null;
  trosak_kooperant: number | null;
  trosak_rad: number | null;
  trosak_ostalo: number | null;
  trosak_ukupno: number | null;
  trosak_napomena: string;
  kooperant_naziv: string;
  // Calculated
  zarada: number | null;
  marza_pct: number | null;
  saved?: boolean;
}

interface Kategorija {
  naziv: string;
  stavke: Stavka[];
  expanded: boolean;
}

// Initial structure based on REKAPITULACIJA
const initialKategorije: Kategorija[] = [
  {
    naziv: "GRAĐEVINSKI RADOVI",
    expanded: true,
    stavke: [
      { rb: "1.01", opis: "", jm: "", kolicina: null, jed_cijena: null, ugovoreno: null, trosak_materijal: null, trosak_kooperant: null, trosak_rad: null, trosak_ostalo: null, trosak_ukupno: null, trosak_napomena: "", kooperant_naziv: "", zarada: null, marza_pct: null },
      { rb: "1.02", opis: "", jm: "", kolicina: null, jed_cijena: null, ugovoreno: null, trosak_materijal: null, trosak_kooperant: null, trosak_rad: null, trosak_ostalo: null, trosak_ukupno: null, trosak_napomena: "", kooperant_naziv: "", zarada: null, marza_pct: null },
      { rb: "1.03", opis: "", jm: "", kolicina: null, jed_cijena: null, ugovoreno: null, trosak_materijal: null, trosak_kooperant: null, trosak_rad: null, trosak_ostalo: null, trosak_ukupno: null, trosak_napomena: "", kooperant_naziv: "", zarada: null, marza_pct: null },
    ]
  },
  {
    naziv: "VODOVOD I ODVODNJA", 
    expanded: false,
    stavke: []
  },
  {
    naziv: "ELEKTROTEHNIČKI RADOVI",
    expanded: false,
    stavke: []
  },
  {
    naziv: "STROJARSKI RADOVI",
    expanded: false,
    stavke: []
  }
];

export default function TroskovnikEditor() {
  const [kategorije, setKategorije] = useState<Kategorija[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    // Load existing data or use initial structure
    fetch('/api/construction/editor')
      .then(r => r.json())
      .then(data => {
        if (data.kategorije && data.kategorije.length > 0) {
          setKategorije(data.kategorije.map((k: any) => ({ ...k, expanded: false })));
        } else {
          setKategorije(initialKategorije);
        }
        setLoading(false);
      })
      .catch(() => {
        setKategorije(initialKategorije);
        setLoading(false);
      });
  }, []);

  const toggleKategorija = (idx: number) => {
    setKategorije(prev => prev.map((k, i) => 
      i === idx ? { ...k, expanded: !k.expanded } : k
    ));
  };

  const updateStavka = (katIdx: number, stavkaIdx: number, field: keyof Stavka, value: string | number | null) => {
    setKategorije(prev => prev.map((k, ki) => {
      if (ki !== katIdx) return k;
      return {
        ...k,
        stavke: k.stavke.map((s, si) => {
          if (si !== stavkaIdx) return s;
          return { ...s, [field]: value, saved: false };
        })
      };
    }));
  };

  const emptyStavka = (): Stavka => ({
    rb: "", opis: "", jm: "", kolicina: null, jed_cijena: null, ugovoreno: null,
    trosak_materijal: null, trosak_kooperant: null, trosak_rad: null, trosak_ostalo: null,
    trosak_ukupno: null, trosak_napomena: "", kooperant_naziv: "",
    zarada: null, marza_pct: null
  });

  const addStavka = (katIdx: number) => {
    setKategorije(prev => prev.map((k, ki) => {
      if (ki !== katIdx) return k;
      return { ...k, stavke: [...k.stavke, emptyStavka()] };
    }));
  };

  const insertStavka = (katIdx: number, beforeIdx: number) => {
    setKategorije(prev => prev.map((k, ki) => {
      if (ki !== katIdx) return k;
      const newStavke = [...k.stavke];
      newStavke.splice(beforeIdx, 0, emptyStavka());
      return { ...k, stavke: newStavke };
    }));
  };

  const addSubStavka = (katIdx: number, parentIdx: number) => {
    setKategorije(prev => prev.map((k, ki) => {
      if (ki !== katIdx) return k;
      const parent = k.stavke[parentIdx];
      const baseRb = parent.rb.replace(/[a-z]$/, '');
      const existingSubs = k.stavke.filter(s => s.rb.startsWith(baseRb) && s.rb !== baseRb);
      const nextLetter = String.fromCharCode(97 + existingSubs.length);
      const newRb = baseRb + nextLetter;
      const newStavka: Stavka = { 
        ...emptyStavka(),
        rb: newRb, 
        opis: parent.opis ? `↳ (vidi ${parent.rb})` : ""
      };
      const newStavke = [...k.stavke];
      newStavke.splice(parentIdx + 1, 0, newStavka);
      return { ...k, stavke: newStavke };
    }));
  };

  const removeStavka = (katIdx: number, stavkaIdx: number) => {
    setKategorije(prev => prev.map((k, ki) => {
      if (ki !== katIdx) return k;
      return { ...k, stavke: k.stavke.filter((_, si) => si !== stavkaIdx) };
    }));
  };

  const saveAll = async () => {
    setSaving(true);
    setMessage('');
    try {
      const res = await fetch('/api/construction/editor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kategorije })
      });
      if (res.ok) {
        setMessage('✅ Spremljeno!');
        setKategorije(prev => prev.map(k => ({
          ...k,
          stavke: k.stavke.map(s => ({ ...s, saved: true }))
        })));
      } else {
        setMessage('❌ Greška pri spremanju');
      }
    } catch (e) {
      setMessage('❌ Greška pri spremanju');
    }
    setSaving(false);
  };

  const parseNumber = (val: string): number | null => {
    if (!val) return null;
    const cleaned = val.replace(/[€\s]/g, '').replace(',', '.');
    const num = parseFloat(cleaned);
    return isNaN(num) ? null : num;
  };

  // Smart paste - extract data from raw Excel text
  const smartParse = (text: string): Partial<Stavka> => {
    const result: Partial<Stavka> = { opis: text };
    
    // Common units
    const units = ['m²', 'm2', 'm³', 'm3', 'm1', 'm\'', 'kom', 'kompl', 'kompl.', 'kpl', 'kg', 'pau', 'paušal', 'komplet', 'sat', 'h', 'dan', 'l', 'lit'];
    
    // Try to find unit + quantity + price pattern at end of text
    // Pattern: ... jm | kol | jed.cij | uk.cij
    const lines = text.split('\n');
    const lastLine = lines[lines.length - 1].trim();
    
    // Look for tab-separated or multiple-space-separated values
    const parts = lastLine.split(/\t+|\s{2,}/).map(p => p.trim()).filter(p => p);
    
    if (parts.length >= 3) {
      // Check if first part looks like a unit
      const possibleUnit = parts[0].toLowerCase();
      if (units.some(u => possibleUnit.includes(u.toLowerCase()))) {
        result.jm = parts[0];
        result.kolicina = parseNumber(parts[1]);
        // Last number is usually uk.cijena
        const lastNum = parseNumber(parts[parts.length - 1]);
        if (lastNum && lastNum > 10) {
          result.ugovoreno = lastNum;
          // Second to last might be jed.cijena
          if (parts.length >= 4) {
            result.jed_cijena = parseNumber(parts[parts.length - 2]);
          }
        }
        // Remove the parsed line from description
        result.opis = lines.slice(0, -1).join('\n').trim();
      }
    }
    
    // Also try to find numbers at very end of text
    const numPattern = /(\d+[\.,]?\d*)\s*€?\s*$/;
    const match = text.match(numPattern);
    if (match && !result.ugovoreno) {
      const num = parseNumber(match[1]);
      if (num && num > 10) {
        result.ugovoreno = num;
        result.opis = text.replace(numPattern, '').trim();
      }
    }
    
    return result;
  };

  const handleSmartPaste = (katIdx: number, stavkaIdx: number, pastedText: string) => {
    const parsed = smartParse(pastedText);
    setKategorije(prev => prev.map((k, ki) => {
      if (ki !== katIdx) return k;
      return {
        ...k,
        stavke: k.stavke.map((s, si) => {
          if (si !== stavkaIdx) return s;
          return { 
            ...s, 
            opis: parsed.opis || pastedText,
            jm: parsed.jm || s.jm,
            kolicina: parsed.kolicina ?? s.kolicina,
            jed_cijena: parsed.jed_cijena ?? s.jed_cijena,
            ugovoreno: parsed.ugovoreno ?? s.ugovoreno,
            saved: false 
          };
        })
      };
    }));
  };

  const recalcTrosak = (katIdx: number, stavkaIdx: number) => {
    setKategorije(prev => prev.map((k, ki) => {
      if (ki !== katIdx) return k;
      return {
        ...k,
        stavke: k.stavke.map((s, si) => {
          if (si !== stavkaIdx) return s;
          const ukupno = (s.trosak_materijal || 0) + 
                         (s.trosak_kooperant || 0) + 
                         (s.trosak_rad || 0) + 
                         (s.trosak_ostalo || 0);
          const zarada = s.ugovoreno ? s.ugovoreno - ukupno : null;
          const marza = s.ugovoreno && s.ugovoreno > 0 ? (zarada! / s.ugovoreno) * 100 : null;
          return {
            ...s,
            trosak_ukupno: ukupno > 0 ? ukupno : null,
            zarada,
            marza_pct: marza,
            saved: false
          };
        })
      };
    }));
  };

  if (loading) {
    return <div className="min-h-screen bg-[#0d1117] text-[#e6edf3] p-4">Učitavam...</div>;
  }

  return (
    <div className="min-h-screen bg-[#0d1117] text-[#e6edf3]">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-[#161b22] border-b border-[#30363d] px-4 py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold">Troškovnik Editor</h1>
          <div className="flex items-center gap-3">
            {message && <span className="text-sm">{message}</span>}
            <button
              onClick={saveAll}
              disabled={saving}
              className="flex items-center gap-2 bg-[#238636] hover:bg-[#2ea043] px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
            >
              <Save size={16} />
              {saving ? 'Spremam...' : 'Spremi sve'}
            </button>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="px-4 py-3 bg-[#161b22] border-b border-[#30363d] text-sm text-[#8b949e]">
        <p><strong>Upute:</strong> Copy-paste opis iz svog Excela. Za svaku stavku unesi R.B., opis i iznos. Klikni + za dodati podstavku.</p>
      </div>

      {/* Categories */}
      <div className="p-4 space-y-4">
        {kategorije.map((kat, katIdx) => (
          <div key={katIdx} className="bg-[#161b22] border border-[#30363d] rounded-lg overflow-hidden">
            {/* Category header */}
            <button
              onClick={() => toggleKategorija(katIdx)}
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-[#1c2128]"
            >
              <div className="flex items-center gap-2">
                {kat.expanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                <span className="font-semibold">{kat.naziv}</span>
                <span className="text-sm text-[#8b949e]">({kat.stavke.length} stavki)</span>
              </div>
              <div className="flex items-center gap-4 text-sm font-mono">
                {(() => {
                  const ugovoreno = kat.stavke.reduce((sum, s) => sum + (s.ugovoreno || 0), 0);
                  const trosak = kat.stavke.reduce((sum, s) => sum + (s.trosak_ukupno || 0), 0);
                  const marza = ugovoreno > 0 && trosak > 0 ? ((ugovoreno - trosak) / ugovoreno * 100) : null;
                  return (
                    <>
                      <span className="text-[#3fb950]">€{ugovoreno.toLocaleString()}</span>
                      {trosak > 0 && (
                        <>
                          <span className="text-[#f0883e]">-€{trosak.toLocaleString()}</span>
                          <span className={marza && marza > 20 ? 'text-[#3fb950]' : marza && marza > 10 ? 'text-[#d29922]' : 'text-[#f85149]'}>
                            {marza?.toFixed(0)}%
                          </span>
                        </>
                      )}
                    </>
                  );
                })()}
              </div>
            </button>

            {/* Items */}
            {kat.expanded && (
              <div className="border-t border-[#30363d] divide-y divide-[#21262d]">
                {kat.stavke.map((stavka, stavkaIdx) => (
                  <div key={stavkaIdx}>
                    {/* Insert button BEFORE this item */}
                    <div className="flex justify-center py-1 opacity-30 hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => insertStavka(katIdx, stavkaIdx)}
                        className="flex items-center gap-1 text-xs text-[#8b949e] hover:text-[#3fb950] px-2 py-0.5 hover:bg-[#1c2128] rounded"
                      >
                        <Plus size={12} /> ubaci
                      </button>
                    </div>
                    
                    <div className="p-3 space-y-2 hover:bg-[#1c2128]/50">
                      {/* Row 1: R.B. + quick fields */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <input
                          type="text"
                          value={stavka.rb}
                          onChange={e => updateStavka(katIdx, stavkaIdx, 'rb', e.target.value)}
                          placeholder="R.B."
                          className="w-20 px-2 py-1 bg-[#0d1117] border border-[#30363d] rounded text-sm font-mono"
                        />
                        <input
                          type="text"
                          value={stavka.jm}
                          onChange={e => updateStavka(katIdx, stavkaIdx, 'jm', e.target.value)}
                          placeholder="J.M."
                          className="w-16 px-2 py-1 bg-[#0d1117] border border-[#30363d] rounded text-sm"
                        />
                        <input
                          type="text"
                          value={stavka.kolicina?.toString() || ''}
                          onChange={e => updateStavka(katIdx, stavkaIdx, 'kolicina', parseNumber(e.target.value))}
                          placeholder="Kol."
                          className="w-20 px-2 py-1 bg-[#0d1117] border border-[#30363d] rounded text-sm text-right"
                        />
                        <input
                          type="text"
                          value={stavka.ugovoreno?.toString() || ''}
                          onChange={e => updateStavka(katIdx, stavkaIdx, 'ugovoreno', parseNumber(e.target.value))}
                          placeholder="Iznos €"
                          className="w-28 px-2 py-1 bg-[#0d1117] border border-[#30363d] rounded text-sm text-right font-mono"
                        />
                        {stavka.saved && <Check size={16} className="text-[#3fb950]" />}
                        <button
                          onClick={() => addSubStavka(katIdx, stavkaIdx)}
                          className="p-1 hover:bg-[#30363d] rounded"
                          title="Dodaj podstavku (a, b, c...)"
                        >
                          <Plus size={16} className="text-[#58a6ff]" />
                        </button>
                        <button
                          onClick={() => removeStavka(katIdx, stavkaIdx)}
                          className="p-1 hover:bg-[#30363d] rounded"
                          title="Obriši"
                        >
                          <Trash2 size={16} className="text-[#f85149]" />
                        </button>
                      </div>
                      {/* Row 2: Description textarea with smart paste */}
                      <textarea
                        value={stavka.opis}
                        onChange={e => updateStavka(katIdx, stavkaIdx, 'opis', e.target.value)}
                        onPaste={e => {
                          const text = e.clipboardData.getData('text');
                          if (text && text.length > 20) {
                            e.preventDefault();
                            handleSmartPaste(katIdx, stavkaIdx, text);
                          }
                        }}
                        placeholder="📋 Paste cijeli tekst iz Excela - automatski izvlačim J.M., kol., cijenu"
                        rows={2}
                        className="w-full px-2 py-1 bg-[#0d1117] border border-[#30363d] rounded text-sm resize-y"
                      />
                      
                      {/* Row 3: Cost tracking (collapsible) */}
                      <details className="mt-2">
                        <summary className="text-xs text-[#8b949e] cursor-pointer hover:text-[#e6edf3]">
                          💰 Troškovi {stavka.trosak_ukupno ? `(€${stavka.trosak_ukupno.toLocaleString()})` : ''}
                          {stavka.ugovoreno && stavka.trosak_ukupno ? 
                            ` → Marža: ${((stavka.ugovoreno - stavka.trosak_ukupno) / stavka.ugovoreno * 100).toFixed(0)}%` : ''}
                        </summary>
                        <div className="mt-2 p-2 bg-[#0d1117] rounded border border-[#30363d] space-y-2">
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                            <div>
                              <label className="text-xs text-[#8b949e]">Materijal €</label>
                              <input
                                type="text"
                                value={stavka.trosak_materijal?.toString() || ''}
                                onChange={e => {
                                  const val = parseNumber(e.target.value);
                                  updateStavka(katIdx, stavkaIdx, 'trosak_materijal', val);
                                  recalcTrosak(katIdx, stavkaIdx);
                                }}
                                className="w-full px-2 py-1 bg-[#161b22] border border-[#30363d] rounded text-sm text-right"
                              />
                            </div>
                            <div>
                              <label className="text-xs text-[#8b949e]">Kooperant €</label>
                              <input
                                type="text"
                                value={stavka.trosak_kooperant?.toString() || ''}
                                onChange={e => {
                                  const val = parseNumber(e.target.value);
                                  updateStavka(katIdx, stavkaIdx, 'trosak_kooperant', val);
                                  recalcTrosak(katIdx, stavkaIdx);
                                }}
                                className="w-full px-2 py-1 bg-[#161b22] border border-[#30363d] rounded text-sm text-right"
                              />
                            </div>
                            <div>
                              <label className="text-xs text-[#8b949e]">Rad €</label>
                              <input
                                type="text"
                                value={stavka.trosak_rad?.toString() || ''}
                                onChange={e => {
                                  const val = parseNumber(e.target.value);
                                  updateStavka(katIdx, stavkaIdx, 'trosak_rad', val);
                                  recalcTrosak(katIdx, stavkaIdx);
                                }}
                                className="w-full px-2 py-1 bg-[#161b22] border border-[#30363d] rounded text-sm text-right"
                              />
                            </div>
                            <div>
                              <label className="text-xs text-[#8b949e]">Ostalo €</label>
                              <input
                                type="text"
                                value={stavka.trosak_ostalo?.toString() || ''}
                                onChange={e => {
                                  const val = parseNumber(e.target.value);
                                  updateStavka(katIdx, stavkaIdx, 'trosak_ostalo', val);
                                  recalcTrosak(katIdx, stavkaIdx);
                                }}
                                className="w-full px-2 py-1 bg-[#161b22] border border-[#30363d] rounded text-sm text-right"
                              />
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={stavka.kooperant_naziv || ''}
                              onChange={e => updateStavka(katIdx, stavkaIdx, 'kooperant_naziv', e.target.value)}
                              placeholder="Naziv kooperanta"
                              className="flex-1 px-2 py-1 bg-[#161b22] border border-[#30363d] rounded text-sm"
                            />
                            <div className="text-right">
                              <span className="text-xs text-[#8b949e]">Ukupni trošak:</span>
                              <span className="ml-2 font-mono text-[#f0883e]">
                                €{(stavka.trosak_ukupno || 0).toLocaleString()}
                              </span>
                            </div>
                          </div>
                          <input
                            type="text"
                            value={stavka.trosak_napomena || ''}
                            onChange={e => updateStavka(katIdx, stavkaIdx, 'trosak_napomena', e.target.value)}
                            placeholder="Napomena (br. računa, detalji...)"
                            className="w-full px-2 py-1 bg-[#161b22] border border-[#30363d] rounded text-sm"
                          />
                        </div>
                      </details>
                    </div>
                  </div>
                ))}
                {/* Add new item button */}
                <div className="p-3">
                  <button
                    onClick={() => addStavka(katIdx)}
                    className="flex items-center gap-2 text-sm text-[#8b949e] hover:text-[#e6edf3]"
                  >
                    <Plus size={16} />
                    Dodaj stavku
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
