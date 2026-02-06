'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Calendar,
  FileText,
  ChevronRight,
  Building2,
  BarChart3,
  DollarSign,
} from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

/* ═══════════════════════════════════════════════════
   TYPES
   ═══════════════════════════════════════════════════ */
type Project = {
  name: string;
  entries: number;
  naplativo: number;
  costs: number;
  profit: number;
  margin: number;
  lastEntry: string;
  days: { date: string; profit: number }[];
};

/* ═══════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════ */
function money(n: number) {
  return Number.isFinite(n)
    ? n.toLocaleString('hr-HR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : '—';
}

function pct(n: number) {
  return Number.isFinite(n) ? n.toFixed(1) + '%' : '—';
}

/* ═══════════════════════════════════════════════════
   PROJECT CARD — glass morphism
   ═══════════════════════════════════════════════════ */
function ProjectCard({ project }: { project: Project }) {
  const isProfit = project.profit >= 0;
  const marginColor =
    project.margin >= 15
      ? 'text-green-400'
      : project.margin >= 0
        ? 'text-orange-400'
        : 'text-red-400';
  const marginBg =
    project.margin >= 15
      ? 'bg-green-500/15 border-green-500/30'
      : project.margin >= 0
        ? 'bg-orange-500/15 border-orange-500/30'
        : 'bg-red-500/15 border-red-500/30';

  // Mini sparkline
  const sparkData = [...project.days].reverse();
  const maxAbs = Math.max(...sparkData.map((d) => Math.abs(d.profit)), 1);

  return (
    <div className="glass-card-glow p-5 group cursor-pointer">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="min-w-0">
          <h2 className="text-[15px] font-bold text-white tracking-tight group-hover:text-green-200 transition-colors truncate">
            {project.name}
          </h2>
          <div className="flex items-center gap-3 mt-1.5 text-[11px] text-gray-500">
            <span className="flex items-center gap-1">
              <FileText size={11} className="text-gray-600" />
              {project.entries} entries
            </span>
            <span className="flex items-center gap-1">
              <Calendar size={11} className="text-gray-600" />
              {project.lastEntry || '—'}
            </span>
          </div>
        </div>
        <div
          className={`flex items-center gap-1.5 text-base font-bold ${marginColor} px-2.5 py-1 rounded-lg border ${marginBg}`}
        >
          {isProfit ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
          {pct(project.margin)}
        </div>
      </div>

      {/* Stats — three columns */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-gray-600 mb-1">
            Naplativo
          </div>
          <div className="text-sm font-mono font-semibold text-white">{money(project.naplativo)}</div>
        </div>
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-gray-600 mb-1">
            Costs
          </div>
          <div className="text-sm font-mono font-semibold text-orange-400">
            {money(project.costs)}
          </div>
        </div>
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-gray-600 mb-1">
            Profit
          </div>
          <div
            className={`text-sm font-mono font-semibold ${isProfit ? 'text-green-400' : 'text-red-400'}`}
          >
            {money(project.profit)}
          </div>
        </div>
      </div>

      {/* Sparkline */}
      {sparkData.length > 0 && (
        <div className="pt-3 border-t border-[#2a2a4e]/30">
          <div className="text-[10px] text-gray-600 font-medium mb-2">
            Last {sparkData.length} days
          </div>
          <div className="flex items-end gap-[3px] h-8">
            {sparkData.map((d, i) => {
              const h = (Math.abs(d.profit) / maxAbs) * 24 + 4;
              const color =
                d.profit >= 0
                  ? 'bg-green-500/80 shadow-sm shadow-green-500/20'
                  : 'bg-red-500/80 shadow-sm shadow-red-500/20';
              return (
                <div
                  key={i}
                  className={`flex-1 rounded-sm ${color} transition-all duration-200 hover:opacity-80`}
                  style={{ height: h }}
                  title={`${d.date}: ${money(d.profit)}`}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   PAGE
   ═══════════════════════════════════════════════════ */
export default function ProjectsPage() {
  const [projects, setProjects] = useState<Record<string, Project>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/construction-projects', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        setProjects(d.projects || {});
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Projects" subtitle="Construction Sites">
        <div className="flex items-center justify-center h-[60vh]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-gray-500">Loading projects…</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const projectList = Object.values(projects).sort((a, b) => b.naplativo - a.naplativo);

  // Aggregate stats
  const totalNaplativo = projectList.reduce((s, p) => s + p.naplativo, 0);
  const totalCosts = projectList.reduce((s, p) => s + p.costs, 0);
  const totalProfit = projectList.reduce((s, p) => s + p.profit, 0);
  const avgMargin = projectList.length
    ? projectList.reduce((s, p) => s + p.margin, 0) / projectList.length
    : 0;

  return (
    <DashboardLayout title="Projects" subtitle="Construction Sites">
      {/* ── Breadcrumb ── */}
      <div className="flex items-center gap-2 text-gray-500 text-xs mb-5 animate-fade-in">
        <Link href="/dashboard" className="hover:text-green-400 transition-colors">
          Dashboard
        </Link>
        <ChevronRight size={12} />
        <Link href="/construction" className="hover:text-green-400 transition-colors">
          Construction
        </Link>
        <ChevronRight size={12} />
        <span className="text-gray-400">Projects</span>
      </div>

      {/* ── Summary Stats ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6 stagger-children">
        <div className="glass-card p-4 animate-fade-in-up">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-blue-500/15 flex items-center justify-center">
              <Building2 size={14} className="text-blue-400" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
              Active Sites
            </span>
          </div>
          <div className="text-lg font-bold text-white">{projectList.length}</div>
        </div>

        <div className="glass-card p-4 animate-fade-in-up">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-green-500/15 flex items-center justify-center">
              <DollarSign size={14} className="text-green-400" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
              Total Revenue
            </span>
          </div>
          <div className="text-lg font-bold text-white">€{money(totalNaplativo)}</div>
        </div>

        <div className="glass-card p-4 animate-fade-in-up">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-green-500/15 flex items-center justify-center">
              <TrendingUp size={14} className="text-green-400" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
              Total Profit
            </span>
          </div>
          <div className={`text-lg font-bold ${totalProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            €{money(totalProfit)}
          </div>
        </div>

        <div className="glass-card p-4 animate-fade-in-up">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-orange-500/15 flex items-center justify-center">
              <BarChart3 size={14} className="text-orange-400" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
              Avg Margin
            </span>
          </div>
          <div
            className={`text-lg font-bold ${
              avgMargin >= 15
                ? 'text-green-400'
                : avgMargin >= 0
                  ? 'text-orange-400'
                  : 'text-red-400'
            }`}
          >
            {pct(avgMargin)}
          </div>
        </div>
      </div>

      {/* ── Project Cards Grid ── */}
      <div className="grid gap-4 md:grid-cols-2 stagger-children">
        {projectList.map((project) => (
          <div key={project.name} className="animate-fade-in-up">
            <ProjectCard project={project} />
          </div>
        ))}
      </div>

      {projectList.length === 0 && (
        <div className="glass-card p-12 text-center animate-fade-in-up">
          <Building2 size={48} className="mx-auto mb-4 text-gray-600" />
          <p className="text-gray-400 font-medium">No projects found</p>
          <p className="text-sm text-gray-600 mt-1">
            Add sites in{' '}
            <Link href="/construction/config" className="text-blue-400 hover:text-blue-300 transition-colors">
              Config
            </Link>
            .
          </p>
        </div>
      )}
    </DashboardLayout>
  );
}
