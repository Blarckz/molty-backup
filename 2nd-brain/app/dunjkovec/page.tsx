'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  Building2, FileText, Table, PenTool, Archive, 
  Calendar, CheckCircle, Clock, FolderOpen, TrendingUp,
  AlertCircle, FileSpreadsheet
} from 'lucide-react';

type Stats = {
  totalFiles: number;
  totalSize: number;
  byType: Record<string, number>;
  byCategory: Record<string, number>;
};

type Situacija = {
  name: string;
  approved: boolean;
  modified: string;
  size: number;
};

type Milestone = {
  date: string;
  event: string;
  icon: string;
};

type FolderInfo = {
  name: string;
  files: number;
};

type RecentFile = {
  name: string;
  path: string;
  type: string;
  modified: string;
  category: string;
};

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
  document: FileText,
  spreadsheet: Table,
  drawing: PenTool,
  archive: Archive,
  other: FileText,
};

const categoryColors: Record<string, string> = {
  document: 'text-blue-400',
  spreadsheet: 'text-green-400',
  drawing: 'text-purple-400',
  archive: 'text-yellow-400',
  other: 'text-gray-400',
};

export default function DunjkovecPage() {
  const [data, setData] = useState<ProjectData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/dunjkovec')
      .then(r => r.json())
      .then(d => {
        if (d.error) setError(d.error);
        else setData(d);
        setLoading(false);
      })
      .catch(() => {
        setError('Failed to load project data');
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#0d1117] p-6">
        <div className="text-[#8b949e]">Loading Dunjkovec project...</div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-[#0d1117] p-6">
        <div className="text-red-400 flex items-center gap-2">
          <AlertCircle size={20} />
          {error}
        </div>
      </main>
    );
  }

  if (!data) return null;

  const approvedCount = data.situacije.filter(s => s.approved).length;
  const pendingCount = data.situacije.filter(s => !s.approved).length;

  return (
    <main className="min-h-screen bg-[#0d1117]">
      <div className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3">
              <Building2 className="text-[#58a6ff]" size={28} />
              <h1 className="text-2xl font-bold text-[#e6edf3]">{data.project.name}</h1>
            </div>
            <p className="text-[#8b949e] mt-1">{data.project.description} • {data.project.location}</p>
          </div>
          <Link href="/" className="text-sm text-[#58a6ff] hover:underline">← Back</Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard 
            icon={<FolderOpen size={18} />} 
            label="Total Files" 
            value={data.stats.totalFiles} 
            subtitle={formatBytes(data.stats.totalSize)}
          />
          <StatCard 
            icon={<FileText size={18} />} 
            label="Documents" 
            value={data.stats.byCategory.document || 0}
            color="text-blue-400"
          />
          <StatCard 
            icon={<CheckCircle size={18} />} 
            label="Situacije Approved" 
            value={approvedCount}
            subtitle={pendingCount > 0 ? `${pendingCount} pending` : undefined}
            color="text-green-400"
          />
          <StatCard 
            icon={<PenTool size={18} />} 
            label="DWG Drawings" 
            value={data.stats.byType.dwg || 0}
            color="text-purple-400"
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Timeline */}
          <div className="lg:col-span-2 rounded-lg bg-[#161b22] border border-[#21262d] overflow-hidden">
            <div className="px-4 py-3 border-b border-[#21262d] font-semibold text-[#e6edf3] flex items-center gap-2">
              <Calendar size={16} />
              Project Timeline
            </div>
            <div className="p-4 space-y-3 max-h-80 overflow-y-auto">
              {data.milestones.map((m, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="text-2xl">{m.icon}</div>
                  <div className="flex-1">
                    <div className="text-sm text-[#e6edf3]">{m.event}</div>
                    <div className="text-xs text-[#6e7681]">{m.date}</div>
                  </div>
                  {i === data.milestones.length - 1 && !m.event.includes('Approved') && (
                    <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded">Current</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Situacije */}
          <div className="rounded-lg bg-[#161b22] border border-[#21262d] overflow-hidden">
            <div className="px-4 py-3 border-b border-[#21262d] font-semibold text-[#e6edf3] flex items-center gap-2">
              <FileSpreadsheet size={16} />
              Situacije (Progress Invoices)
            </div>
            <div className="divide-y divide-[#21262d]">
              {data.situacije.map((s, i) => (
                <div key={i} className="px-4 py-3 flex items-center justify-between">
                  <div>
                    <div className="text-sm text-[#e6edf3] truncate max-w-[200px]">{s.name}</div>
                    <div className="text-xs text-[#6e7681]">{s.modified}</div>
                  </div>
                  {s.approved ? (
                    <span className="flex items-center gap-1 text-xs text-green-400">
                      <CheckCircle size={14} /> Approved
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-xs text-yellow-400">
                      <Clock size={14} /> Draft
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Folders */}
        <div className="mt-6 rounded-lg bg-[#161b22] border border-[#21262d] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#21262d] font-semibold text-[#e6edf3]">
            Project Folders
          </div>
          <div className="p-4 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {data.folders.sort((a, b) => b.files - a.files).map((f, i) => (
              <div key={i} className="p-3 rounded bg-[#0d1117] border border-[#21262d] hover:border-[#58a6ff] transition-colors">
                <div className="flex items-center gap-2">
                  <FolderOpen size={16} className="text-[#8b949e]" />
                  <span className="text-sm text-[#e6edf3] truncate">{f.name}</span>
                </div>
                <div className="text-xs text-[#6e7681] mt-1">{f.files} files</div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="mt-6 rounded-lg bg-[#161b22] border border-[#21262d] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#21262d] font-semibold text-[#e6edf3] flex items-center gap-2">
            <TrendingUp size={16} />
            Recent Activity
          </div>
          <div className="divide-y divide-[#21262d] max-h-64 overflow-y-auto">
            {data.recentFiles.map((f, i) => {
              const Icon = categoryIcons[f.category] || FileText;
              const color = categoryColors[f.category] || 'text-gray-400';
              return (
                <div key={i} className="px-4 py-2 flex items-center gap-3">
                  <Icon size={16} className={color} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-[#e6edf3] truncate">{f.name}</div>
                    <div className="text-xs text-[#6e7681]">{f.path.split('/')[0]}</div>
                  </div>
                  <div className="text-xs text-[#6e7681]">{f.modified.slice(0, 10)}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* File Type Breakdown */}
        <div className="mt-6 rounded-lg bg-[#161b22] border border-[#21262d] p-4">
          <div className="font-semibold text-[#e6edf3] mb-3">File Types</div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(data.stats.byType)
              .sort((a, b) => b[1] - a[1])
              .map(([type, count]) => (
                <span key={type} className="px-2 py-1 rounded bg-[#0d1117] text-xs text-[#8b949e]">
                  .{type}: {count}
                </span>
              ))}
          </div>
        </div>
      </div>
    </main>
  );
}

function StatCard({ icon, label, value, subtitle, color = 'text-[#8b949e]' }: {
  icon: React.ReactNode;
  label: string;
  value: number;
  subtitle?: string;
  color?: string;
}) {
  return (
    <div className="rounded-lg bg-[#161b22] border border-[#21262d] p-4">
      <div className={`flex items-center gap-2 ${color} mb-2`}>
        {icon}
        <span className="text-xs uppercase tracking-wider">{label}</span>
      </div>
      <div className="text-2xl font-semibold text-[#e6edf3]">{value}</div>
      {subtitle && <div className="text-xs text-[#6e7681] mt-1">{subtitle}</div>}
    </div>
  );
}
