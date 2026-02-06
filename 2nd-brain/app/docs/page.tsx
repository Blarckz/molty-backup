'use client';

import { useEffect, useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { FileText, Search, ChevronLeft, Tag } from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

type DocType = 'journals' | 'sops' | 'reports' | 'tasks' | 'research' | 'business-ideas' | 'workflows' | 'business-plans';

type Doc = {
  slug: string;
  type: DocType;
  title?: string;
  date?: string;
  tags?: string[];
  version?: string;
  content: string;
};

const typeColors: Record<DocType, string> = {
  journals: '#3b82f6',
  sops: '#22c55e',
  reports: '#f59e0b',
  tasks: '#ef4444',
  research: '#8b5cf6',
  'business-ideas': '#ec4899',
  workflows: '#06b6d4',
  'business-plans': '#f97316',
};

export default function DocsPage() {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | DocType>('all');
  const [tagFilter, setTagFilter] = useState<string>('all');
  const [selected, setSelected] = useState<string>('');
  const [showList, setShowList] = useState(true);

  useEffect(() => {
    (async () => {
      const res = await fetch('/api/docs', { cache: 'no-store' });
      const data = await res.json();
      const allDocs = ((data as { docs?: Doc[] }).docs || []) as Doc[];
      allDocs.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
      setDocs(allDocs);
      if (!selected && allDocs.length) setSelected(`${allDocs[0].type}:${allDocs[0].slug}`);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tags = useMemo(() => {
    const s = new Set<string>();
    docs.forEach((d) => (d.tags || []).forEach((t) => s.add(String(t))));
    return Array.from(s).sort((a, b) => a.localeCompare(b));
  }, [docs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return docs.filter((d) => {
      if (typeFilter !== 'all' && d.type !== typeFilter) return false;
      if (tagFilter !== 'all' && !(d.tags || []).includes(tagFilter)) return false;
      if (!q) return true;
      const hay = `${d.title || ''} ${d.slug} ${(d.tags || []).join(' ')} ${d.content || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [docs, query, typeFilter, tagFilter]);

  const selectedDoc = useMemo(() => {
    const [t, s] = selected.split(':');
    return docs.find((d) => d.type === (t as DocType) && d.slug === s);
  }, [docs, selected]);

  const selectDoc = (key: string) => { setSelected(key); setShowList(false); };

  return (
    <DashboardLayout title="Documents" subtitle={`${docs.length} docs`}>
      <div className="flex flex-col md:flex-row gap-5 min-h-[70vh]">
        {/* Sidebar */}
        <aside className={`${showList ? 'flex' : 'hidden'} md:flex w-full md:w-72 flex-shrink-0 flex-col`}>
          <div className="glass-static p-4 flex flex-col flex-1 animate-fade-in-up">
            {/* Search */}
            <div className="relative mb-3">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search documents…"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-[var(--bg-base)] border border-[var(--border)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent)] outline-none transition-colors"
              />
            </div>

            {/* Type filter */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              {(['all', 'business-plans', 'research', 'business-ideas', 'workflows', 'journals', 'sops', 'reports', 'tasks'] as const).map((k) => (
                <button
                  key={k}
                  onClick={() => setTypeFilter(k as DocType | 'all')}
                  className={`text-[10px] px-2 py-1 rounded-lg capitalize transition-colors border font-medium ${
                    typeFilter === k
                      ? 'bg-purple-500/15 text-purple-400 border-purple-500/30'
                      : 'bg-white/[.02] text-gray-500 border-transparent hover:text-gray-300'
                  }`}
                >{k}</button>
              ))}
            </div>

            {/* Tag filter */}
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                <button
                  onClick={() => setTagFilter('all')}
                  className={`text-[10px] px-2 py-1 rounded-lg transition-colors border font-medium ${
                    tagFilter === 'all'
                      ? 'bg-green-500/15 text-green-400 border-green-500/30'
                      : 'bg-white/[.02] text-gray-600 border-transparent hover:text-gray-400'
                  }`}
                >all tags</button>
                {tags.slice(0, 8).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTagFilter(t)}
                    className={`text-[10px] px-2 py-1 rounded-lg transition-colors border font-medium ${
                      tagFilter === t
                        ? 'bg-green-500/15 text-green-400 border-green-500/30'
                        : 'bg-white/[.02] text-gray-600 border-transparent hover:text-gray-400'
                    }`}
                  >{t}</button>
                ))}
              </div>
            )}

            {/* Doc list */}
            <div className="flex-1 overflow-y-auto space-y-1">
              {filtered.length === 0 && <div className="text-sm p-3 text-gray-500">No documents found.</div>}
              {filtered.map((d) => {
                const key = `${d.type}:${d.slug}`;
                const active = key === selected;
                return (
                  <button
                    key={key}
                    onClick={() => selectDoc(key)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg flex items-start gap-2.5 transition-all ${
                      active ? 'bg-[var(--bg-hover)] border-l-2' : 'hover:bg-white/[.03] border-l-2 border-transparent'
                    }`}
                    style={{ borderLeftColor: active ? typeColors[d.type] : 'transparent' }}
                  >
                    <FileText size={14} className="mt-0.5 flex-shrink-0" style={{ color: typeColors[d.type] }} />
                    <div className="min-w-0">
                      <div className="text-xs font-medium truncate text-white">{d.title || d.slug}</div>
                      <div className="text-[10px] mt-0.5 font-mono text-gray-600">{d.date || d.type}</div>
                    </div>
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
            <button onClick={() => setShowList(true)} className="flex items-center gap-1.5 text-xs text-purple-400">
              <ChevronLeft size={14} /> Back to list
            </button>
          </div>

          {!selectedDoc ? (
            <div className="glass-static p-8 text-center text-gray-500 animate-fade-in">Select a document from the sidebar.</div>
          ) : (
            <div className="glass-static p-6 md:p-8 animate-fade-in-up">
              <div className="max-w-3xl">
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className="text-[10px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wider"
                    style={{ background: `${typeColors[selectedDoc.type]}22`, color: typeColors[selectedDoc.type] }}
                  >{selectedDoc.type}</span>
                  {selectedDoc.version && (
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-white/[.04] text-gray-500 font-mono">v{selectedDoc.version}</span>
                  )}
                </div>

                <h1 className="text-xl md:text-2xl font-bold text-white">{selectedDoc.title || selectedDoc.slug}</h1>
                <div className="mt-1.5 text-xs font-mono text-gray-600">{selectedDoc.date || ''}</div>

                {(selectedDoc.tags || []).length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(selectedDoc.tags || []).map((t) => (
                      <span key={t} className="text-[10px] px-2 py-0.5 rounded-md bg-white/[.04] text-gray-500 flex items-center gap-1">
                        <Tag size={9} /> {t}
                      </span>
                    ))}
                  </div>
                )}

                <article className="prose prose-invert prose-sm md:prose max-w-none mt-6">
                  <ReactMarkdown>{selectedDoc.content}</ReactMarkdown>
                </article>
              </div>
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
