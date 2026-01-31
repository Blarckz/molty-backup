'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Plus, Settings, TrendingUp, TrendingDown, Calendar, FolderOpen } from 'lucide-react';

type DayData = {
  date: string;
  naplativo: number;
  mat: number;
  labor: number;
  profit: number;
  rows: number;
};

type HistoryData = {
  days: number;
  totals: { naplativo: number; mat: number; labor: number; profit: number; rows: number };
  history: DayData[];
  sites: string[];
};

type CalendarEvent = {
  id: string;
  summary: string;
  start: string;
  end: string;
  location?: string;
};

function money(n: number) {
  return Number.isFinite(n) ? n.toFixed(2) : '—';
}

function pct(n: number) {
  return Number.isFinite(n) ? n.toFixed(1) + '%' : '—';
}

export default function ConstructionDashboard() {
  const [data, setData] = useState<HistoryData | null>(null);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/construction-history?days=14', { cache: 'no-store' }).then((r) => r.json()),
      fetch('/api/calendar?hours=48', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({ events: [] })),
    ]).then(([histData, calData]) => {
      setData(histData);
      setEvents(calData.events || []);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <main className="min-h-[calc(100vh-48px)] bg-[#0d1117] p-4 md:p-6">
        <div className="text-[#8b949e]">Loading…</div>
      </main>
    );
  }

  const totals = data?.totals || { naplativo: 0, mat: 0, labor: 0, profit: 0, rows: 0 };
  const history = data?.history || [];
  const margin = totals.naplativo > 0 ? (totals.profit / totals.naplativo) * 100 : 0;

  const sparkData = [...history].reverse().map((d) => d.profit);
  const maxAbs = Math.max(...sparkData.map(Math.abs), 1);

  return (
    <main className="min-h-[calc(100vh-48px)] bg-[#0d1117]">
      <div className="p-3 md:p-6 max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 md:mb-6">
          <div>
            <h1 className="text-lg md:text-xl font-semibold text-[#e6edf3]">Construction</h1>
            <div className="text-xs md:text-sm text-[#8b949e] mt-1">Daily tracking • {data?.sites?.length || 0} sites</div>
          </div>
          <div className="flex gap-2">
            <Link
              href="/construction/daily"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#238636] text-white hover:bg-[#2ea043] text-sm font-medium"
            >
              <Plus size={16} />
              <span className="hidden sm:inline">Daily Entry</span>
              <span className="sm:hidden">Add</span>
            </Link>
            <Link
              href="/construction/projects"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#30363d] text-[#8b949e] hover:text-[#e6edf3] text-sm"
            >
              <FolderOpen size={16} />
              <span className="hidden sm:inline">Projects</span>
            </Link>
            <Link
              href="/construction/config"
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#30363d] text-[#8b949e] hover:text-[#e6edf3] text-sm"
            >
              <Settings size={16} />
            </Link>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 md:gap-4 mb-4 md:mb-6">
          <SummaryCard label="Naplativo" value={totals.naplativo} subtitle={`${totals.rows} entries`} />
          <SummaryCard label="Material" value={totals.mat} tone="cost" />
          <SummaryCard label="Labor" value={totals.labor} tone="cost" />
          <SummaryCard label="Profit" value={totals.profit} tone={totals.profit >= 0 ? 'good' : 'bad'} />
          <div className="col-span-2 md:col-span-1 rounded-lg bg-[#161b22] border border-[#21262d] p-3 md:p-4">
            <div className="text-xs uppercase tracking-wider text-[#6e7681]">Margin</div>
            <div className={`mt-1 text-xl md:text-2xl font-semibold ${margin >= 15 ? 'text-[#3fb950]' : margin >= 0 ? 'text-[#f0883e]' : 'text-[#f85149]'}`}>
              {pct(margin)}
            </div>
            <div className="mt-2 flex items-end gap-[2px] h-6">
              {sparkData.map((v, i) => {
                const h = Math.abs(v) / maxAbs * 20 + 4;
                const color = v >= 0 ? 'bg-[#3fb950]' : 'bg-[#f85149]';
                return <div key={i} className={`w-2 rounded-sm ${color}`} style={{ height: h }} />;
              })}
            </div>
          </div>
        </div>

        {/* Week-over-Week Trend */}
        <WeekTrend history={history} />

        {/* Calendar Section */}
        {events.length > 0 && (
          <div className="rounded-lg bg-[#161b22] border border-[#21262d] mb-4 md:mb-6 overflow-hidden">
            <div className="px-3 md:px-4 py-2 md:py-3 border-b border-[#21262d] flex items-center gap-2">
              <Calendar size={16} className="text-[#8b949e]" />
              <span className="font-semibold text-sm md:text-base text-[#e6edf3]">Next 48h</span>
            </div>
            <div className="divide-y divide-[#21262d]">
              {events.slice(0, 5).map((e) => (
                <div key={e.id} className="px-3 md:px-4 py-2 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                  <div className="text-xs font-mono text-[#8b949e] sm:w-32">
                    {new Date(e.start).toLocaleString('hr-HR', { weekday: 'short', hour: '2-digit', minute: '2-digit' })}
                  </div>
                  <div className="text-sm text-[#e6edf3]">{e.summary}</div>
                  {e.location && <div className="text-xs text-[#6e7681]">📍 {e.location}</div>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Daily History */}
        <div className="rounded-lg bg-[#161b22] border border-[#21262d] overflow-hidden">
          <div className="px-3 md:px-4 py-2 md:py-3 border-b border-[#21262d] flex items-center justify-between">
            <div className="font-semibold text-sm md:text-base text-[#e6edf3]">Last {history.length} days</div>
            <div className="text-xs text-[#6e7681]">Newest first</div>
          </div>

          <div className="divide-y divide-[#21262d]">
            {history.length === 0 && (
              <div className="p-4 md:p-6 text-center text-[#8b949e]">
                No entries yet.{' '}
                <Link href="/construction/daily" className="text-[#58a6ff] hover:underline">
                  Add your first daily entry →
                </Link>
              </div>
            )}

            {history.map((day) => {
              const dayMargin = day.naplativo > 0 ? (day.profit / day.naplativo) * 100 : 0;
              return (
                <div key={day.date} className="px-3 md:px-4 py-2 md:py-3 hover:bg-[#21262d]/30">
                  {/* Mobile layout */}
                  <div className="md:hidden">
                    <div className="flex items-center justify-between mb-2">
                      <div className="text-sm font-mono text-[#e6edf3]">{day.date}</div>
                      <div className={`text-sm font-mono flex items-center gap-1 ${day.profit >= 0 ? 'text-[#3fb950]' : 'text-[#f85149]'}`}>
                        {day.profit >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                        {money(day.profit)}
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs text-[#6e7681]">
                      <span>{day.rows} items • {money(day.naplativo)}</span>
                      <span>{pct(dayMargin)} margin</span>
                    </div>
                  </div>
                  
                  {/* Desktop layout */}
                  <div className="hidden md:flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="text-sm font-mono text-[#e6edf3] w-24">{day.date}</div>
                      <div className="text-xs text-[#6e7681]">{day.rows} items</div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <div className="text-xs text-[#6e7681]">Naplativo</div>
                        <div className="text-sm font-mono text-[#e6edf3]">{money(day.naplativo)}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-[#6e7681]">Costs</div>
                        <div className="text-sm font-mono text-[#f0883e]">{money(day.mat + day.labor)}</div>
                      </div>
                      <div className="text-right min-w-[80px]">
                        <div className="text-xs text-[#6e7681]">Profit</div>
                        <div className={`text-sm font-mono flex items-center justify-end gap-1 ${day.profit >= 0 ? 'text-[#3fb950]' : 'text-[#f85149]'}`}>
                          {day.profit >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                          {money(day.profit)}
                        </div>
                      </div>
                      <div className="text-right w-16">
                        <div className="text-xs text-[#6e7681]">Margin</div>
                        <div className={`text-sm font-mono ${dayMargin >= 15 ? 'text-[#3fb950]' : dayMargin >= 0 ? 'text-[#f0883e]' : 'text-[#f85149]'}`}>
                          {pct(dayMargin)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </main>
  );
}

function SummaryCard({
  label,
  value,
  subtitle,
  tone,
}: {
  label: string;
  value: number;
  subtitle?: string;
  tone?: 'good' | 'bad' | 'cost';
}) {
  const color =
    tone === 'good' ? 'text-[#3fb950]' : tone === 'bad' ? 'text-[#f85149]' : tone === 'cost' ? 'text-[#f0883e]' : 'text-[#e6edf3]';

  return (
    <div className="rounded-lg bg-[#161b22] border border-[#21262d] p-3 md:p-4">
      <div className="text-xs uppercase tracking-wider text-[#6e7681]">{label}</div>
      <div className={`mt-1 text-lg md:text-2xl font-semibold ${color}`}>{money(value)}</div>
      {subtitle && <div className="mt-1 text-xs text-[#6e7681]">{subtitle}</div>}
    </div>
  );
}

function WeekTrend({ history }: { history: DayData[] }) {
  // Split into this week (first 7 days) and last week (next 7 days)
  const thisWeek = history.slice(0, 7);
  const lastWeek = history.slice(7, 14);

  if (thisWeek.length === 0) return null;

  const sumWeek = (days: DayData[]) => days.reduce(
    (acc, d) => ({
      naplativo: acc.naplativo + d.naplativo,
      mat: acc.mat + d.mat,
      labor: acc.labor + d.labor,
      profit: acc.profit + d.profit,
      rows: acc.rows + d.rows,
    }),
    { naplativo: 0, mat: 0, labor: 0, profit: 0, rows: 0 }
  );

  const thisWeekTotals = sumWeek(thisWeek);
  const lastWeekTotals = sumWeek(lastWeek);

  const calcChange = (curr: number, prev: number) => {
    if (prev === 0) return curr > 0 ? 100 : 0;
    return ((curr - prev) / Math.abs(prev)) * 100;
  };

  const metrics = [
    { label: 'Revenue', curr: thisWeekTotals.naplativo, prev: lastWeekTotals.naplativo, goodUp: true },
    { label: 'Costs', curr: thisWeekTotals.mat + thisWeekTotals.labor, prev: lastWeekTotals.mat + lastWeekTotals.labor, goodUp: false },
    { label: 'Profit', curr: thisWeekTotals.profit, prev: lastWeekTotals.profit, goodUp: true },
    { label: 'Entries', curr: thisWeekTotals.rows, prev: lastWeekTotals.rows, goodUp: true },
  ];

  return (
    <div className="rounded-lg bg-[#161b22] border border-[#21262d] mb-4 md:mb-6 overflow-hidden">
      <div className="px-3 md:px-4 py-2 md:py-3 border-b border-[#21262d] flex items-center gap-2">
        <TrendingUp size={16} className="text-[#8b949e]" />
        <span className="font-semibold text-sm md:text-base text-[#e6edf3]">Week-over-Week</span>
        <span className="text-xs text-[#6e7681] ml-auto">Last 7 days vs previous 7</span>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-[#21262d]">
        {metrics.map((m) => {
          const change = calcChange(m.curr, m.prev);
          const isUp = change > 0;
          const isGood = m.goodUp ? isUp : !isUp;
          const colorClass = change === 0 ? 'text-[#8b949e]' : isGood ? 'text-[#3fb950]' : 'text-[#f85149]';
          
          return (
            <div key={m.label} className="p-3 md:p-4">
              <div className="text-xs uppercase tracking-wider text-[#6e7681]">{m.label}</div>
              <div className="mt-1 text-lg md:text-xl font-semibold text-[#e6edf3]">
                {m.label === 'Entries' ? m.curr : money(m.curr)}
              </div>
              <div className={`mt-1 text-xs flex items-center gap-1 ${colorClass}`}>
                {isUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                {change >= 0 ? '+' : ''}{change.toFixed(1)}%
                <span className="text-[#6e7681] ml-1">vs last week</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
