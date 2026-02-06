'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ChevronRight, ClipboardList } from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';
import { DailyEntryForm, type Line } from './DailyEntryForm';
import { StagedLines } from './StagedLines';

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

function todayCET(): string {
  const d = new Date(Date.now() + 60 * 60 * 1000);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = d.getUTCFullYear();
  return `${dd}.${mm}.${yyyy}.`;
}

export default function ConstructionDailyEntry() {
  const [rows, setRows] = useState<ConfigRow[]>([]);
  const [site, setSite] = useState('DUNJKOVEC');
  const [date, setDate] = useState(todayCET());
  const [dayNote, setDayNote] = useState('');
  const [lines, setLines] = useState<Line[]>([]);
  const [saving, setSaving] = useState(false);
  const [lastMessage, setLastMessage] = useState('');

  useEffect(() => {
    fetch('/api/construction-config', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => setRows(d.rows || []));
  }, []);

  const sites = useMemo(() => Array.from(new Set(rows.map((r) => r.site))).sort(), [rows]);

  useEffect(() => {
    if (!sites.includes(site) && sites.length) setSite(sites[0]);
  }, [sites, site]);

  const addLine = (line: Line) => setLines((prev) => [...prev, line]);
  const removeLine = (id: string) => setLines((prev) => prev.filter((l) => l.id !== id));

  const saveAll = async () => {
    setSaving(true);
    setLastMessage('');
    try {
      const res = await fetch('/api/construction-daily', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ site, date, dayNote, lines }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j?.error || 'Failed');
      setLastMessage(`Saved ${j.appended || lines.length} lines.`);
      setLines([]);
      setDayNote('');
    } catch (e: unknown) {
      setLastMessage(e instanceof Error ? e.message : 'Error');
    } finally {
      setSaving(false);
    }
  };

  const inputClass = 'w-full rounded-xl px-3 py-2 text-sm bg-white/[0.03] border border-[#2a2a4e]/60 text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]/50 transition';

  return (
    <DashboardLayout title="Daily Entry" subtitle="One day → multiple lines. Sheets are storage; dashboard is the product.">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-[var(--text-muted)] text-xs mb-6 animate-fade-in">
        <Link href="/dashboard" className="hover:text-green-400 transition-colors">Dashboard</Link>
        <ChevronRight size={12} />
        <Link href="/construction/erp" className="hover:text-green-400 transition-colors">Construction</Link>
        <ChevronRight size={12} />
        <span className="text-[var(--text-secondary)]">Daily Entry</span>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between mb-6 animate-fade-in">
        <div className="flex items-center gap-2">
          <ClipboardList size={16} className="text-green-400" />
          <h2 className="text-sm font-bold text-white">Daily Entry</h2>
        </div>
        <div className="flex gap-2">
          <Link href="/construction" className="px-3 py-2 rounded-xl bg-white/[0.04] border border-[#2a2a4e]/50 text-[var(--text-secondary)] hover:text-white hover:border-[var(--accent)]/30 text-xs font-medium transition-all">Back</Link>
          <Link href="/construction/config" className="px-3 py-2 rounded-xl bg-white/[0.04] border border-[#2a2a4e]/50 text-[var(--text-secondary)] hover:text-white hover:border-[var(--accent)]/30 text-xs font-medium transition-all">Config</Link>
        </div>
      </div>

      {/* Day context */}
      <div className="glass-static p-5 mb-6 animate-fade-in-up">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">Site</label>
            <select value={site} onChange={(e) => setSite(e.target.value)} className={inputClass}>
              {sites.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">Date (dd.MM.yyyy.)</label>
            <input value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} />
          </div>
        </div>
        <div className="mt-4">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">Day note (applies to all lines)</label>
          <input value={dayNote} onChange={(e) => setDayNote(e.target.value)} className={inputClass} />
        </div>
      </div>

      {/* Entry Form */}
      <DailyEntryForm site={site} rows={rows} onAddLine={addLine} />

      {/* Staged Lines */}
      <div className="mt-6">
        <StagedLines site={site} rows={rows} lines={lines} onRemove={removeLine} onSave={saveAll} saving={saving} lastMessage={lastMessage} />
      </div>
    </DashboardLayout>
  );
}
