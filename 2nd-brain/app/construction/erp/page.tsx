'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Building2,
  Users,
  FileText,
  TrendingUp,
  AlertCircle,
  ChevronRight,
  Calendar,
  ClipboardList,
  FileCheck,
  ShieldCheck,
  Bell,
  RefreshCw,
  ListChecks,
  FolderOpen,
  CalendarDays,
  DollarSign,
  Hammer,
  Upload,
  Settings,
} from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

/* ═══════════════════════════════════════════════════
   TYPES
   ═══════════════════════════════════════════════════ */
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

/* ═══════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════ */
function money(n?: number) {
  if (!n) return '—';
  return new Intl.NumberFormat('hr-HR', { style: 'currency', currency: 'EUR' }).format(n);
}

function statusConfig(status: string) {
  switch (status) {
    case 'active':
      return {
        bg: 'bg-green-500/15',
        text: 'text-green-400',
        border: 'border-green-500/30',
        dot: 'bg-green-500',
        glow: 'shadow-green-500/20',
      };
    case 'planning':
      return {
        bg: 'bg-blue-500/15',
        text: 'text-blue-400',
        border: 'border-blue-500/30',
        dot: 'bg-blue-500',
        glow: 'shadow-blue-500/20',
      };
    case 'paused':
      return {
        bg: 'bg-orange-500/15',
        text: 'text-orange-400',
        border: 'border-orange-500/30',
        dot: 'bg-orange-500',
        glow: 'shadow-orange-500/20',
      };
    case 'complete':
      return {
        bg: 'bg-gray-500/15',
        text: 'text-gray-400',
        border: 'border-gray-500/30',
        dot: 'bg-gray-500',
        glow: 'shadow-gray-500/20',
      };
    default:
      return {
        bg: 'bg-gray-500/15',
        text: 'text-gray-400',
        border: 'border-gray-500/30',
        dot: 'bg-gray-500',
        glow: 'shadow-gray-500/20',
      };
  }
}

/* ═══════════════════════════════════════════════════
   STAT CARD — glass morphism
   ═══════════════════════════════════════════════════ */
