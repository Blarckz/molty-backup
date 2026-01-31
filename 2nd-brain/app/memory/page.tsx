'use client';

import { useEffect, useState } from 'react';
import { Plus, Save, X, Brain, Search, ChevronLeft } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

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
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = e;
        return copy;
      }
      return [e, ...prev];
    });
    setEditing(null);
    setSelected(e.id);
  };

  const addNew = () => {
    const newE: Entry = {
      id: `mem-${crypto.randomUUID()}`,
      ts: Date.now(),
      title: 'New Memory',
      content: '',
      tags: [],
    };
    setEditing(newE);
    setShowList(false);
  };

  const selectEntry = (id: string) => {
    setSelected(id);
    setEditing(null);
    setShowList(false);
  };

  return (
    <main className="min-h-[calc(100vh-48px)] flex flex-col md:flex-row bg-[#0d1117]">
      {/* Sidebar */}
      <aside className={`${showList ? 'flex' : 'hidden'} md:flex w-full md:w-72 flex-shrink-0 border-r border-[#21262d] bg-[#161b22] flex-col`}>
        <div className="p-3 border-b border-[#21262d]">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Brain size={16} className="text-[#58a6ff]" />
              <span className="text-sm font-semibold text-[#e6edf3]">Memory</span>
            </div>
            <button
              onClick={addNew}
              className="p-1.5 rounded bg-[#388bfd26] text-[#58a6ff] hover:bg-[#388bfd40]"
            >
              <Plus size={14} />
            </button>
          </div>

          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6e7681]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search memories…"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-md bg-[#0d1117] border border-[#30363d] text-[#e6edf3] placeholder-[#6e7681] focus:border-[#58a6ff] outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {filtered.length === 0 && <div className="text-sm p-3 text-[#6e7681]">No memories found.</div>}
          {filtered.map((e) => {
            const active = e.id === selected;
            return (
              <button
                key={e.id}
                onClick={() => selectEntry(e.id)}
                className={`w-full text-left px-3 py-2.5 rounded-md mb-1 transition-colors ${
                  active ? 'bg-[#21262d] border-l-2 border-[#58a6ff]' : 'hover:bg-[#21262d]/50 border-l-2 border-transparent'
                }`}
              >
                <div className="text-sm font-medium text-[#e6edf3]">{e.title}</div>
                <div className="text-xs mt-0.5 font-mono text-[#6e7681]">{new Date(e.ts).toLocaleDateString()}</div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main */}
      <section className={`${showList ? 'hidden' : 'flex'} md:flex flex-1 flex-col overflow-y-auto`}>
        {/* Mobile back button */}
        <div className="md:hidden p-3 border-b border-[#21262d] bg-[#161b22]">
          <button 
            onClick={() => { setShowList(true); setEditing(null); }}
            className="flex items-center gap-2 text-sm text-[#58a6ff]"
          >
            <ChevronLeft size={16} />
            Back to list
          </button>
        </div>

        <div className="flex-1 p-4 md:p-8">
          {editing ? (
            <div className="max-w-xl">
              <div className="flex items-center justify-between mb-4 md:mb-6">
                <h2 className="text-lg md:text-xl font-bold text-[#e6edf3]">Edit Memory</h2>
                <button onClick={() => setEditing(null)} className="text-[#6e7681] hover:text-[#e6edf3]">
                  <X size={20} />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs mb-1 text-[#6e7681]">Title</label>
                  <input
                    value={editing.title}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    className="w-full rounded-md px-3 py-2 text-sm bg-[#0d1117] border border-[#30363d] text-[#e6edf3] focus:border-[#58a6ff] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1 text-[#6e7681]">Tags (comma-separated)</label>
                  <input
                    value={(editing.tags || []).join(', ')}
                    onChange={(e) => setEditing({ ...editing, tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) })}
                    className="w-full rounded-md px-3 py-2 text-sm bg-[#0d1117] border border-[#30363d] text-[#e6edf3] focus:border-[#58a6ff] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1 text-[#6e7681]">Content (Markdown)</label>
                  <textarea
                    value={editing.content}
                    onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                    rows={10}
                    className="w-full rounded-md px-3 py-2 text-sm font-mono bg-[#0d1117] border border-[#30363d] text-[#e6edf3] focus:border-[#58a6ff] outline-none"
                  />
                </div>
                <button
                  onClick={() => saveEntry(editing)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm bg-[#3fb950] text-white hover:bg-[#2ea043]"
                >
                  <Save size={16} /> Save
                </button>
              </div>
            </div>
          ) : current ? (
            <div className="max-w-2xl">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <h1 className="text-xl md:text-3xl font-bold text-[#e6edf3]">{current.title}</h1>
                  <div className="mt-2 text-sm font-mono text-[#6e7681]">{new Date(current.ts).toLocaleString()}</div>
                  {(current.tags || []).length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(current.tags || []).map((t) => (
                        <span key={t} className="text-xs px-2 py-1 rounded bg-[#21262d] text-[#8b949e]">#{t}</span>
                      ))}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => setEditing(current)}
                  className="px-3 py-1.5 text-sm rounded-md bg-[#21262d] border border-[#30363d] text-[#8b949e] hover:text-[#e6edf3] hover:border-[#8b949e] self-start"
                >
                  Edit
                </button>
              </div>

              <article className="prose prose-invert prose-sm md:prose max-w-none mt-6 md:mt-8">
                <ReactMarkdown>{current.content}</ReactMarkdown>
              </article>
            </div>
          ) : (
            <div className="text-[#6e7681]">Select a memory or add a new one.</div>
          )}
        </div>
      </section>
    </main>
  );
}
