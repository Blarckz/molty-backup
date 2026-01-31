import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

export type DocType = 'journals' | 'sops' | 'reports' | 'tasks' | 'research' | 'business-ideas' | 'workflows' | 'business-plans';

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
const docsDir = path.join(process.cwd(), 'docs');

// New types live in docs/ folder, legacy types in content/
const docsTypes: DocType[] = ['research', 'business-ideas', 'workflows', 'business-plans', 'reports'];

export function getDocuments(type: DocType): Doc[] {
  // Determine which directory to look in
  const baseDir = docsTypes.includes(type) ? docsDir : contentDir;
  const dir = path.join(baseDir, type);
  if (!fs.existsSync(dir)) return [];

  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.md'));
  const docs: Doc[] = files.map((file) => {
    const filePath = path.join(dir, file);
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = matter(raw);
    const data = (parsed.data || {}) as DocFrontmatter;

    // Extract title from first heading if not in frontmatter
    let title = data.title;
    if (!title) {
      const match = parsed.content.match(/^#\s+(.+)$/m);
      if (match) title = match[1];
    }

    // Extract date from filename if not in frontmatter (YYYY-MM-DD pattern)
    let date = data.date;
    if (!date) {
      const dateMatch = file.match(/(\d{4}-\d{2}-\d{2})/);
      if (dateMatch) date = dateMatch[1];
    }

    return {
      slug: file.replace(/\.md$/, ''),
      title: title || file.replace(/\.md$/, ''),
      date,
      tags: Array.isArray(data.tags) ? data.tags : [],
      version: data.version,
      content: parsed.content,
      type,
    };
  });

  docs.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  return docs;
}
