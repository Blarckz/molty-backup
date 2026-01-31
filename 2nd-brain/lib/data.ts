import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

export type DocType = 'journals' | 'sops' | 'reports' | 'tasks';

export type DocFrontmatter = {
  title?: string;
  date?: string;
  tags?: string[];
  version?: string;
};

export type Doc = DocFrontmatter & {
  slug: string;
  content: string;
  type: DocType;
};

const contentDir = path.join(process.cwd(), 'content');

export function getDocuments(type: DocType): Doc[] {
  const dir = path.join(contentDir, type);
  if (!fs.existsSync(dir)) return [];

  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md'));
  const docs: Doc[] = files.map((file) => {
    const filePath = path.join(dir, file);
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = matter(raw);
    const data = (parsed.data || {}) as DocFrontmatter;

    return {
      slug: file.replace(/\.md$/, ''),
      title: data.title,
      date: data.date,
      tags: Array.isArray(data.tags) ? data.tags : [],
      version: data.version,
      content: parsed.content,
      type,
    };
  });

  docs.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  return docs;
}
