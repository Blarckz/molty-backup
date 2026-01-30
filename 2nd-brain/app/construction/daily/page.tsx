'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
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

  return (
    <main className="min-h-[calc(100vh-48px)] bg-[#0d1117]">
      <div className="p-6 max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-[#e6edf3]">Construction • Daily Entry</h1>
            <div className="text-sm text-[#8b949e] mt-1">
              One day → multiple lines. Sheets are storage; dashboard is the product.
            </div>
          </div>
          <div className="flex gap-2">
            <Link className="px-3 py-2 rounded-lg border border-[#30363d] text-[#8b949e] hover:text-[#e6edf3]" href="/construction">Back</Link>
            <Link className="px-3 py-2 rounded-lg border border-[#30363d] text-[#8b949e] hover:text-[#e6edf3]" href="/construction/config">Config</Link>
          </div>
        </div>

        {/* Day context */}
        <div className="rounded-lg bg-[#161b22] border border-[#21262d] p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs mb-1 text-[#6e7681]">Site</label>
              <select
                value={site}
                onChange={(e) => setSite(e.target.value)}
                className="w-full rounded-md px-3 py-2 text-sm bg-[#0d1117] border border-[#30363d] text-[#e6edf3]"
              >
                {sites.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs mb-1 text-[#6e7681]">Date (dd.MM.yyyy.)</label>
              <input
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-md px-3 py-2 text-sm bg-[#0d1117] border border-[#30363d] text-[#e6edf3]"
              />
            </div>
          </div>
          <div className="mt-4">
            <label className="block text-xs mb-1 text-[#6e7681]">Day note (applies to all lines)</label>
            <input
              value={dayNote}
              onChange={(e) => setDayNote(e.target.value)}
              className="w-full rounded-md px-3 py-2 text-sm bg-[#0d1117] border border-[#30363d] text-[#e6edf3]"
            />
          </div>
        </div>

        {/* Entry Form */}
        <DailyEntryForm site={site} rows={rows} onAddLine={addLine} />

        {/* Staged Lines */}
        <div className="mt-6">
          <StagedLines
            site={site}
            rows={rows}
            lines={lines}
            onRemove={removeLine}
            onSave={saveAll}
            saving={saving}
            lastMessage={lastMessage}
          />
        </div>
      </div>
    </main>
  );
}
