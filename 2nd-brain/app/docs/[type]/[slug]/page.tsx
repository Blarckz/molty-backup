import { getDocuments, type DocType } from '@/lib/data';
import ReactMarkdown from 'react-markdown';
import Link from 'next/link';
import { DocPageLayout } from './DocPageLayout';

const typeColors: Record<string, string> = {
  journals: '#3b82f6',
  sops: '#22c55e',
  reports: '#f59e0b',
  tasks: '#ef4444',
  research: '#8b5cf6',
  'business-ideas': '#ec4899',
  workflows: '#06b6d4',
  'business-plans': '#f97316',
};

export default function DocPage({ params }: { params: { type: DocType; slug: string } }) {
  const docs = getDocuments(params.type);
  const doc = docs.find((d) => d.slug === params.slug);

  if (!doc) {
    return (
      <DocPageLayout title="Document" subtitle="Not found">
        <div className="max-w-3xl mx-auto">
          <Link className="text-purple-400 hover:text-purple-300 text-sm flex items-center gap-1" href="/docs">← Back to Docs</Link>
          <div className="mt-8 glass-static p-8 text-center text-gray-500">Document not found.</div>
        </div>
      </DocPageLayout>
    );
  }

  const color = typeColors[doc.type] || '#8b5cf6';

  return (
    <DocPageLayout title={doc.title || doc.slug} subtitle={`${doc.type} • ${doc.date || ''}`}>
      <div className="max-w-3xl mx-auto">
        <header className="mb-6 animate-fade-in-up">
          <Link className="text-purple-400 hover:text-purple-300 text-sm flex items-center gap-1 mb-4" href="/docs">← All Docs</Link>

          <div className="flex items-center gap-2 mb-2">
            <span
              className="text-[10px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wider"
              style={{ background: `${color}22`, color }}
            >{doc.type}</span>
          </div>

          <h1 className="text-2xl md:text-3xl font-bold text-white">{doc.title || doc.slug}</h1>
          <div className="mt-1.5 text-xs font-mono text-gray-600">{doc.type} • {doc.date || ''}</div>
        </header>

        <div className="glass-static p-6 md:p-8 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
          <article className="prose prose-invert max-w-none">
            <ReactMarkdown>{doc.content}</ReactMarkdown>
          </article>
        </div>
      </div>
    </DocPageLayout>
  );
}
