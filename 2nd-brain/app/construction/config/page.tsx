'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

type Row = {
  site: string;
  category: string;
  item: string;
  unit: string;
  sell_price_per_unit: number;
  material_cost_per_unit: number;
  default_people: number;
  default_hourly_rate: number;
};

export default function ConstructionConfig() {
  const [rows, setRows] = useState<Row[]>([]);
  const [form, setForm] = useState<Row>({
    site: 'DUNJKOVEC',
    category: 'BETON',
    item: '',
    unit: 'm3',
    sell_price_per_unit: 0,
    material_cost_per_unit: 0,
    default_people: 2,
    default_hourly_rate: 30,
  });
  const [msg, setMsg] = useState('');

  const reload = () => {
    fetch('/api/construction-config', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => setRows(d.rows || []));
  };

  useEffect(() => {
    reload();
  }, []);

  const sites = useMemo(() => Array.from(new Set(rows.map((r) => r.site))).sort(), [rows]);
  const categories = useMemo(
    () => Array.from(new Set(rows.filter((r) => r.site === form.site).map((r) => r.category))).sort(),
    [rows, form.site]
  );
  const units = useMemo(() => Array.from(new Set(rows.map((r) => r.unit).filter(Boolean))).sort(), [rows]);

  const add = async () => {
    setMsg('');
    const res = await fetch('/api/construction-config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const j = await res.json();
    if (!res.ok) {
      setMsg(j?.error || 'Failed');
      return;
    }
    setMsg('Saved.');
    setForm({ ...form, item: '' });
    reload();
  };

  return (
    <main className="min-h-[calc(100vh-48px)] bg-[#0d1117]">
      <div className="p-6 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-[#e6edf3]">Construction • Config</h1>
            <div className="text-sm text-[#8b949e] mt-1">Define categories/items + prices per site.</div>
          </div>
          <div className="flex gap-2">
            <Link className="px-3 py-2 rounded-lg border border-[#30363d] text-[#8b949e] hover:text-[#e6edf3]" href="/construction">Back</Link>
            <Link className="px-3 py-2 rounded-lg border border-[#30363d] text-[#8b949e] hover:text-[#e6edf3]" href="/construction/daily">Daily Entry</Link>
          </div>
        </div>

        <div className="rounded-lg bg-[#161b22] border border-[#21262d] p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <Field label="Site">
              <select
                value={form.site}
                onChange={(e) => setForm({ ...form, site: e.target.value })}
                className="w-full rounded-md px-3 py-2 text-sm bg-[#0d1117] border border-[#30363d] text-[#e6edf3]"
              >
                {sites.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
                {!sites.includes(form.site) && <option value={form.site}>{form.site}</option>}
              </select>
              <div className="text-xs text-[#6e7681] mt-1">To add a new site name, type it directly in the sheet CONFIG tab.</div>
            </Field>
            <Field label="Category">
              <input
                list="construction_categories"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-md px-3 py-2 text-sm bg-[#0d1117] border border-[#30363d] text-[#e6edf3]"
              />
              <datalist id="construction_categories">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </Field>
            <Field label="Item">
              <input value={form.item} onChange={(e) => setForm({ ...form, item: e.target.value })} className="w-full rounded-md px-3 py-2 text-sm bg-[#0d1117] border border-[#30363d] text-[#e6edf3]" />
            </Field>
            <Field label="Unit">
              <input
                list="construction_units"
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                className="w-full rounded-md px-3 py-2 text-sm bg-[#0d1117] border border-[#30363d] text-[#e6edf3]"
              />
              <datalist id="construction_units">
                {units.map((u) => (
                  <option key={u} value={u} />
                ))}
              </datalist>
            </Field>
            <Field label="Sell/unit">
              <input type="number" value={form.sell_price_per_unit} onChange={(e) => setForm({ ...form, sell_price_per_unit: Number(e.target.value) })} className="w-full rounded-md px-3 py-2 text-sm bg-[#0d1117] border border-[#30363d] text-[#e6edf3]" />
            </Field>
            <Field label="Mat/unit">
              <input type="number" value={form.material_cost_per_unit} onChange={(e) => setForm({ ...form, material_cost_per_unit: Number(e.target.value) })} className="w-full rounded-md px-3 py-2 text-sm bg-[#0d1117] border border-[#30363d] text-[#e6edf3]" />
            </Field>
            <Field label="Default people">
              <input type="number" value={form.default_people} onChange={(e) => setForm({ ...form, default_people: Number(e.target.value) })} className="w-full rounded-md px-3 py-2 text-sm bg-[#0d1117] border border-[#30363d] text-[#e6edf3]" />
            </Field>
            <Field label="Hourly rate">
              <input type="number" value={form.default_hourly_rate} onChange={(e) => setForm({ ...form, default_hourly_rate: Number(e.target.value) })} className="w-full rounded-md px-3 py-2 text-sm bg-[#0d1117] border border-[#30363d] text-[#e6edf3]" />
            </Field>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <button onClick={add} className="px-4 py-2 rounded-lg bg-[#3fb950] text-white hover:bg-[#2ea043] text-sm font-medium">Add config row</button>
            <div className="text-sm text-[#8b949e]">{msg}</div>
          </div>
        </div>

        <div className="rounded-lg bg-[#161b22] border border-[#21262d] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#21262d] flex items-center justify-between">
            <div className="font-semibold text-[#e6edf3]">Current config rows</div>
            <div className="text-xs text-[#6e7681]">Sites detected: {sites.join(', ') || '—'}</div>
          </div>
          <div className="p-4 overflow-auto">
            <table className="w-full text-sm">
              <thead className="text-xs text-[#6e7681]">
                <tr className="text-left">
                  <th className="py-2">site</th>
                  <th>category</th>
                  <th>item</th>
                  <th>unit</th>
                  <th>sell</th>
                  <th>mat</th>
                  <th>people</th>
                  <th>hourly</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, idx) => (
                  <tr key={idx} className="border-t border-[#21262d] text-[#c9d1d9]">
                    <td className="py-2 pr-2 font-mono text-xs">{r.site}</td>
                    <td className="pr-2">{r.category}</td>
                    <td className="pr-2">{r.item}</td>
                    <td className="pr-2">{r.unit}</td>
                    <td className="pr-2">{r.sell_price_per_unit}</td>
                    <td className="pr-2">{r.material_cost_per_unit}</td>
                    <td className="pr-2">{r.default_people}</td>
                    <td className="pr-2">{r.default_hourly_rate}</td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr><td className="py-4 text-[#6e7681]" colSpan={8}>No config rows yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs mb-1 text-[#6e7681]">{label}</label>
      {children}
    </div>
  );
}
