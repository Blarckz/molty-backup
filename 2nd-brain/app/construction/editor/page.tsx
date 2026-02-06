'use client';

import { useState, useEffect } from 'react';
import { Save, Plus, Trash2, ChevronDown, ChevronRight, Check } from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

interface Stavka {
  rb: string; opis: string; jm: string; kolicina: number | null; jed_cijena: number | null; ugovoreno: number | null;
  trosak_materijal: number | null; trosak_kooperant: number | null; trosak_rad: number | null; trosak_ostalo: number | null;
  trosak_ukupno: number | null; trosak_napomena: string; kooperant_naziv: string;
  zarada: number | null; marza_pct: number | null; saved?: boolean;
}

interface Kategorija { naziv: string; stavke: Stavka[]; expanded: boolean; }

const initialKategorije: Kategorija[] = [
  { naziv: "GRAĐEVINSKI RADOVI", expanded: true, stavke: [
    { rb: "1.01", opis: "", jm: "", kolicina: null, jed_cijena: null, ugovoreno: null, trosak_materijal: null, trosak_kooperant: null, trosak_rad: null, trosak_ostalo: null, trosak_ukupno: null, trosak_napomena: "", kooperant_naziv: "", zarada: null, marza_pct: null },
    { rb: "1.02", opis: "", jm: "", kolicina: null, jed_cijena: null, ugovoreno: null, trosak_materijal: null, trosak_kooperant: null, trosak_rad: null, trosak_ostalo: null, trosak_ukupno: null, trosak_napomena: "", kooperant_naziv: "", zarada: null, marza_pct: null },
    { rb: "1.03", opis: "", jm: "", kolicina: null, jed_cijena: null, ugovoreno: null, trosak_materijal: null, trosak_kooperant: null, trosak_rad: null, trosak_ostalo: null, trosak_ukupno: null, trosak_napomena: "", kooperant_naziv: "", zarada: null, marza_pct: null },
  ]},
  { naziv: "VODOVOD I ODVODNJA", expanded: false, stavke: [] },
  { naziv: "ELEKTROTEHNIČKI RADOVI", expanded: false, stavke: [] },
  { naziv: "STROJARSKI RADOVI", expanded: false, stavke: [] }
];

