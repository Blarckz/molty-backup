'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ChevronRight, Settings, Plus } from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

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

  useEffect(() => { reload(); }, []);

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
    if (!res.ok) { setMsg(j?.error || 'Failed'); return; }
    setMsg('Saved.');
    setForm({ ...form, item: '' });
    reload();
  };

  const inputClass = 'w-full rounded-xl px-3 py-2 text-sm bg-white/[0.03] border border-[#2a2a4e]/60 text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]/50 transition';
  const selectClass = inputClass;

  return (
    <DashboardLayout title="Construction Config" subtitle="Define categories, items & prices per site">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-[var(--text-muted)] text-xs mb-6 animate-fade-in">
        <Link href="/dashboard" className="hover:text-green-400 transition-colors">Dashboard</Link>
        <ChevronRight size={12} />
        <Link href="/construction/erp" className="hover:text-green-400 transition-colors">Construction</Link>
        <ChevronRight size={12} />
        <span className="text-[var(--text-secondary)]">Config</span>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between mb-6 animate-fade-in">
        <div className="flex items-center gap-2">
          <Settings size={16} className="text-[var(--accent)]" />
          <h2 className="text-sm font-bold text-white">Configuration</h2>
        </div>
        <div className="flex gap-2">
          <Link href="/construction" className="px-3 py-2 rounded-xl bg-white/[0.04] border border-[#2a2a4e]/50 text-[var(--text-secondary)] hover:text-white hover:border-[var(--accent)]/30 text-xs font-medium transition-all">Back</Link>
          <Link href="/construction/daily" className="px-3 py-2 rounded-xl bg-white/[0.04] border border-[#2a2a4e]/50 text-[var(--text-secondary)] hover:text-white hover:border-[var(--accent)]/30 text-xs font-medium transition-all">Daily Entry</Link>
        </div>
      </div>

      {/* Add Form */}
      <div className="glass-static p-5 mb-6 animate-fade-in-up">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <Field label="Site">
            <select value={form.site} onChange={(e) => setForm({ ...form, site: e.target.value })} className={selectClass}>
              {sites.map((s) => <option key={s} value={s}>{s}</option>)}
              {!sites.includes(form.site) && <option value={form.site}>{form.site}</option>}
            </select>
            <div className="text-[10px] text-[var(--text-muted)] mt-1">New site? Type it in the CONFIG sheet tab.</div>
          </Field>
          <Field label="Category">
            <input list="construction_categories" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputClass} />
            <datalist id="construction_categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
          </Field>
          <Field label="Item">
            <input value={form.item} onChange={(e) => setForm({ ...form, item: e.target.value })} className={inputClass} />
          </Field>
          <Field label="Unit">
            <input list="construction_units" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className={inputClass} />
            <datalist id="construction_units">{units.map((u) => <option key={u} value={u} />)}</datalist>
          </Field>
          <Field label="Sell/unit">
            <input type="number" value={form.sell_price_per_unit} onChange={(e) => setForm({ ...form, sell_price_per_unit: Number(e.target.value) })} className={inputClass} />
          </Field>
          <Field label="Mat/unit">
            <input type="number" value={form.material_cost_per_unit} onChange={(e) => setForm({ ...form, material_cost_per_unit: Number(e.target.value) })} className={inputClass} />
          </Field>
          <Field label="Default people">
            <input type="number" value={form.default_people} onChange={(e) => setForm({ ...form, default_people: Number(e.target.value) })} className={inputClass} />
          </Field>
          <Field label="Hourly rate">
            <input type="number" value={form.default_hourly_rate} onChange={(e) => setForm({ ...form, default_hourly_rate: Number(e.target.value) })} className={inputClass} />
          </Field>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <button onClick={add} className="flex items-center gap-2 px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-green-400 rounded-xl text-sm font-medium transition-all shadow-sm shadow-green-500/10">
            <Plus size={14} />
            Add config row
          </button>
          <div className="text-sm text-[var(--text-secondary)]">{msg}</div>
        </div>
      </div>

      {/* Table */}
      <div className="glass-static overflow-hidden animate-fade-in-up" style={{ animationDelay: '120ms' }}>
        <div className="px-5 py-3 border-b border-[#2a2a4e]/45 flex items-center justify-between">
          <div className="font-semibold text-white text-sm">Current config rows</div>
          <div className="text-[11px] text-[var(--text-muted)]">Sites detected: {sites.join(', ') || '—'}</div>
        </div>
        <div className="p-4 overflow-auto">
          <table className="w-full text-sm">
            <thead className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider">
              <tr className="text-left">
                <th className="py-2">site</th><th>category</th><th>item</th><th>unit</th><th>sell</th><th>mat</th><th>people</th><th>hourly</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, idx) => (
                <tr key={idx} className="border-t border-[#2a2a4e]/30 text-[var(--text-secondary)] hover:bg-white/[0.02] transition">
                  <td className="py-2 pr-2 font-mono text-xs text-blue-400/80">{r.site}</td>
                  <td className="pr-2">{r.category}</td>
                  <td className="pr-2">{r.item}</td>
                  <td className="pr-2">{r.unit}</td>
                  <td className="pr-2 font-mono">{r.sell_price_per_unit}</td>
                  <td className="pr-2 font-mono">{r.material_cost_per_unit}</td>
                  <td className="pr-2">{r.default_people}</td>
                  <td className="pr-2">{r.default_hourly_rate}</td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td className="py-6 text-[var(--text-muted)] text-center" colSpan={8}>No config rows yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">{label}</label>
      {children}
    </div>
  );
}
