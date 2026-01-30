import { NextResponse } from 'next/server';
import { readdirSync, statSync, existsSync } from 'fs';
import { join } from 'path';

const PROJECT_DIR = '/tmp/dunjkovec';

interface FileInfo {
  name: string;
  path: string;
  type: string;
  size: number;
  modified: string;
  category: string;
}

function scanDir(dir: string, basePath = ''): FileInfo[] {
  const files: FileInfo[] = [];
  
  try {
    const items = readdirSync(dir);
    for (const item of items) {
      if (item.startsWith('.') || item.startsWith('~')) continue;
      
      const fullPath = join(dir, item);
      const relativePath = join(basePath, item);
      const stat = statSync(fullPath);
      
      if (stat.isDirectory()) {
        files.push(...scanDir(fullPath, relativePath));
      } else {
        const ext = item.split('.').pop()?.toLowerCase() || '';
        let category = 'other';
        
        if (['pdf'].includes(ext)) category = 'document';
        else if (['xlsx', 'xls'].includes(ext)) category = 'spreadsheet';
        else if (['dwg', 'dxf'].includes(ext)) category = 'drawing';
        else if (['7z', 'zip', 'rar'].includes(ext)) category = 'archive';
        
        files.push({
          name: item,
          path: relativePath,
          type: ext,
          size: stat.size,
          modified: stat.mtime.toISOString(),
          category,
        });
      }
    }
  } catch (e) {}
  
  return files;
}

export async function GET() {
  if (!existsSync(PROJECT_DIR)) {
    return NextResponse.json({ error: 'Project not loaded. Upload Dunjkovec.zip first.' }, { status: 404 });
  }
  
  const allFiles = scanDir(PROJECT_DIR);
  
  // Group by folder
  const folders: Record<string, FileInfo[]> = {};
  for (const file of allFiles) {
    const folder = file.path.split('/')[0] || 'root';
    if (!folders[folder]) folders[folder] = [];
    folders[folder].push(file);
  }
  
  // Timeline (sorted by date)
  const timeline = allFiles
    .filter(f => f.category !== 'archive')
    .sort((a, b) => new Date(a.modified).getTime() - new Date(b.modified).getTime())
    .map(f => ({
      date: f.modified.slice(0, 10),
      name: f.name,
      folder: f.path.split('/')[0],
      type: f.type,
    }));
  
  // Situacije
  const situacije = allFiles
    .filter(f => f.path.includes('Situacije') && f.type === 'xlsx')
    .map(f => ({
      name: f.name,
      approved: f.name.includes('OVJERENO'),
      modified: f.modified.slice(0, 10),
      size: f.size,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
  
  // Stats
  const stats = {
    totalFiles: allFiles.length,
    totalSize: allFiles.reduce((sum, f) => sum + f.size, 0),
    byType: {} as Record<string, number>,
    byCategory: {} as Record<string, number>,
  };
  
  for (const f of allFiles) {
    stats.byType[f.type] = (stats.byType[f.type] || 0) + 1;
    stats.byCategory[f.category] = (stats.byCategory[f.category] || 0) + 1;
  }
  
  // Key milestones from timeline
  const milestones = [
    { date: '2024-10-01', event: 'Building Permit Issued', icon: '📋' },
    { date: '2025-03-04', event: 'Main Project Completed', icon: '📐' },
    { date: '2025-04-01', event: 'Bank Guarantee Secured', icon: '🏦' },
    { date: '2025-08-20', event: 'Construction Started', icon: '🏗️' },
    { date: '2025-10-20', event: '1st Situacija Approved', icon: '✅' },
    { date: '2025-11-20', event: '2nd Situacija Approved', icon: '✅' },
    { date: '2026-01-13', event: '3rd Situacija Approved', icon: '✅' },
    { date: '2026-01-19', event: '4th Situacija Draft', icon: '📝' },
  ];

  return NextResponse.json({
    ok: true,
    project: {
      name: 'Dvorana PŠ Dunjkovec',
      description: 'Primary School Sports Hall',
      location: 'Dunjkovec, Croatia',
    },
    stats,
    situacije,
    milestones,
    folders: Object.keys(folders).map(k => ({ name: k, files: folders[k].length })),
    timeline: timeline.slice(-50), // Last 50 activities
    recentFiles: allFiles
      .sort((a, b) => new Date(b.modified).getTime() - new Date(a.modified).getTime())
      .slice(0, 20),
  });
}