function StatCard({
  icon,
  iconColor,
  label,
  value,
  subtitle,
}: {
  icon: React.ReactNode;
  iconColor: string;
  label: string;
  value: number;
  subtitle?: string;
}) {
  return (
    <div className="glass-card p-4 animate-fade-in-up">
      <div className="flex items-center gap-2 mb-2">
        <div className={`w-8 h-8 rounded-lg ${iconColor} flex items-center justify-center`}>
          {icon}
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
          {label}
        </span>
      </div>
      <div className="text-2xl font-bold text-white">{value}</div>
      {subtitle && <div className="text-[11px] text-gray-600 mt-0.5">{subtitle}</div>}
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   PROJECT CARD — glass morphism
   ═══════════════════════════════════════════════════ */
function ProjectCard({ project }: { project: Project }) {
  const progress =
    project.budget && project.spent
      ? Math.round((project.spent / project.budget) * 100)
      : null;
  const sc = statusConfig(project.status);

  const progressColor =
    progress !== null
      ? progress > 90
        ? 'bg-red-500 shadow-red-500/30'
        : progress > 70
          ? 'bg-orange-500 shadow-orange-500/30'
          : 'bg-green-500 shadow-green-500/30'
      : '';

  return (
    <Link
      href={`/construction/erp/${project.id}`}
      className="glass-card-glow p-5 block group cursor-pointer"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] font-bold font-mono text-blue-400/80 bg-blue-500/10 px-2 py-0.5 rounded-md">
              {project.shortCode}
            </span>
            <span
              className={`flex items-center gap-1.5 text-[10px] font-bold uppercase px-2 py-0.5 rounded-md border ${sc.bg} ${sc.text} ${sc.border}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${sc.dot} shadow-sm ${sc.glow}`} />
              {project.status}
            </span>
          </div>
          <h3 className="text-sm font-semibold text-white group-hover:text-green-200 transition-colors">
            {project.name}
          </h3>
          {project.location && (
            <p className="text-[11px] text-gray-500 mt-0.5">{project.location}</p>
          )}
        </div>
        <ChevronRight
          size={16}
          className="text-gray-600 group-hover:text-green-400 transition-colors shrink-0 mt-1"
        />
      </div>

      {project.budget && (
        <div className="mt-3">
          <div className="flex justify-between text-[11px] mb-1.5">
            <span className="text-gray-500">Budget</span>
            <span className="text-white font-mono font-medium">{money(project.budget)}</span>
          </div>
          {progress !== null && (
            <div className="w-full h-1.5 bg-[#1a1a2e] rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${progressColor} shadow-sm transition-all duration-500`}
                style={{ width: `${Math.min(progress, 100)}%` }}
              />
            </div>
          )}
          {progress !== null && (
            <div className="text-[10px] text-gray-600 mt-1 text-right font-mono">{progress}%</div>
          )}
        </div>
      )}

      {project.notes && (
        <div className="mt-3 flex items-start gap-2 p-2.5 rounded-xl bg-orange-500/5 border border-orange-500/15">
          <AlertCircle size={13} className="text-orange-400 mt-0.5 flex-shrink-0" />
          <p className="text-[11px] text-gray-400 leading-relaxed">{project.notes}</p>
        </div>
      )}
    </Link>
  );
}

/* ═══════════════════════════════════════════════════
   QUICK ACTION — glass style
   ═══════════════════════════════════════════════════ */
function QuickAction({
  label,
  desc,
  href,
  icon: Icon,
}: {
  label: string;
  desc: string;
  href?: string;
  icon?: React.ElementType;
}) {
  const content = (
    <div className="flex items-start gap-3">
      {Icon && (
        <div className="w-8 h-8 rounded-lg bg-white/[0.04] flex items-center justify-center shrink-0 mt-0.5">
          <Icon size={14} className="text-gray-400 group-hover:text-green-400 transition-colors" />
        </div>
      )}
      <div className="min-w-0">
        <div className="text-[13px] font-medium text-white group-hover:text-green-200 transition-colors">
          {label}
        </div>
        <div className="text-[11px] text-gray-600 mt-0.5">{desc}</div>
      </div>
    </div>
  );

  const className =
    'p-3 rounded-xl bg-white/[0.02] border border-[#2a2a4e]/30 hover:bg-white/[0.05] hover:border-green-500/20 transition-all duration-200 text-left block group';

  if (href) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    );
  }

  return <button className={className}>{content}</button>;
}

/* ═══════════════════════════════════════════════════
   PAGE
   ═══════════════════════════════════════════════════ */
