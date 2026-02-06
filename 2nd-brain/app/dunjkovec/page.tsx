'use client';

import { useEffect, useState } from 'react';
import {
  Building2, FileText, Table, PenTool, Archive,
  Calendar, CheckCircle, Clock, FolderOpen, TrendingUp,
  AlertCircle, FileSpreadsheet,
} from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

type Stats = {
  totalFiles: number;
  totalSize: number;
  byType: Record<string, number>;
  byCategory: Record<string, number>;
};
type Situacija = { name: string; approved: boolean; modified: string; size: number };
type Milestone = { date: string; event: string; icon: string };
type FolderInfo = { name: string; files: number };
type RecentFile = { name: string; path: string; type: string; modified: string; category: string };
type ProjectData = {
  project: { name: string; description: string; location: string };
  stats: Stats;
  situacije: Situacija[];
  milestones: Milestone[];
  folders: FolderInfo[];
  recentFiles: RecentFile[];
};

function formatBytes(bytes: number) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1024 / 1024).toFixed(1) + ' MB';
}

const categoryIcons: Record<string, any> = {
  document: FileText, spreadsheet: Table, drawing: PenTool, archive: Archive, other: FileText,
};
const categoryColors: Record<string, string> = {
  document: 'text-blue-400', spreadsheet: 'text-green-400', drawing: 'text-purple-400', archive: 'text-yellow-400', other: 'text-gray-400',
};