export default function TroskovnikEditor() {
  const [kategorije, setKategorije] = useState<Kategorija[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/construction/editor').then(r => r.json()).then(data => {
      if (data.kategorije && data.kategorije.length > 0) {
        setKategorije(data.kategorije.map((k: any) => ({ ...k, expanded: false })));
      } else { setKategorije(initialKategorije); }
      setLoading(false);
    }).catch(() => { setKategorije(initialKategorije); setLoading(false); });
  }, []);

  const toggleKategorija = (idx: number) => { setKategorije(prev => prev.map((k, i) => i === idx ? { ...k, expanded: !k.expanded } : k)); };

  const updateStavka = (katIdx: number, stavkaIdx: number, field: keyof Stavka, value: string | number | null) => {
    setKategorije(prev => prev.map((k, ki) => {
      if (ki !== katIdx) return k;
      return { ...k, stavke: k.stavke.map((s, si) => { if (si !== stavkaIdx) return s; return { ...s, [field]: value, saved: false }; }) };
    }));
  };

  const emptyStavka = (): Stavka => ({ rb: "", opis: "", jm: "", kolicina: null, jed_cijena: null, ugovoreno: null, trosak_materijal: null, trosak_kooperant: null, trosak_rad: null, trosak_ostalo: null, trosak_ukupno: null, trosak_napomena: "", kooperant_naziv: "", zarada: null, marza_pct: null });

  const addStavka = (katIdx: number) => { setKategorije(prev => prev.map((k, ki) => { if (ki !== katIdx) return k; return { ...k, stavke: [...k.stavke, emptyStavka()] }; })); };

  const insertStavka = (katIdx: number, beforeIdx: number) => {
    setKategorije(prev => prev.map((k, ki) => { if (ki !== katIdx) return k; const ns = [...k.stavke]; ns.splice(beforeIdx, 0, emptyStavka()); return { ...k, stavke: ns }; }));
  };

  const addSubStavka = (katIdx: number, parentIdx: number) => {
    setKategorije(prev => prev.map((k, ki) => {
      if (ki !== katIdx) return k;
      const parent = k.stavke[parentIdx]; const baseRb = parent.rb.replace(/[a-z]$/, '');
      const existingSubs = k.stavke.filter(s => s.rb.startsWith(baseRb) && s.rb !== baseRb);
      const nextLetter = String.fromCharCode(97 + existingSubs.length); const newRb = baseRb + nextLetter;
      const newStavka: Stavka = { ...emptyStavka(), rb: newRb, opis: parent.opis ? `↳ (vidi ${parent.rb})` : "" };
      const ns = [...k.stavke]; ns.splice(parentIdx + 1, 0, newStavka); return { ...k, stavke: ns };
    }));
  };

  const removeStavka = (katIdx: number, stavkaIdx: number) => {
    setKategorije(prev => prev.map((k, ki) => { if (ki !== katIdx) return k; return { ...k, stavke: k.stavke.filter((_, si) => si !== stavkaIdx) }; }));
  };

  const saveAll = async () => {
    setSaving(true); setMessage('');
    try {
      const res = await fetch('/api/construction/editor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kategorije }) });
      if (res.ok) { setMessage('✅ Spremljeno!'); setKategorije(prev => prev.map(k => ({ ...k, stavke: k.stavke.map(s => ({ ...s, saved: true })) }))); }
      else { setMessage('❌ Greška pri spremanju'); }
    } catch (e) { setMessage('❌ Greška pri spremanju'); }
    setSaving(false);
  };

  const parseNumber = (val: string): number | null => { if (!val) return null; const cleaned = val.replace(/[€\s]/g, '').replace(',', '.'); const num = parseFloat(cleaned); return isNaN(num) ? null : num; };

  const smartParse = (text: string): Partial<Stavka> => {
    const result: Partial<Stavka> = { opis: text };
    const units = ['m²', 'm2', 'm³', 'm3', 'm1', 'm\'', 'kom', 'kompl', 'kompl.', 'kpl', 'kg', 'pau', 'paušal', 'komplet', 'sat', 'h', 'dan', 'l', 'lit'];
    const lines = text.split('\n'); const lastLine = lines[lines.length - 1].trim();
    const parts = lastLine.split(/\t+|\s{2,}/).map(p => p.trim()).filter(p => p);
    if (parts.length >= 3) {
      const possibleUnit = parts[0].toLowerCase();
      if (units.some(u => possibleUnit.includes(u.toLowerCase()))) {
        result.jm = parts[0]; result.kolicina = parseNumber(parts[1]);
        const lastNum = parseNumber(parts[parts.length - 1]);
        if (lastNum && lastNum > 10) { result.ugovoreno = lastNum; if (parts.length >= 4) { result.jed_cijena = parseNumber(parts[parts.length - 2]); } }
        result.opis = lines.slice(0, -1).join('\n').trim();
      }
    }
    const numPattern = /(\d+[\.,]?\d*)\s*€?\s*$/;
    const match = text.match(numPattern);
    if (match && !result.ugovoreno) { const num = parseNumber(match[1]); if (num && num > 10) { result.ugovoreno = num; result.opis = text.replace(numPattern, '').trim(); } }
    return result;
  };

  const handleSmartPaste = (katIdx: number, stavkaIdx: number, pastedText: string) => {
    const parsed = smartParse(pastedText);
    setKategorije(prev => prev.map((k, ki) => {
      if (ki !== katIdx) return k;
      return { ...k, stavke: k.stavke.map((s, si) => {
        if (si !== stavkaIdx) return s;
        return { ...s, opis: parsed.opis || pastedText, jm: parsed.jm || s.jm, kolicina: parsed.kolicina ?? s.kolicina, jed_cijena: parsed.jed_cijena ?? s.jed_cijena, ugovoreno: parsed.ugovoreno ?? s.ugovoreno, saved: false };
      }) };
    }));
  };

  const recalcTrosak = (katIdx: number, stavkaIdx: number) => {
    setKategorije(prev => prev.map((k, ki) => {
      if (ki !== katIdx) return k;
      return { ...k, stavke: k.stavke.map((s, si) => {
        if (si !== stavkaIdx) return s;
        const ukupno = (s.trosak_materijal || 0) + (s.trosak_kooperant || 0) + (s.trosak_rad || 0) + (s.trosak_ostalo || 0);
        const zarada = s.ugovoreno ? s.ugovoreno - ukupno : null;
        const marza = s.ugovoreno && s.ugovoreno > 0 ? (zarada! / s.ugovoreno) * 100 : null;
        return { ...s, trosak_ukupno: ukupno > 0 ? ukupno : null, zarada, marza_pct: marza, saved: false };
      }) };
    }));
  };

  const inputClass = 'px-2 py-1 bg-white/[0.03] border border-[#2a2a4e]/50 rounded-lg text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]/40 transition';
  const inputClassInner = 'px-2 py-1 bg-white/[0.05] border border-[#2a2a4e]/40 rounded-lg text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]/40 transition';

  if (loading) {
    return (
      <DashboardLayout title="Troškovnik Editor" subtitle="Cost estimate editor">
        <div className="flex items-center justify-center h-[60vh]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-[var(--text-muted)]">Učitavam…</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Troškovnik Editor" subtitle="Cost estimate editor">
      {/* Header actions */}
      <div className="flex items-center justify-between mb-6 animate-fade-in">
        <p className="text-sm text-[var(--text-secondary)]">
          <strong>Upute:</strong> Copy-paste opis iz svog Excela. Za svaku stavku unesi R.B., opis i iznos. Klikni + za podstavku.
        </p>
        <div className="flex items-center gap-3">
          {message && <span className="text-sm">{message}</span>}
          <button onClick={saveAll} disabled={saving} className="flex items-center gap-2 px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-green-400 rounded-xl text-sm font-medium transition-all shadow-sm shadow-green-500/10 disabled:opacity-50">
            <Save size={16} />{saving ? 'Spremam...' : 'Spremi sve'}
          </button>
        </div>
      </div>

      {/* Categories */}
      <div className="space-y-4 stagger">
        {kategorije.map((kat, katIdx) => (
          <div key={katIdx} className="glass-static overflow-hidden animate-fade-in-up">
            <button onClick={() => toggleKategorija(katIdx)} className="w-full px-5 py-3 flex items-center justify-between hover:bg-white/[0.03] transition">
              <div className="flex items-center gap-2">
                {kat.expanded ? <ChevronDown size={18} className="text-[var(--text-muted)]" /> : <ChevronRight size={18} className="text-[var(--text-muted)]" />}
                <span className="font-semibold text-white">{kat.naziv}</span>
                <span className="text-sm text-[var(--text-muted)]">({kat.stavke.length} stavki)</span>
              </div>
              <div className="flex items-center gap-4 text-sm font-mono">
                {(() => {
                  const ugovoreno = kat.stavke.reduce((sum, s) => sum + (s.ugovoreno || 0), 0);
                  const trosak = kat.stavke.reduce((sum, s) => sum + (s.trosak_ukupno || 0), 0);
                  const marza = ugovoreno > 0 && trosak > 0 ? ((ugovoreno - trosak) / ugovoreno * 100) : null;
                  return (<>
                    <span className="text-green-400">€{ugovoreno.toLocaleString()}</span>
                    {trosak > 0 && (<><span className="text-orange-400">-€{trosak.toLocaleString()}</span>
                      <span className={marza && marza > 20 ? 'text-green-400' : marza && marza > 10 ? 'text-yellow-400' : 'text-red-400'}>{marza?.toFixed(0)}%</span></>)}
                  </>);
                })()}
              </div>
            </button>
            {kat.expanded && (
              <div className="border-t border-[#2a2a4e]/40 divide-y divide-[#2a2a4e]/20">
                {kat.stavke.map((stavka, stavkaIdx) => (
                  <div key={stavkaIdx}>
                    <div className="flex justify-center py-1 opacity-30 hover:opacity-100 transition-opacity">
                      <button onClick={() => insertStavka(katIdx, stavkaIdx)} className="flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-green-400 px-2 py-0.5 hover:bg-white/[0.03] rounded">
                        <Plus size={12} /> ubaci
                      </button>
                    </div>
                    <div className="p-3 space-y-2 hover:bg-white/[0.02] transition">
                      <div className="flex items-center gap-2 flex-wrap">
                        <input type="text" value={stavka.rb} onChange={e => updateStavka(katIdx, stavkaIdx, 'rb', e.target.value)} placeholder="R.B." className={`w-20 font-mono ${inputClass}`} />
                        <input type="text" value={stavka.jm} onChange={e => updateStavka(katIdx, stavkaIdx, 'jm', e.target.value)} placeholder="J.M." className={`w-16 ${inputClass}`} />
                        <input type="text" value={stavka.kolicina?.toString() || ''} onChange={e => updateStavka(katIdx, stavkaIdx, 'kolicina', parseNumber(e.target.value))} placeholder="Kol." className={`w-20 text-right ${inputClass}`} />
                        <input type="text" value={stavka.ugovoreno?.toString() || ''} onChange={e => updateStavka(katIdx, stavkaIdx, 'ugovoreno', parseNumber(e.target.value))} placeholder="Iznos €" className={`w-28 text-right font-mono ${inputClass}`} />
                        {stavka.saved && <Check size={16} className="text-green-400" />}
                        <button onClick={() => addSubStavka(katIdx, stavkaIdx)} className="p-1 hover:bg-white/[0.05] rounded" title="Dodaj podstavku"><Plus size={16} className="text-blue-400" /></button>
                        <button onClick={() => removeStavka(katIdx, stavkaIdx)} className="p-1 hover:bg-white/[0.05] rounded" title="Obriši"><Trash2 size={16} className="text-red-400" /></button>
                      </div>
                      <textarea value={stavka.opis} onChange={e => updateStavka(katIdx, stavkaIdx, 'opis', e.target.value)}
                        onPaste={e => { const text = e.clipboardData.getData('text'); if (text && text.length > 20) { e.preventDefault(); handleSmartPaste(katIdx, stavkaIdx, text); } }}
                        placeholder="📋 Paste cijeli tekst iz Excela - automatski izvlačim J.M., kol., cijenu" rows={2}
                        className={`w-full resize-y ${inputClass}`} />
                      <details className="mt-2">
                        <summary className="text-xs text-[var(--text-muted)] cursor-pointer hover:text-white transition">
                          💰 Troškovi {stavka.trosak_ukupno ? `(€${stavka.trosak_ukupno.toLocaleString()})` : ''}
                          {stavka.ugovoreno && stavka.trosak_ukupno ? ` → Marža: ${((stavka.ugovoreno - stavka.trosak_ukupno) / stavka.ugovoreno * 100).toFixed(0)}%` : ''}
                        </summary>
                        <div className="mt-2 p-3 bg-white/[0.02] rounded-xl border border-[#2a2a4e]/30 space-y-2">
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                            {(['trosak_materijal', 'trosak_kooperant', 'trosak_rad', 'trosak_ostalo'] as const).map(field => (
                              <div key={field}>
                                <label className="text-xs text-[var(--text-muted)]">{field.replace('trosak_', '').charAt(0).toUpperCase() + field.replace('trosak_', '').slice(1)} €</label>
                                <input type="text" value={stavka[field]?.toString() || ''} onChange={e => { updateStavka(katIdx, stavkaIdx, field, parseNumber(e.target.value)); recalcTrosak(katIdx, stavkaIdx); }} className={`w-full text-right ${inputClassInner}`} />
                              </div>
                            ))}
                          </div>
                          <div className="flex gap-2">
                            <input type="text" value={stavka.kooperant_naziv || ''} onChange={e => updateStavka(katIdx, stavkaIdx, 'kooperant_naziv', e.target.value)} placeholder="Naziv kooperanta" className={`flex-1 ${inputClassInner}`} />
                            <div className="text-right"><span className="text-xs text-[var(--text-muted)]">Ukupni trošak:</span><span className="ml-2 font-mono text-orange-400">€{(stavka.trosak_ukupno || 0).toLocaleString()}</span></div>
                          </div>
                          <input type="text" value={stavka.trosak_napomena || ''} onChange={e => updateStavka(katIdx, stavkaIdx, 'trosak_napomena', e.target.value)} placeholder="Napomena (br. računa, detalji...)" className={`w-full ${inputClassInner}`} />
                        </div>
                      </details>
                    </div>
                  </div>
                ))}
                <div className="p-3">
                  <button onClick={() => addStavka(katIdx)} className="flex items-center gap-2 text-sm text-[var(--text-muted)] hover:text-white transition">
                    <Plus size={16} />Dodaj stavku
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
