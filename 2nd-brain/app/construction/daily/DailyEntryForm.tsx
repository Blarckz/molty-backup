'use client';

import { useMemo, useEffect, useState } from 'react';

type ConfigRow = {
  site: string;
  category: string;
  item: string;
  unit: string;
  sell_price_per_unit: number;
  material_cost_per_unit: number;
  default_people: number;
  default_hourly_rate: number;
};

type HoursMode = 'peopleHours' | 'totalHours';

export type Line = {
  id: string;
  category: string;
  item: string;
  qty: number;
  hoursMode: HoursMode;
  people: number;
  hours: number;
  totalHours: number;
  note?: string;
};

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function money(n: number) {
  return Number.isFinite(n) ? n.toFixed(2) : '—';
}

type Props = {
  site: string;
  rows: ConfigRow[];
  onAddLine: (line: Line) => void;
};

export function DailyEntryForm({ site, rows, onAddLine }: Props) {
  const [category, setCategory] = useState('');
  const [item, setItem] = useState('');
  const [qty, setQty] = useState<number>(0);
  const [hoursMode, setHoursMode] = useState<HoursMode>('peopleHours');
  const [people, setPeople] = useState<number>(2);
  const [hours, setHours] = useState<number>(8);
  const [totalHours, setTotalHours] = useState<number>(0);
  const [lineNote, setLineNote] = useState('');

  const categories = useMemo(
    () => Array.from(new Set(rows.filter((r) => r.site === site).map((r) => r.category))).sort(),
    [rows, site]
  );

  const items = useMemo(
    () => rows.filter((r) => r.site === site && r.category === category),
    [rows, site, category]
  );

  const selected = useMemo(
    () => items.find((r) => r.item === item) || null,
    [items, item]
  );

  useEffect(() => {
    if (!categories.includes(category) && categories.length) setCategory(categories[0]);
  }, [categories, category]);

  useEffect(() => {
    if (!item && items.length) setItem(items[0].item);
    else if (item && !items.find((i) => i.item === item) && items.length) setItem(items[0].item);
  }, [items, item]);

  useEffect(() => {
    if (selected) {
      setPeople(selected.default_people || 0);
      setTotalHours(0);
    }
  }, [selected]);

  const computed = useMemo(() => {
    const sell = selected?.sell_price_per_unit ?? 0;
    const mat = selected?.material_cost_per_unit ?? 0;
    const hourly = selected?.default_hourly_rate ?? 0;

    const naplativo = qty * sell;
    const trosakMat = qty * mat;
    const net = naplativo - trosakMat;

    const ukupnoSati = hoursMode === 'totalHours' ? totalHours : people * hours;
    const trosakSati = ukupnoSati * hourly;
    const bruto = net - trosakSati;

    return { sell, mat, hourly, naplativo, trosakMat, net, ukupnoSati, trosakSati, bruto };
  }, [qty, people, hours, totalHours, hoursMode, selected]);

  const addLine = () => {
    if (!category || !item) return;
    onAddLine({
      id: uid(),
      category,
      item,
      qty: Number(qty || 0),
      hoursMode,
      people: Number(people || 0),
      hours: Number(hours || 0),
      totalHours: Number(totalHours || 0),
      note: lineNote.trim() || undefined,
    });
    setQty(0);
    setLineNote('');
  };

  return (
    <div className="glass-card p-4">
      <div className="text-sm font-semibold text-white mb-3">Add line</div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs mb-1 text-gray-500">Category</label>
          <select
            value={category}
            onChange={(e) => { setCategory(e.target.value); setItem(''); }}
            className="w-full rounded-xl px-3 py-2 text-sm bg-white/[0.03] border border-[#2a2a4e]/60 text-white focus:outline-none focus:border-purple-500/40 focus:ring-1 focus:ring-purple-500/20 transition-all"
          >
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs mb-1 text-gray-500">Item</label>
          <select
            value={item}
            onChange={(e) => setItem(e.target.value)}
            className="w-full rounded-xl px-3 py-2 text-sm bg-white/[0.03] border border-[#2a2a4e]/60 text-white focus:outline-none focus:border-purple-500/40 focus:ring-1 focus:ring-purple-500/20 transition-all"
          >
            {items.map((it) => <option key={it.item} value={it.item}>{it.item}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs mb-1 text-gray-500">Quantity</label>
          <input
            type="number"
            value={qty}
            onChange={(e) => setQty(Number(e.target.value))}
            className="w-full rounded-xl px-3 py-2 text-sm bg-white/[0.03] border border-[#2a2a4e]/60 text-white focus:outline-none focus:border-purple-500/40 focus:ring-1 focus:ring-purple-500/20 transition-all"
          />
          <div className="text-xs text-gray-500 mt-1">Unit: <span className="text-gray-400">{selected?.unit || '—'}</span></div>
        </div>
        <div>
          <label className="block text-xs mb-1 text-gray-500">Hours input</label>
          <div className="flex items-center gap-2 mb-2">
            <button
              onClick={() => setHoursMode('peopleHours')}
              className={`text-xs px-2 py-1 rounded-lg border transition-all ${hoursMode === 'peopleHours' ? 'border-purple-500/60 text-white bg-purple-500/10' : 'border-[#2a2a4e]/60 text-gray-400'}`}
            >
              People × Hours
            </button>
            <button
              onClick={() => setHoursMode('totalHours')}
              className={`text-xs px-2 py-1 rounded-lg border transition-all ${hoursMode === 'totalHours' ? 'border-purple-500/60 text-white bg-purple-500/10' : 'border-[#2a2a4e]/60 text-gray-400'}`}
            >
              Total hours
            </button>
          </div>
          {hoursMode === 'peopleHours' ? (
            <div className="grid grid-cols-2 gap-2">
              <input type="number" value={people} onChange={(e) => setPeople(Number(e.target.value))} className="w-full rounded-xl px-3 py-2 text-sm bg-white/[0.03] border border-[#2a2a4e]/60 text-white focus:outline-none focus:border-purple-500/40 focus:ring-1 focus:ring-purple-500/20 transition-all" placeholder="people" />
              <input type="number" value={hours} onChange={(e) => setHours(Number(e.target.value))} className="w-full rounded-xl px-3 py-2 text-sm bg-white/[0.03] border border-[#2a2a4e]/60 text-white focus:outline-none focus:border-purple-500/40 focus:ring-1 focus:ring-purple-500/20 transition-all" placeholder="hours" />
            </div>
          ) : (
            <input type="number" value={totalHours} onChange={(e) => setTotalHours(Number(e.target.value))} className="w-full rounded-xl px-3 py-2 text-sm bg-white/[0.03] border border-[#2a2a4e]/60 text-white focus:outline-none focus:border-purple-500/40 focus:ring-1 focus:ring-purple-500/20 transition-all" placeholder="total hours" />
          )}
          <div className="text-xs text-gray-500 mt-1">Hourly rate: <span className="text-gray-400">{computed.hourly}</span> • Total hours: <span className="text-gray-400">{computed.ukupnoSati}</span></div>
        </div>
      </div>

      <div className="mt-4">
        <label className="block text-xs mb-1 text-gray-500">Line note (optional)</label>
        <input value={lineNote} onChange={(e) => setLineNote(e.target.value)} className="w-full rounded-xl px-3 py-2 text-sm bg-white/[0.03] border border-[#2a2a4e]/60 text-white focus:outline-none focus:border-purple-500/40 focus:ring-1 focus:ring-purple-500/20 transition-all" />
      </div>

      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat label="Naplativo" value={computed.naplativo} />
        <Stat label="Mat cost" value={computed.trosakMat} />
        <Stat label="Labor cost" value={computed.trosakSati} />
        <Stat label="Bruto profit" value={computed.bruto} accent={computed.bruto >= 0 ? 'good' : 'bad'} />
      </div>

      <div className="mt-4">
        <button onClick={addLine} className="px-4 py-2 rounded-xl bg-purple-500 text-white hover:bg-purple-600 text-sm font-medium transition-colors">
          Add line
        </button>
      </div>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: number; accent?: 'good' | 'bad' }) {
  const color = accent === 'good' ? 'text-green-400' : accent === 'bad' ? 'text-red-400' : 'text-white';
  return (
    <div className="rounded-xl bg-white/[0.03] border border-[#2a2a4e]/60 p-3">
      <div className="text-xs uppercase tracking-wider text-gray-500">{label}</div>
      <div className={`mt-1 text-lg font-semibold ${color}`}>{money(value)}</div>
    </div>
  );
}
