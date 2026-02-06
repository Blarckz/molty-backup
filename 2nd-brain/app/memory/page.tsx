'use client';

import { useEffect, useState } from 'react';
import { Plus, Save, X, Brain, Search, ChevronLeft, Tag } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { DashboardLayout } from '@/app/components/ui';

type Entry = {
  id: string;
  ts: number;
  title: string;
  content: string;
  tags?: string[];
};

export default function MemoryPage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [selected, setSelected] = useState<string>('');
  const [editing, setEditing] = useState<Entry | null>(null);
  const [search, setSearch] = useState('');
  const [showList, setShowList] = useState(true);

  useEffect(() => {
    fetch('/api/memory-entries', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        const list = d.entries || [];
        setEntries(list);
        if (!selected && list.length) setSelected(list[0].id);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = entries.filter((e) => {
    const q = search.toLowerCase();
    if (!q) return true;
    return `${e.title} ${(e.tags || []).join(' ')} ${e.content}`.toLowerCase().includes(q);
  });

  const current = entries.find((e) => e.id === selected);

  const saveEntry = async (e: Entry) => {
    await fetch('/api/memory-entries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(e),
    });
    setEntries((prev) => {
      const idx = prev.findIndex((x) => x.id === e.id);
      if (idx >= 0) { const copy = [...prev]; copy[idx] = e; return copy; }
      return [e, ...prev];
    });
    setEditing(null);
    setSelected(e.id);
  };

  const addNew = () => {
    const newE: Entry = { id: `mem-${crypto.randomUUID()}`, ts: Date.now(), title: 'New Memory', content: '', tags: [] };
    setEditing(newE);
    setShowList(false);
  };

  const selectEntry = (id: string) => { setSelected(id); setEditing(null); setShowList(false); };

  return (
    <DashboardLayout title="Memory" subtitle={`${entries.length} entries`}>
      <div className="flex flex-col md:flex-row gap-5 min-h-[70vh]">
        {/* Sidebar */}
        <aside className={`${showList ? 'flex' : 'hidden'} md:flex w-full md:w-72 flex-shrink-0 flex-col`}>
          <div className="glass-static p-4 flex flex-col flex-1 animate-fade-in-up">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Brain size={16} className="text-purple-400" />
                <span className="text-sm font-semibold text-white">Memory</span>
              </div>
              <button onClick={addNew}
                className="p-1.5 rounded-lg bg-purple-500/15 text-purple-400 hover:bg-purple-500/25 transition-colors">
                <Plus size={14} />
              </button>
            </div>

            <div className="relative mb-3">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search memories…"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-[var(--bg-base)] border border-[var(--border)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent)] outline-none transition-colors"
              />
            </div>

            <div className="flex-1 overflow-y-auto space-y-1">
              {filtered.length === 0 && <div className="text-sm p-3 text-gray-500">No memories found.</div>}
              {filtered.map((e) => {
                const active = e.id === selected;
                return (
                  <button
                    key={e.id} onClick={() => selectEntry(e.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg transition-all border-l-2 ${
                      active ? 'bg-[var(--bg-hover)] border-purple-500' : 'hover:bg-white/[.03] border-transparent'
                    }`}
                  >
                    <div className="text-xs font-medium text-white">{e.title}</div>
                    <div className="text-[10px] mt-0.5 font-mono text-gray-600">{new Date(e.ts).toLocaleDateString()}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Content */}
        <section className={`${showList ? 'hidden' : 'flex'} md:flex flex-1 flex-col`}>
          {/* Mobile back */}
          <div className="md:hidden mb-3">
            <button onClick={() => { setShowList(true); setEditing(null); }}
              className="flex items-center gap-1.5 text-xs text-purple-400">
              <ChevronLeft size={14} /> Back to list
            </button>
          </div>

          {editing ? (
            <div className="glass-static p-6 animate-fade-in-up">
              <div className="max-w-xl">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-lg font-bold text-white">Edit Memory</h2>
                  <button onClick={() => setEditing(null)} className="text-gray-500 hover:text-white transition-colors"><X size={18} /></button>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1.5">Title</label>
                    <input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                      className="w-full rounded-xl px-3 py-2.5 text-sm bg-[var(--bg-base)] border border-[var(--border)] text-white focus:border-[var(--accent)] outline-none transition-colors" />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1.5">Tags (comma-separated)</label>
                    <input value={(editing.tags || []).join(', ')}
                      onChange={(e) => setEditing({ ...editing, tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) })}
                      className="w-full rounded-xl px-3 py-2.5 text-sm bg-[var(--bg-base)] border border-[var(--border)] text-white focus:border-[var(--accent)] outline-none transition-colors" />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1.5">Content (Markdown)</label>
                    <textarea value={editing.content} onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                      rows={10}
                      className="w-full rounded-xl px-3 py-2.5 text-sm font-mono bg-[var(--bg-base)] border border-[var(--border)] text-white focus:border-[var(--accent)] outline-none transition-colors resize-none" />
                  </div>
                  <button onClick={() => saveEntry(editing)}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-500 hover:to-emerald-500 transition-all shadow-lg shadow-green-500/20">
                    <Save size={15} /> Save
                  </button>
                </div>
              </div>
            </div>
          ) : current ? (
            <div className="glass-static p-6 md:p-8 animate-fade-in-up">
              <div className="max-w-2xl">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div>
                    <h1 className="text-xl md:text-2xl font-bold text-white">{current.title}</h1>
                    <div className="mt-1.5 text-xs font-mono text-gray-600">{new Date(current.ts).toLocaleString()}</div>
                    {(current.tags || []).length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {(current.tags || []).map((t) => (
                          <span key={t} className="text-[10px] px-2 py-0.5 rounded-md bg-white/[.04] text-gray-500 flex items-center gap-1">
                            <Tag size={9} /> {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <button onClick={() => setEditing(current)}
                    className="px-3 py-1.5 text-xs rounded-lg bg-white/[.04] border border-[var(--border)] text-gray-400 hover:text-white hover:border-purple-500/30 transition-all self-start">
                    Edit
                  </button>
                </div>
                <article className="prose prose-invert prose-sm md:prose max-w-none mt-6">
                  <ReactMarkdown>{current.content}</ReactMarkdown>
                </article>
              </div>
            </div>
          ) : (
            <div className="glass-static p-8 text-center text-gray-500 animate-fade-in">Select a memory or add a new one.</div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
