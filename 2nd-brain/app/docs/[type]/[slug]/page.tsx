import { getDocuments, type DocType } from '@/lib/data';
import ReactMarkdown from 'react-markdown';
import Link from 'next/link';

export default function DocPage({ params }: { params: { type: DocType; slug: string } }) {
  const docs = getDocuments(params.type);
  const doc = docs.find((d) => d.slug === params.slug);

  if (!doc) {
    return (
      <main className="min-h-screen bg-neutral-950 text-neutral-200 p-8">
        <Link className="text-emerald-400" href="/docs">← Back</Link>
        <div className="mt-6 text-neutral-400">Not found.</div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-200 p-8">
      <header className="mb-6">
        <Link className="text-emerald-400 hover:text-emerald-300" href="/docs">← All Docs</Link>
        <h1 className="mt-4 text-3xl font-bold text-white">{doc.title || doc.slug}</h1>
        <div className="mt-2 text-sm text-neutral-500 font-mono">
          {doc.type} • {doc.date || ''}
        </div>
      </header>

      <article className="prose prose-invert max-w-none">
        <ReactMarkdown>{doc.content}</ReactMarkdown>
      </article>
    </main>
  );
}
