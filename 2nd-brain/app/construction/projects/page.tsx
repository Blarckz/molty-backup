'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowLeft, TrendingUp, TrendingDown, Calendar, FileText } from 'lucide-react';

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

function money(n: number) {
  return Number.isFinite(n) ? n.toLocaleString('hr-HR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—';
}

function pct(n: number) {
  return Number.isFinite(n) ? n.toFixed(1) + '%' : '—';
}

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
      <main className="min-h-[calc(100vh-48px)] bg-[#0d1117] p-6">
        <div className="text-[#8b949e]">Loading projects…</div>
      </main>
    );
  }

  const projectList = Object.values(projects).sort((a, b) => b.naplativo - a.naplativo);

  return (
    <main className="min-h-[calc(100vh-48px)] bg-[#0d1117]">
      <div className="p-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link href="/construction" className="text-[#8b949e] hover:text-[#e6edf3]">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-[#e6edf3]">Projects</h1>
            <div className="text-sm text-[#8b949e]">{projectList.length} active sites</div>
          </div>
        </div>

        {/* Project Cards */}
        <div className="grid gap-4 md:grid-cols-2">
          {projectList.map((project) => (
            <ProjectCard key={project.name} project={project} />
          ))}
        </div>

        {projectList.length === 0 && (
          <div className="text-center text-[#8b949e] py-12">
            No projects found. Add sites in{' '}
            <Link href="/construction/config" className="text-[#58a6ff] hover:underline">
              Config
            </Link>
            .
          </div>
        )}
      </div>
    </main>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const isProfit = project.profit >= 0;
  const marginColor = project.margin >= 15 ? 'text-[#3fb950]' : project.margin >= 0 ? 'text-[#f0883e]' : 'text-[#f85149]';

  // Mini sparkline
  const sparkData = [...project.days].reverse();
  const maxAbs = Math.max(...sparkData.map((d) => Math.abs(d.profit)), 1);

  return (
    <div className="rounded-lg bg-[#161b22] border border-[#21262d] p-5 hover:border-[#30363d] transition-colors">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-[#e6edf3]">{project.name}</h2>
          <div className="flex items-center gap-3 mt-1 text-xs text-[#6e7681]">
            <span className="flex items-center gap-1">
              <FileText size={12} />
              {project.entries} entries
            </span>
            <span className="flex items-center gap-1">
              <Calendar size={12} />
              Last: {project.lastEntry || '—'}
            </span>
          </div>
        </div>
        <div className={`flex items-center gap-1 text-lg font-semibold ${marginColor}`}>
          {isProfit ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
          {pct(project.margin)}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div>
          <div className="text-xs text-[#6e7681] uppercase">Naplativo</div>
          <div className="text-sm font-mono text-[#e6edf3]">{money(project.naplativo)}</div>
        </div>
        <div>
          <div className="text-xs text-[#6e7681] uppercase">Costs</div>
          <div className="text-sm font-mono text-[#f0883e]">{money(project.costs)}</div>
        </div>
        <div>
          <div className="text-xs text-[#6e7681] uppercase">Profit</div>
          <div className={`text-sm font-mono ${isProfit ? 'text-[#3fb950]' : 'text-[#f85149]'}`}>
            {money(project.profit)}
          </div>
        </div>
      </div>

      {/* Sparkline */}
      {sparkData.length > 0 && (
        <div className="pt-3 border-t border-[#21262d]">
          <div className="text-xs text-[#6e7681] mb-2">Last {sparkData.length} days</div>
          <div className="flex items-end gap-1 h-8">
            {sparkData.map((d, i) => {
              const h = (Math.abs(d.profit) / maxAbs) * 24 + 4;
              const color = d.profit >= 0 ? 'bg-[#3fb950]' : 'bg-[#f85149]';
              return (
                <div
                  key={i}
                  className={`flex-1 rounded-sm ${color}`}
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