export default function ConstructionERPPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/construction')
      .then((r) => r.json())
      .then((data) => {
        setStats(data.stats);
        setProjects(data.projects || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Construction ERP" subtitle="Project & Cost Tracking">
        <div className="flex items-center justify-center h-[60vh]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-gray-500">Loading ERP…</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Construction ERP" subtitle="Project & Cost Tracking">
      {/* ── Breadcrumb + Actions ── */}
      <div className="flex items-center justify-between mb-6 animate-fade-in">
        <div className="flex items-center gap-2 text-gray-500 text-xs">
          <Link href="/dashboard" className="hover:text-green-400 transition-colors">
            Dashboard
          </Link>
          <ChevronRight size={12} />
          <Link href="/construction" className="hover:text-green-400 transition-colors">
            Construction
          </Link>
          <ChevronRight size={12} />
          <span className="text-gray-400">ERP</span>
        </div>
        <div className="flex gap-2">
          <Link
            href="/construction/erp/schedule"
            className="flex items-center gap-2 px-3 py-2 bg-white/[0.04] border border-[#2a2a4e]/50 hover:bg-white/[0.06] hover:border-blue-500/30 text-gray-300 hover:text-white rounded-xl text-xs font-medium transition-all duration-200"
          >
            <Calendar size={14} />
            Schedule
          </Link>
          <button className="flex items-center gap-2 px-3 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-green-400 rounded-xl text-xs font-medium transition-all duration-200 shadow-sm shadow-green-500/10">
            <Plus size={14} />
            New Project
          </button>
        </div>
      </div>

      {/* ── Stats Cards ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 stagger-children">
        <StatCard
          icon={<Building2 size={14} className="text-blue-400" />}
          iconColor="bg-blue-500/15"
          label="Projects"
          value={stats?.activeProjects || 0}
          subtitle={`${stats?.totalProjects || 0} total`}
        />
        <StatCard
          icon={<Users size={14} className="text-green-400" />}
          iconColor="bg-green-500/15"
          label="Contractors"
          value={stats?.totalContractors || 0}
        />
        <StatCard
          icon={<FileText size={14} className="text-orange-400" />}
          iconColor="bg-orange-500/15"
          label="Cost Items"
          value={stats?.totalCostItems || 0}
        />
        <StatCard
          icon={<TrendingUp size={14} className="text-green-400" />}
          iconColor="bg-green-500/15"
          label="This Week"
          value={0}
          subtitle="entries"
        />
      </div>

      {/* ── Projects Grid ── */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Building2 size={16} className="text-blue-400" />
          <h2 className="text-sm font-bold text-white">Active Projects</h2>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400 font-medium">
            {projects.length}
          </span>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
          {projects.map((project) => (
            <div key={project.id} className="animate-fade-in-up">
              <ProjectCard project={project} />
            </div>
          ))}
        </div>

        {projects.length === 0 && (
          <div className="glass-card p-12 text-center animate-fade-in-up">
            <Building2 size={48} className="mx-auto mb-4 text-gray-600" />
            <p className="text-gray-400 font-medium">No projects yet</p>
            <p className="text-sm text-gray-600 mt-1">Add a project to get started</p>
          </div>
        )}
      </div>

      {/* ── Quick Actions — Operations Hub ── */}
      <div className="glass-card-static p-6 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
        {/* Daily Operations */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse-glow" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-green-400">
              Daily Operations
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <QuickAction
              label="Daily Log"
              desc="Site diary & records"
              href="/construction/erp/daily-log"
              icon={ClipboardList}
            />
            <QuickAction
              label="Field Reports"
              desc="Document progress"
              href="/construction/erp/field-reports"
              icon={FileCheck}
            />
            <QuickAction
              label="Inspections"
              desc="QC checklists"
              href="/construction/erp/inspections"
              icon={ShieldCheck}
            />
            <QuickAction
              label="Alerts"
              desc="Action items"
              href="/construction/erp/alerts"
              icon={Bell}
            />
          </div>
        </div>

        {/* Project Management */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-blue-500" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-blue-400">
              Project Management
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <QuickAction
              label="Change Orders"
              desc="Scope changes"
              href="/construction/erp/change-orders"
              icon={RefreshCw}
            />
            <QuickAction
              label="Punch List"
              desc="Close-out items"
              href="/construction/erp/punch-list"
              icon={ListChecks}
            />
            <QuickAction
              label="Documents"
              desc="Files & contracts"
              href="/construction/erp/documents"
              icon={FolderOpen}
            />
            <QuickAction
              label="Schedule"
              desc="MS Project import"
              href="/construction/erp/schedule"
              icon={CalendarDays}
            />
          </div>
        </div>

        {/* Finance & Resources */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-orange-500" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-orange-400">
              Finance & Resources
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <QuickAction
              label="Financial Dashboard"
              desc="Budget & costs"
              href="/construction/erp/financial"
              icon={DollarSign}
            />
            <QuickAction
              label="Contractors"
              desc="Performance tracking"
              href="/construction/erp/contractors/performance"
              icon={Hammer}
            />
            <QuickAction
              label="Import Troškovnik"
              desc="Upload Excel/PDF"
              href="/construction/erp/parser"
              icon={Upload}
            />
            <QuickAction
              label="Project Details"
              desc="Edit project info"
              href="/construction/erp/dnj"
              icon={Settings}
            />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
