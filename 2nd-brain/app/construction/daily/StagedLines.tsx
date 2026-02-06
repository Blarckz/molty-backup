'use client';

import { useMemo } from 'react';
import type { Line } from './DailyEntryForm';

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

function money(n: number) {
  return Number.isFinite(n) ? n.toFixed(2) : '—';
}

type Props = {
  site: string;
  rows: ConfigRow[];
  lines: Line[];
  onRemove: (id: string) => void;
  onSave: () => void;
  saving: boolean;
  lastMessage: string;
};

export function StagedLines({ site, rows, lines, onRemove, onSave, saving, lastMessage }: Props) {
  const findCfg = (ln: Line) =>
    rows.find((r) => r.site === site && r.category === ln.category && r.item === ln.item) || null;

  const lineMoney = (ln: Line) => {
    const cfg = findCfg(ln);
    const sell = cfg?.sell_price_per_unit ?? 0;
    const matPer = cfg?.material_cost_per_unit ?? 0;
    const hourly = cfg?.default_hourly_rate ?? 0;

    const naplativo = ln.qty * sell;
    const trosakMat = ln.qty * matPer;
    const net = naplativo - trosakMat;
    const ukupnoSati = ln.hoursMode === 'totalHours' ? ln.totalHours : ln.people * ln.hours;
    const trosakSati = ukupnoSati * hourly;
    const bruto = net - trosakSati;

    return { naplativo, trosakMat, trosakSati, bruto };
  };

  const totals = useMemo(() => {
    return lines.reduce(
      (acc, ln) => {
        const m = lineMoney(ln);
        acc.naplativo += m.naplativo;
        acc.mat += m.trosakMat;
        acc.labor += m.trosakSati;
        acc.profit += m.bruto;
        return acc;
      },
      { naplativo: 0, mat: 0, labor: 0, profit: 0 }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines, site, rows]);

  return (
    <div className="glass-card p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="text-sm font-semibold text-white">Today&apos;s lines ({lines.length})</div>
        <button
          disabled={saving || lines.length === 0}
          onClick={onSave}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
            saving || lines.length === 0
              ? 'bg-white/[0.05] text-gray-500 cursor-not-allowed'
              : 'bg-green-500 text-white hover:bg-green-600'
          }`}
        >
          {saving ? 'Saving…' : 'Save all lines'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2">
        {lines.map((l) => {
          const m = lineMoney(l);
          const profitGood = m.bruto >= 0;
          return (
            <div key={l.id} className="rounded-xl bg-white/[0.03] border border-[#2a2a4e]/60 p-3 flex items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="text-sm text-white truncate">{l.category} • {l.item}</div>
                <div className="mt-1 text-xs text-gray-500 font-mono">
                  qty:{l.qty} • {l.hoursMode === 'totalHours' ? `totalHours:${l.totalHours}` : `people:${l.people} • hours:${l.hours}`}
                  {l.note ? ` • note:${l.note}` : ''}
                </div>
                <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-2">
                  <Mini label="+ naplativo" value={m.naplativo} tone="neutral" />
                  <Mini label="- mat" value={m.trosakMat} tone="bad" />
                  <Mini label="- labor" value={m.trosakSati} tone="bad" />
                  <Mini label="= profit" value={m.bruto} tone={profitGood ? 'good' : 'bad'} />
                </div>
              </div>
              <button
                onClick={() => onRemove(l.id)}
                className="text-xs px-2 py-1 rounded-lg border border-[#2a2a4e]/60 text-gray-400 hover:text-white hover:border-red-500/40 transition-all"
              >
                Remove
              </button>
            </div>
          );
        })}
        {lines.length === 0 && <div className="text-sm text-gray-500">No lines yet. Add the first one above.</div>}
      </div>

      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat label="Total naplativo" value={totals.naplativo} />
        <Stat label="Total mat" value={totals.mat} />
        <Stat label="Total labor" value={totals.labor} />
        <Stat label="Total profit" value={totals.profit} accent={totals.profit >= 0 ? 'good' : 'bad'} />
      </div>

      {lastMessage && <div className="mt-3 text-sm text-gray-400">{lastMessage}</div>}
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

function Mini({ label, value, tone }: { label: string; value: number; tone: 'good' | 'bad' | 'neutral' }) {
  const color = tone === 'good' ? 'text-green-400' : tone === 'bad' ? 'text-red-400' : 'text-gray-400';
  return (
    <div className="rounded-lg bg-white/[0.03] border border-[#2a2a4e]/40 p-2">
      <div className="text-[10px] uppercase tracking-wider text-gray-500">{label}</div>
      <div className={`text-xs font-mono ${color}`}>{money(value)}</div>
    </div>
  );
}
