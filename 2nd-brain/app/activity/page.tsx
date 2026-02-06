'use client';

import { useEffect, useState } from 'react';
import { Activity, Search, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

type Item = { ts: number; kind: string; msg: string; meta?: Record<string, unknown> };

const kindColors: Record<string, string> = {
  system: '#8b5cf6',
  build: '#22c55e',
  'tasks.save': '#f59e0b',
  'people.add': '#3b82f6',
  'people.save': '#3b82f6',
  'memory.add': '#22c55e',
  event: '#6e7681',
};

export default function ActivityPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [search, setSearch] = useState('');
  const [kindFilter, setKindFilter] = useState<string>('all');
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    const tick = async () => {
      const res = await fetch('/api/activity', { cache: 'no-store' });
      const data = await res.json();
      setItems((data.items || []) as Item[]);
    };
    tick();
    const id = setInterval(tick, 4000);
    return () => clearInterval(id);
  }, []);

  const kinds = [...new Set(items.map((i) => i.kind))].sort();

  const filtered = items.filter((it) => {
    if (kindFilter !== 'all' && it.kind !== kindFilter) return false;
    if (!search) return true;
    return `${it.msg} ${it.kind}`.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <DashboardLayout title="Activity" subtitle="System event log">
      <div className="flex flex-col md:flex-row gap-5 min-h-[70vh]">
        {/* Sidebar filters */}
        <aside className="w-full md:w-64 flex-shrink-0">
          <div className="glass-static p-4 animate-fade-in-up">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Activity size={16} className="text-purple-400" />
                <span className="text-sm font-semibold text-white">Filters</span>
              </div>
              <button onClick={() => setFiltersOpen(!filtersOpen)} className="md:hidden p-1 rounded text-gray-500">
                {filtersOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>
            </div>

            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search…"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-[var(--bg-base)] border border-[var(--border)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent)] outline-none transition-colors"
              />
            </div>

            <div className={`${filtersOpen ? 'block' : 'hidden'} md:block mt-3`}>
              <div className="flex items-center gap-2 mb-2">
                <Filter size={12} className="text-gray-500" />
                <span className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Kind</span>
              </div>
              <div className="flex flex-wrap gap-1.5 md:flex-col md:gap-1">
                <button
                  onClick={() => { setKindFilter('all'); setFiltersOpen(false); }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                    kindFilter === 'all'
                      ? 'bg-purple-500/15 text-purple-400 border border-purple-500/30'
                      : 'text-gray-500 hover:text-gray-300 border border-transparent'
                  }`}
                >All</button>
                {kinds.map((k) => (
                  <button
                    key={k}
                    onClick={() => { setKindFilter(k); setFiltersOpen(false); }}
                    className={`px-2.5 py-1.5 rounded-lg text-xs transition-colors flex items-center gap-2 ${
                      kindFilter === k
                        ? 'bg-purple-500/15 text-purple-400 border border-purple-500/30'
                        : 'text-gray-500 hover:text-gray-300 border border-transparent'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full" style={{ background: kindColors[k] || '#6e7681' }} />
                    {k}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Event list */}
        <section className="flex-1 space-y-2 stagger">
          {filtered.length === 0 && (
            <div className="glass-static p-8 text-center text-sm text-gray-500 animate-fade-in">No activity yet.</div>
          )}
          {filtered.slice().reverse().map((it, i) => (
            <div key={i} className="glass p-4 flex items-start gap-3 animate-fade-in-up">
              <span className="w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ring-2 ring-[var(--bg-base)]" style={{ background: kindColors[it.kind] || '#6e7681' }} />
              <div className="flex-1 min-w-0">
                <div className="text-sm text-white break-words">{it.msg}</div>
                <div className="flex flex-wrap items-center gap-2 mt-1.5">
                  <span className="text-[10px] font-mono text-gray-600">{new Date(it.ts).toLocaleString()}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-white/[.04] text-gray-500 font-medium">{it.kind}</span>
                </div>
              </div>
            </div>
          ))}
        </section>
      </div>
    </DashboardLayout>
  );
}
