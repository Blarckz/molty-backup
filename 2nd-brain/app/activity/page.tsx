'use client';

import { useEffect, useState } from 'react';
import { Activity, Search, Filter, ChevronDown, ChevronUp } from 'lucide-react';

type Item = { ts: number; kind: string; msg: string; meta?: Record<string, unknown> };

const kindColors: Record<string, string> = {
  system: '#58a6ff',
  build: '#3fb950',
  'tasks.save': '#d29922',
  'people.add': '#58a6ff',
  'people.save': '#58a6ff',
  'memory.add': '#3fb950',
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
    <main className="min-h-[calc(100vh-48px)] flex flex-col md:flex-row bg-[#0d1117]">
      {/* Sidebar - collapsible on mobile */}
      <aside className="w-full md:w-64 flex-shrink-0 border-b md:border-b-0 md:border-r border-[#21262d] bg-[#161b22]">
        <div className="p-3 border-b border-[#21262d]">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Activity size={16} className="text-[#58a6ff]" />
              <span className="text-sm font-semibold text-[#e6edf3]">Activity</span>
            </div>
            <button 
              onClick={() => setFiltersOpen(!filtersOpen)}
              className="md:hidden p-1 rounded text-[#6e7681]"
            >
              {filtersOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>
          </div>

          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6e7681]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search…"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-md bg-[#0d1117] border border-[#30363d] text-[#e6edf3] placeholder-[#6e7681] focus:border-[#58a6ff] outline-none"
            />
          </div>
        </div>

        {/* Filters - hidden on mobile unless expanded */}
        <div className={`${filtersOpen ? 'block' : 'hidden'} md:block p-3`}>
          <div className="flex items-center gap-2 mb-2">
            <Filter size={12} className="text-[#6e7681]" />
            <span className="text-xs text-[#6e7681]">Filter by kind</span>
          </div>
          <div className="flex flex-wrap gap-1 md:flex-col md:space-y-1 md:gap-0">
            <button
              onClick={() => { setKindFilter('all'); setFiltersOpen(false); }}
              className={`px-2 py-1.5 rounded text-xs transition-colors ${
                kindFilter === 'all' ? 'bg-[#21262d] text-[#e6edf3]' : 'text-[#6e7681] hover:text-[#8b949e]'
              }`}
            >
              All
            </button>
            {kinds.map((k) => (
              <button
                key={k}
                onClick={() => { setKindFilter(k); setFiltersOpen(false); }}
                className={`px-2 py-1.5 rounded text-xs transition-colors flex items-center gap-2 ${
                  kindFilter === k ? 'bg-[#21262d] text-[#e6edf3]' : 'text-[#6e7681] hover:text-[#8b949e]'
                }`}
              >
                <span className="w-2 h-2 rounded-full" style={{ background: kindColors[k] || '#6e7681' }} />
                {k}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main */}
      <section className="flex-1 overflow-y-auto p-3 md:p-6">
        <div className="max-w-3xl space-y-2">
          {filtered.length === 0 && <div className="text-sm p-4 text-[#6e7681]">No activity yet.</div>}
          {filtered.slice().reverse().map((it, i) => (
            <div key={i} className="rounded-lg p-3 md:p-4 flex items-start gap-3 md:gap-4 bg-[#161b22] border border-[#21262d]">
              <span className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ background: kindColors[it.kind] || '#6e7681' }} />
              <div className="flex-1 min-w-0">
                <div className="text-sm text-[#e6edf3] break-words">{it.msg}</div>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <span className="text-xs font-mono text-[#6e7681]">{new Date(it.ts).toLocaleString()}</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-[#21262d] text-[#6e7681]">{it.kind}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
