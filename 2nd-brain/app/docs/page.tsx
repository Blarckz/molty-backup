'use client';

import { useEffect, useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { FileText, Search, ChevronLeft } from 'lucide-react';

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
  journals: '#58a6ff',
  sops: '#3fb950',
  reports: '#d29922',
  tasks: '#f85149',
  research: '#a371f7',
  'business-ideas': '#f778ba',
  workflows: '#79c0ff',
  'business-plans': '#ffa657',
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

  const selectDoc = (key: string) => {
    setSelected(key);
    setShowList(false); // On mobile, switch to doc view
  };

  return (
    <main className="min-h-[calc(100vh-48px)] flex flex-col md:flex-row bg-[#0d1117]">
      {/* Sidebar / Doc List */}
      <aside className={`${showList ? 'flex' : 'hidden'} md:flex w-full md:w-72 flex-shrink-0 border-r border-[#21262d] bg-[#161b22] flex-col`}>
        <div className="p-3 border-b border-[#21262d]">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6e7681]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search documents…"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-md bg-[#0d1117] border border-[#30363d] text-[#e6edf3] placeholder-[#6e7681] focus:border-[#58a6ff] outline-none"
            />
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {(['all', 'business-plans', 'research', 'business-ideas', 'workflows', 'journals', 'sops', 'reports', 'tasks'] as const).map((k) => (
              <button
                key={k}
                onClick={() => setTypeFilter(k as DocType | 'all')}
                className={`text-xs px-2 py-1 rounded-md capitalize transition-colors border ${
                  typeFilter === k 
                    ? 'bg-[#388bfd26] text-[#58a6ff] border-[#58a6ff]' 
                    : 'bg-[#21262d] text-[#8b949e] border-[#30363d] hover:border-[#8b949e]'
                }`}
              >
                {k}
              </button>
            ))}
          </div>

          {tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              <button
                onClick={() => setTagFilter('all')}
                className={`text-xs px-2 py-1 rounded-md transition-colors border ${
                  tagFilter === 'all' 
                    ? 'bg-[#23863626] text-[#3fb950] border-[#3fb950]' 
                    : 'bg-[#21262d] text-[#6e7681] border-transparent hover:text-[#8b949e]'
                }`}
              >
                all tags
              </button>
              {tags.slice(0, 8).map((t) => (
                <button
                  key={t}
                  onClick={() => setTagFilter(t)}
                  className={`text-xs px-2 py-1 rounded-md transition-colors border ${
                    tagFilter === t 
                      ? 'bg-[#23863626] text-[#3fb950] border-[#3fb950]' 
                      : 'bg-[#21262d] text-[#6e7681] border-transparent hover:text-[#8b949e]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {filtered.length === 0 && (
            <div className="text-sm p-3 text-[#6e7681]">No documents found.</div>
          )}
          {filtered.map((d) => {
            const key = `${d.type}:${d.slug}`;
            const active = key === selected;
            return (
              <button
                key={key}
                onClick={() => selectDoc(key)}
                className={`w-full text-left px-3 py-2.5 rounded-md mb-1 flex items-start gap-3 transition-colors ${
                  active ? 'bg-[#21262d]' : 'hover:bg-[#21262d]/50'
                }`}
                style={{ borderLeft: `2px solid ${active ? typeColors[d.type] : 'transparent'}` }}
              >
                <FileText size={14} className="mt-0.5 flex-shrink-0" style={{ color: typeColors[d.type] }} />
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate text-[#e6edf3]">{d.title || d.slug}</div>
                  <div className="text-xs mt-0.5 font-mono text-[#6e7681]">{d.date || d.type}</div>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main content */}
      <section className={`${showList ? 'hidden' : 'flex'} md:flex flex-1 flex-col overflow-y-auto`}>
        {/* Mobile back button */}
        <div className="md:hidden p-3 border-b border-[#21262d] bg-[#161b22]">
          <button 
            onClick={() => setShowList(true)}
            className="flex items-center gap-2 text-sm text-[#58a6ff]"
          >
            <ChevronLeft size={16} />
            Back to list
          </button>
        </div>

        <div className="flex-1 p-4 md:p-8">
          {!selectedDoc ? (
            <div className="text-[#6e7681]">Select a document from the sidebar.</div>
          ) : (
            <div className="max-w-3xl">
              <div className="flex items-center gap-2 mb-2">
                <span 
                  className="text-xs px-2 py-0.5 rounded-full font-medium uppercase"
                  style={{ background: `${typeColors[selectedDoc.type]}22`, color: typeColors[selectedDoc.type] }}
                >
                  {selectedDoc.type}
                </span>
                {selectedDoc.version && (
                  <span className="text-xs px-2 py-0.5 rounded bg-[#21262d] text-[#6e7681]">v{selectedDoc.version}</span>
                )}
              </div>

              <h1 className="text-xl md:text-3xl font-bold text-[#e6edf3]">{selectedDoc.title || selectedDoc.slug}</h1>
              <div className="mt-2 text-sm font-mono text-[#6e7681]">{selectedDoc.date || ''}</div>

              {(selectedDoc.tags || []).length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {(selectedDoc.tags || []).map((t) => (
                    <span key={t} className="text-xs px-2 py-1 rounded bg-[#21262d] text-[#8b949e]">#{t}</span>
                  ))}
                </div>
              )}

              <article className="prose prose-invert prose-sm md:prose max-w-none mt-6 md:mt-8">
                <ReactMarkdown>{selectedDoc.content}</ReactMarkdown>
              </article>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