export default function DunjkovecPage() {
  const [data, setData] = useState<ProjectData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/dunjkovec')
      .then(r => r.json())
      .then(d => { if (d.error) setError(d.error); else setData(d); setLoading(false); })
      .catch(() => { setError('Failed to load project data'); setLoading(false); });
  }, []);

  if (loading) return (
    <DashboardLayout title="Dunjkovec" subtitle="PŠ Dvorana Project Hub">
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    </DashboardLayout>
  );

  if (error) return (
    <DashboardLayout title="Dunjkovec" subtitle="PŠ Dvorana Project Hub">
      <div className="glass-static p-8 text-center animate-fade-in">
        <AlertCircle size={32} className="text-red-400 mx-auto mb-3" />
        <p className="text-red-400">{error}</p>
      </div>
    </DashboardLayout>
  );

  if (!data) return null;

  const approvedCount = data.situacije.filter(s => s.approved).length;
  const pendingCount = data.situacije.filter(s => !s.approved).length;

  return (
    <DashboardLayout title={data.project.name} subtitle={`${data.project.description} • ${data.project.location}`}>
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 stagger">
        {[
          { icon: FolderOpen, label: 'Total Files', value: data.stats.totalFiles, sub: formatBytes(data.stats.totalSize), color: 'purple' },
          { icon: FileText, label: 'Documents', value: data.stats.byCategory.document || 0, color: 'blue' },
          { icon: CheckCircle, label: 'Situacije OK', value: approvedCount, sub: pendingCount > 0 ? `${pendingCount} pending` : undefined, color: 'green' },
          { icon: PenTool, label: 'DWG Drawings', value: data.stats.byType.dwg || 0, color: 'purple' },
        ].map((s, i) => {
          const Icon = s.icon;
          const colorClass = s.color === 'purple' ? 'text-purple-400 bg-purple-500/15' : s.color === 'blue' ? 'text-blue-400 bg-blue-500/15' : 'text-green-400 bg-green-500/15';
          return (
            <div key={i} className="glass p-4 animate-fade-in-up">
              <div className={`flex items-center gap-2 mb-2`}>
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${colorClass}`}><Icon size={15} /></div>
                <span className="text-[10px] uppercase tracking-wider text-gray-500 font-bold">{s.label}</span>
              </div>
              <div className="text-xl font-bold text-white">{s.value}</div>
              {s.sub && <div className="text-[10px] text-gray-600 mt-0.5">{s.sub}</div>}
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Timeline */}
        <div className="lg:col-span-2 glass-static p-5 animate-fade-in-up" style={{ animationDelay: '150ms' }}>
          <div className="flex items-center gap-2 mb-4">
            <Calendar size={16} className="text-purple-400" />
            <h3 className="text-sm font-semibold text-white">Project Timeline</h3>
          </div>
          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {data.milestones.map((m, i) => (
              <div key={i} className="flex items-center gap-3 group">
                <div className="text-xl">{m.icon}</div>
                <div className="flex-1">
                  <div className="text-xs text-white group-hover:text-purple-200 transition-colors">{m.event}</div>
                  <div className="text-[10px] text-gray-600">{m.date}</div>
                </div>
                {i === data.milestones.length - 1 && !m.event.includes('Approved') && (
                  <span className="text-[10px] bg-yellow-500/15 text-yellow-400 px-2 py-0.5 rounded-md border border-yellow-500/25 font-medium">Current</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Situacije */}
        <div className="glass-static p-5 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
          <div className="flex items-center gap-2 mb-4">
            <FileSpreadsheet size={16} className="text-blue-400" />
            <h3 className="text-sm font-semibold text-white">Situacije</h3>
          </div>
          <div className="space-y-2">
            {data.situacije.map((s, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-[var(--border-muted)] last:border-0">
                <div className="min-w-0">
                  <div className="text-xs text-white truncate max-w-[180px]">{s.name}</div>
                  <div className="text-[10px] text-gray-600">{s.modified}</div>
                </div>
                {s.approved ? (
                  <span className="flex items-center gap-1 text-[10px] text-green-400 font-medium">
                    <CheckCircle size={12} /> OK
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-[10px] text-yellow-400 font-medium">
                    <Clock size={12} /> Draft
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Folders */}
      <div className="glass-static p-5 mt-5 animate-fade-in-up" style={{ animationDelay: '250ms' }}>
        <h3 className="text-sm font-semibold text-white mb-3">Project Folders</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
          {data.folders.sort((a, b) => b.files - a.files).map((f, i) => (
            <div key={i} className="p-3 rounded-xl bg-[var(--bg-base)] border border-[var(--border-muted)] hover:border-purple-500/30 transition-colors">
              <div className="flex items-center gap-2">
                <FolderOpen size={14} className="text-gray-500" />
                <span className="text-xs text-white truncate">{f.name}</span>
              </div>
              <div className="text-[10px] text-gray-600 mt-1">{f.files} files</div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="glass-static p-5 mt-5 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp size={16} className="text-cyan-400" />
          <h3 className="text-sm font-semibold text-white">Recent Activity</h3>
        </div>
        <div className="space-y-1 max-h-64 overflow-y-auto">
          {data.recentFiles.map((f, i) => {
            const Icon = categoryIcons[f.category] || FileText;
            const color = categoryColors[f.category] || 'text-gray-400';
            return (
              <div key={i} className="flex items-center gap-3 py-1.5 group">
                <Icon size={14} className={color} />
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-white truncate group-hover:text-purple-200 transition-colors">{f.name}</div>
                  <div className="text-[10px] text-gray-600">{f.path.split('/')[0]}</div>
                </div>
                <div className="text-[10px] text-gray-600">{f.modified.slice(0, 10)}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* File Types */}
      <div className="glass-static p-5 mt-5 animate-fade-in-up" style={{ animationDelay: '350ms' }}>
        <h3 className="text-sm font-semibold text-white mb-3">File Types</h3>
        <div className="flex flex-wrap gap-2">
          {Object.entries(data.stats.byType).sort((a, b) => b[1] - a[1]).map(([type, count]) => (
            <span key={type} className="px-2.5 py-1 rounded-lg bg-[var(--bg-base)] text-[10px] text-gray-400 border border-[var(--border-muted)] font-mono">
              .{type}: {count}
            </span>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
