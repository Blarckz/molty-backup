'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Building2, Users, FileText, TrendingUp, AlertCircle, ChevronRight, Calendar } from 'lucide-react';

type Project = {
  id: string;
  name: string;
  shortCode: string;
  client?: string;
  location?: string;
  type: string;
  status: string;
  budget?: number;
  spent?: number;
  notes?: string;
};

type Stats = {
  totalProjects: number;
  activeProjects: number;
  totalContractors: number;
  totalCostItems: number;
};

function money(n?: number) {
  if (!n) return '—';
  return new Intl.NumberFormat('hr-HR', { style: 'currency', currency: 'EUR' }).format(n);
}

function statusColor(status: string) {
  switch (status) {
    case 'active': return 'bg-green-500/20 text-green-400';
    case 'planning': return 'bg-blue-500/20 text-blue-400';
    case 'paused': return 'bg-yellow-500/20 text-yellow-400';
    case 'complete': return 'bg-gray-500/20 text-gray-400';
    default: return 'bg-gray-500/20 text-gray-400';
  }
}

export default function ConstructionERPPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/construction')
      .then(r => r.json())
      .then(data => {
        setStats(data.stats);
        setProjects(data.projects || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#0d1117] p-6">
        <div className="text-[#8b949e]">Loading...</div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0d1117]">
      <div className="p-4 md:p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-white">Construction ERP</h1>
            <p className="text-sm text-[#8b949e] mt-1">Project & cost tracking</p>
          </div>
          <div className="flex gap-2">
            <Link href="/construction/erp/schedule" className="flex items-center gap-2 px-4 py-2 bg-[#21262d] hover:bg-[#30363d] text-white rounded-lg text-sm font-medium">
              <Calendar size={16} />
              Schedule
            </Link>
            <button className="flex items-center gap-2 px-4 py-2 bg-[#238636] hover:bg-[#2ea043] text-white rounded-lg text-sm font-medium">
              <Plus size={16} />
              New Project
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard 
            icon={<Building2 size={18} />} 
            label="Projects" 
            value={stats?.activeProjects || 0}
            subtitle={`${stats?.totalProjects || 0} total`}
          />
          <StatCard 
            icon={<Users size={18} />} 
            label="Contractors" 
            value={stats?.totalContractors || 0}
          />
          <StatCard 
            icon={<FileText size={18} />} 
            label="Cost Items" 
            value={stats?.totalCostItems || 0}
          />
          <StatCard 
            icon={<TrendingUp size={18} />} 
            label="This Week" 
            value={0}
            subtitle="entries"
          />
        </div>

        {/* Projects Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map(project => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>

        {projects.length === 0 && (
          <div className="text-center py-12 text-[#8b949e]">
            <Building2 size={48} className="mx-auto mb-4 opacity-50" />
            <p>No projects yet</p>
            <p className="text-sm mt-1">Add a project to get started</p>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-8 p-4 rounded-lg bg-[#161b22] border border-[#21262d]">
          <h2 className="text-sm font-semibold text-white mb-3">Daily Operations</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            <QuickAction label="Daily Log" desc="Site diary & records" href="/construction/erp/daily-log" />
            <QuickAction label="Field Reports" desc="Document progress" href="/construction/erp/field-reports" />
            <QuickAction label="Inspections" desc="QC checklists" href="/construction/erp/inspections" />
            <QuickAction label="Alerts" desc="Action items" href="/construction/erp/alerts" />
          </div>
          
          <h2 className="text-sm font-semibold text-white mb-3 mt-6">Project Management</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            <QuickAction label="Change Orders" desc="Scope changes" href="/construction/erp/change-orders" />
            <QuickAction label="Punch List" desc="Close-out items" href="/construction/erp/punch-list" />
            <QuickAction label="Documents" desc="Files & contracts" href="/construction/erp/documents" />
            <QuickAction label="Schedule" desc="MS Project import" href="/construction/erp/schedule" />
          </div>
          
          <h2 className="text-sm font-semibold text-white mb-3 mt-6">Finance & Resources</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <QuickAction label="Financial Dashboard" desc="Budget & costs" href="/construction/erp/financial" />
            <QuickAction label="Contractors" desc="Performance tracking" href="/construction/erp/contractors/performance" />
            <QuickAction label="Import Troškovnik" desc="Upload Excel/PDF" href="/construction/erp/parser" />
            <QuickAction label="Project Details" desc="Edit project info" href="/construction/erp/dnj" />
          </div>
        </div>
      </div>
    </main>
  );
}

function StatCard({ icon, label, value, subtitle }: { 
  icon: React.ReactNode; 
  label: string; 
  value: number; 
  subtitle?: string 
}) {
  return (
    <div className="rounded-lg bg-[#161b22] border border-[#21262d] p-4">
      <div className="flex items-center gap-2 text-[#8b949e] mb-2">
        {icon}
        <span className="text-xs uppercase tracking-wider">{label}</span>
      </div>
      <div className="text-2xl font-semibold text-white">{value}</div>
      {subtitle && <div className="text-xs text-[#6e7681] mt-1">{subtitle}</div>}
    </div>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const progress = project.budget && project.spent 
    ? Math.round((project.spent / project.budget) * 100)
    : null;

  return (
    <Link href={`/construction/erp/${project.id}`} className="rounded-lg bg-[#161b22] border border-[#21262d] p-4 hover:border-[#30363d] transition cursor-pointer block">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono bg-[#21262d] px-2 py-0.5 rounded text-[#8b949e]">
              {project.shortCode}
            </span>
            <span className={`text-xs px-2 py-0.5 rounded ${statusColor(project.status)}`}>
              {project.status}
            </span>
          </div>
          <h3 className="text-sm font-medium text-white mt-2">{project.name}</h3>
          {project.location && (
            <p className="text-xs text-[#6e7681] mt-1">{project.location}</p>
          )}
        </div>
        <ChevronRight size={16} className="text-[#6e7681]" />
      </div>

      {project.budget && (
        <div className="mt-3">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-[#8b949e]">Budget</span>
            <span className="text-white">{money(project.budget)}</span>
          </div>
          {progress !== null && (
            <div className="w-full h-1.5 bg-[#21262d] rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full ${progress > 90 ? 'bg-red-500' : progress > 70 ? 'bg-yellow-500' : 'bg-green-500'}`}
                style={{ width: `${Math.min(progress, 100)}%` }}
              />
            </div>
          )}
        </div>
      )}

      {project.notes && (
        <div className="mt-3 flex items-start gap-2 p-2 rounded bg-[#21262d]/50">
          <AlertCircle size={14} className="text-yellow-500 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-[#8b949e]">{project.notes}</p>
        </div>
      )}
    </Link>
  );
}

function QuickAction({ label, desc, href }: { label: string; desc: string; href?: string }) {
  const content = (
    <>
      <div className="text-sm text-white">{label}</div>
      <div className="text-xs text-[#6e7681] mt-0.5">{desc}</div>
    </>
  );

  if (href) {
    return (
      <Link href={href} className="p-3 rounded-lg bg-[#21262d] hover:bg-[#30363d] transition text-left block">
        {content}
      </Link>
    );
  }

  return (
    <button className="p-3 rounded-lg bg-[#21262d] hover:bg-[#30363d] transition text-left">
      {content}
    </button>
  );
}
