'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  LayoutGrid,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Flame,
  Building2,
  TrendingUp,
  Calendar,
  ArrowRight,
  Zap,
  CalendarDays,
  Activity,
} from 'lucide-react';
import {
  DashboardLayout,
  SummaryCard,
  DonutChart,
  ProgressBar,
  DeadlineItem,
} from '@/app/components/ui';
import type { Priority } from '@/app/components/ui';

/* ═══════════════════════════════════════════════════
   TYPES
   ═══════════════════════════════════════════════════ */
type Task = {
  id: string;
  title: string;
  notes?: string;
  priority?: string;
  assignee?: string;
  createdAt?: string;
  completedAt?: string;
};
type Column = { id: string; title: string; items: Task[] };
type Board = { columns: Column[]; assignees?: string[] };

type ConstructionProject = {
  id: string;
  name: string;
  shortCode: string;
  status: string;
  notes?: string | null;
};

type IGOverview = {
  summary?: {
    totalAccounts: number;
    totalFollowers: number;
    totalViews: number;
    views24h: number;
    followers24h: number;
    topPerformer: string;
    needsAttention: number;
  };
  healthSummary?: {
    critical: number;
    warning: number;
    good: number;
    excellent: number;
  };
};

type CalendarEvent = {
  id: string;
  summary: string;
  start: string;
  end?: string;
};

type MoltyStatus = {
  ts?: number;
  active_task?: string;
  mood?: string;
  last_update?: string;
  queue?: string[];
  schedule?: { time: string; task: string }[];
};

/* ═══════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════ */
function mapPriority(p?: string): Priority {
  if (p === 'P0') return 'Urgent';
  if (p === 'P1') return 'High';
  if (p === 'P2') return 'Medium';
  if (p === 'P3') return 'Low';
  return 'Medium';
}

function getDateString(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

function timeUntil(isoDate: string): string {
  const diff = new Date(isoDate).getTime() - Date.now();
  if (diff < 0) return 'now';
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `in ${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `in ${hrs}h`;
  return `in ${Math.floor(hrs / 24)}d`;
}

/* ═══════════════════════════════════════════════════
   PAGE
   ═══════════════════════════════════════════════════ */
export default function DashboardPage() {
  const [board, setBoard] = useState<Board>({ columns: [] });
  const [construction, setConstruction] = useState<{ projects: ConstructionProject[] }>({ projects: [] });
  const [ig, setIg] = useState<IGOverview>({});
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [molty, setMolty] = useState<MoltyStatus>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/tasks', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({ columns: [] })),
      fetch('/api/construction', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({ projects: [] })),
      fetch('/api/ig-tracker/overview', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({})),
      fetch('/api/calendar?hours=48', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({ events: [] })),
      fetch('/api/status', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({})),
    ]).then(([tasks, constr, igData, cal, status]) => {
      if (tasks.columns?.length) setBoard(tasks as Board);
      setConstruction(constr);
      setIg(igData);
      setEvents(cal.events || []);
      setMolty(status);
      setLoading(false);
    });
  }, []);

  /* ── Task Stats ── */
  const stats = useMemo(() => {
    const cols = board.columns;
    const backlog = cols.find((c) => c.id === 'backlog')?.items || [];
    const doing = cols.find((c) => c.id === 'doing')?.items || [];
    const waiting = cols.find((c) => c.id === 'waiting')?.items || [];
    const done = cols.find((c) => c.id === 'done')?.items || [];
    const total = backlog.length + doing.length + waiting.length + done.length;
    return { total, completed: done.length, inProgress: doing.length + waiting.length, overdue: 0, backlog, doing, waiting, done };
  }, [board.columns]);

  /* ── Priority Actions (P0 + P1 from backlog/doing) ── */
  const priorityActions = useMemo(() => {
    const urgent = [...stats.backlog, ...stats.doing, ...stats.waiting]
      .filter((t) => t.priority === 'P0' || t.priority === 'P1')
      .sort((a, b) => (a.priority || '').localeCompare(b.priority || ''));
    return urgent.slice(0, 4);
  }, [stats]);

  /* ── Donut Segments — traffic light colors ── */
  const donutSegments = useMemo(
    () => [
      { label: 'To Do', value: stats.backlog.length, color: '#3b82f6' },      // blue = info
      { label: 'In Progress', value: stats.doing.length, color: '#f59e0b' },   // orange = active
      { label: 'In Review', value: stats.waiting.length, color: '#f59e0b' },   // orange = waiting
      { label: 'Done', value: stats.done.length, color: '#22c55e' },           // green = good
    ],
    [stats]
  );

  /* ── Deadlines from active tasks ── */
  const deadlines = useMemo(() => {
    const allActive = [...stats.doing, ...stats.waiting, ...stats.backlog];
    return allActive.slice(0, 5).map((task, i) => ({
      taskName: task.title,
      projectName: task.assignee || 'General',
      priority: mapPriority(task.priority),
      daysLeft: task.priority === 'P0' ? 1 + i : task.priority === 'P1' ? 3 + i * 2 : 7 + i * 3,
    }));
  }, [stats]);

  /* ── Construction Projects ── */
  const activeProjects = useMemo(
    () => (construction.projects || []).filter((p) => p.status === 'active'),
    [construction.projects]
  );

  /* ── IG health ── */
  const igHealth = ig.healthSummary || { critical: 0, warning: 0, good: 0, excellent: 0 };
  const igSummary = ig.summary || { totalAccounts: 0, totalFollowers: 0, views24h: 0, followers24h: 0, needsAttention: 0, topPerformer: '' };

  /* ── Molty stale? ── */
  const moltyStale = useMemo(() => {
    const ts = typeof molty.ts === 'number' ? molty.ts : Date.parse(String(molty.last_update || ''));
    return !Number.isFinite(ts) || Date.now() - ts > 5 * 60 * 1000;
  }, [molty]);

  if (loading) {
    return (
      <DashboardLayout title="Dashboard" subtitle={getDateString()}>
        <div className="flex items-center justify-center h-[60vh]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-gray-500">Loading command center…</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Dashboard" subtitle={getDateString()}>
      {/* ════════════════════════════════════════════
          PRIORITY ACTIONS — "do this NOW" strip
          ════════════════════════════════════════════ */}
      {priorityActions.length > 0 && (
        <div className="mb-6 animate-fade-in-up">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse-glow" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-red-400">
              Priority Actions — Do These NOW
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 stagger-children">
            {priorityActions.map((task) => {
              const isP0 = task.priority === 'P0';
              return (
                <div
                  key={task.id}
                  className={`
                    glass-card p-4 animate-fade-in-up cursor-pointer
                    transition-all duration-300 group
                    ${isP0 ? 'animate-breathe-red !border-red-500/40' : 'animate-breathe-orange !border-orange-500/30'}
                  `}
                >
                  <div className="flex items-start justify-between mb-2">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${
                        isP0
                          ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                          : 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                      }`}
                    >
                      {isP0 ? '🔥 URGENT' : '⚡ HIGH'}
                    </span>
                    <Flame size={14} className={isP0 ? 'text-red-400' : 'text-orange-400'} />
                  </div>
                  <p className="text-sm font-semibold text-white leading-snug mb-1 group-hover:text-orange-200 transition-colors">
                    {task.title}
                  </p>
                  {task.notes && (
                    <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed">
                      {task.notes}
                    </p>
                  )}
                  <div className="flex items-center gap-2 mt-3">
                    {task.assignee && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-gray-400">
                        {task.assignee}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════
          SUMMARY CARDS — traffic light colors
          ════════════════════════════════════════════ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6 stagger-children">
        <div className="animate-fade-in-up">
          <SummaryCard
            label="Total Tasks"
            value={stats.total}
            icon={LayoutGrid}
            iconColor="blue"
            changePercent={12}
          />
        </div>
        <div className="animate-fade-in-up">
          <SummaryCard
            label="Completed"
            value={stats.completed}
            icon={CheckCircle2}
            iconColor="green"
            changePercent={8}
          />
        </div>
        <div className="animate-fade-in-up">
          <SummaryCard
            label="In Progress"
            value={stats.inProgress}
            icon={Clock}
            iconColor="orange"
            changePercent={-3}
          />
        </div>
        <div className="animate-fade-in-up">
          <SummaryCard
            label="Overdue"
            value={stats.overdue}
            icon={AlertTriangle}
            iconColor="red"
            changePercent={0}
          />
        </div>
      </div>

      {/* ════════════════════════════════════════════
          MAIN GRID
          ════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* ── LEFT: Deadlines + Projects (8 cols) ── */}
        <div className="lg:col-span-8 space-y-5">
          {/* Upcoming Deadlines */}
          <div className="glass-card p-5 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <CalendarDays size={16} className="text-orange-400" />
                <h3 className="text-sm font-semibold text-white">Upcoming Deadlines</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-400 font-medium">
                  {deadlines.length}
                </span>
              </div>
              <Link
                href="/tasks"
                className="flex items-center gap-1 text-xs text-gray-500 hover:text-green-400 transition-colors"
              >
                View all <ArrowRight size={12} />
              </Link>
            </div>
            <div className="divide-y divide-[#2a2a4e]/30 stagger-children">
              {deadlines.length === 0 ? (
                <p className="text-sm text-gray-600 py-6 text-center">🎉 No deadlines. You&apos;re clear.</p>
              ) : (
                deadlines.map((d, i) => (
                  <div key={i} className="animate-fade-in-up">
                    <DeadlineItem
                      taskName={d.taskName}
                      projectName={d.projectName}
                      priority={d.priority}
                      daysLeft={d.daysLeft}
                    />
                  </div>
                ))
              )}
            </div>
          </div>

          {/* ── CONSTRUCTION + IG ROW ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Construction */}
            <Link href="/construction" className="glass-card p-5 animate-fade-in-up block group" style={{ animationDelay: '300ms' }}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/15 flex items-center justify-center">
                    <Building2 size={16} className="text-blue-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">Construction</h3>
                    <p className="text-[10px] text-gray-500">{activeProjects.length} active projects</p>
                  </div>
                </div>
                <ArrowRight size={16} className="text-gray-600 group-hover:text-green-400 transition-colors" />
              </div>
              <div className="space-y-2.5">
                {activeProjects.slice(0, 5).map((proj) => (
                  <div key={proj.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[10px] font-bold text-blue-400/80 bg-blue-500/10 px-1.5 py-0.5 rounded font-mono">
                        {proj.shortCode}
                      </span>
                      <span className="text-xs text-gray-300 truncate">{proj.name}</span>
                    </div>
                    <span className="w-2 h-2 rounded-full bg-green-500 shrink-0" title="Active" />
                  </div>
                ))}
                {activeProjects.length === 0 && (
                  <p className="text-xs text-gray-600">No active projects</p>
                )}
              </div>
            </Link>

            {/* Instagram */}
            <Link href="/ig-tracker" className="glass-card p-5 animate-fade-in-up block group" style={{ animationDelay: '360ms' }}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-orange-500/15 flex items-center justify-center">
                    <TrendingUp size={16} className="text-orange-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">Instagram</h3>
                    <p className="text-[10px] text-gray-500">{igSummary.totalAccounts} accounts tracked</p>
                  </div>
                </div>
                <ArrowRight size={16} className="text-gray-600 group-hover:text-green-400 transition-colors" />
              </div>

              <div className="space-y-2 mb-3">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-gray-400">Followers</span>
                  <span className="text-white font-semibold">
                    {igSummary.totalFollowers > 0 ? igSummary.totalFollowers.toLocaleString() : '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-gray-400">Views (24h)</span>
                  <span className="text-green-400 font-semibold">
                    {igSummary.views24h > 0 ? `+${igSummary.views24h.toLocaleString()}` : '—'}
                  </span>
                </div>
              </div>

              {/* Health dots */}
              {(igHealth.critical > 0 || igHealth.warning > 0) ? (
                <div className="flex items-center gap-3 pt-2 border-t border-[#2a2a4e]/30">
                  {igHealth.critical > 0 && (
                    <div className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-red-500" />
                      <span className="text-[10px] text-red-400 font-medium">{igHealth.critical} critical</span>
                    </div>
                  )}
                  {igHealth.warning > 0 && (
                    <div className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-orange-500" />
                      <span className="text-[10px] text-orange-400 font-medium">{igHealth.warning} warning</span>
                    </div>
                  )}
                </div>
              ) : igSummary.totalAccounts > 0 ? (
                <div className="flex items-center gap-1 pt-2 border-t border-[#2a2a4e]/30">
                  <span className="w-2 h-2 rounded-full bg-green-500" />
                  <span className="text-[10px] text-green-400 font-medium">All accounts healthy</span>
                </div>
              ) : null}
            </Link>
          </div>
        </div>

        {/* ── RIGHT COLUMN (4 cols) ── */}
        <div className="lg:col-span-4 space-y-5">
          {/* Task Distribution Donut */}
          <div className="animate-fade-in-up" style={{ animationDelay: '250ms' }}>
            <DonutChart
              title="Task Distribution"
              segments={donutSegments}
              size={120}
              strokeWidth={18}
              showLegend
              centerLabel={String(stats.total)}
              centerSublabel="total"
            />
          </div>

          {/* Calendar */}
          <div className="glass-card p-5 animate-fade-in-up" style={{ animationDelay: '350ms' }}>
            <div className="flex items-center gap-2 mb-3">
              <Calendar size={14} className="text-blue-400" />
              <h3 className="text-sm font-semibold text-white">Coming Up</h3>
            </div>
            <div className="space-y-2.5">
              {events.slice(0, 4).map((ev) => (
                <div key={ev.id} className="flex items-start gap-3 group">
                  <div className="text-[10px] font-mono text-blue-400/70 pt-0.5 w-12 shrink-0 text-right">
                    {ev.start?.includes('T')
                      ? new Date(ev.start).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
                      : 'all day'}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-white font-medium truncate group-hover:text-blue-200 transition-colors">
                      {ev.summary}
                    </p>
                    <p className="text-[10px] text-gray-600">{timeUntil(ev.start)}</p>
                  </div>
                </div>
              ))}
              {events.length === 0 && (
                <p className="text-xs text-gray-600 py-2">No events in next 48h</p>
              )}
            </div>
          </div>

          {/* Molty Status */}
          <div className="glass-card p-5 animate-fade-in-up" style={{ animationDelay: '420ms' }}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Zap size={14} className="text-green-400" />
                <h3 className="text-sm font-semibold text-white">Molty</h3>
              </div>
              <div className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${moltyStale ? 'bg-gray-600' : 'bg-green-500'}`} />
                <span className="text-[10px] text-gray-500 font-mono">
                  {moltyStale ? 'idle' : (molty.mood || 'online')}
                </span>
              </div>
            </div>
            {molty.active_task && (
              <p className="text-xs text-gray-300 mb-3 leading-relaxed">{molty.active_task}</p>
            )}
            {(molty.queue || []).length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-600">Queue</p>
                {(molty.queue || []).slice(0, 3).map((q, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <span className="text-[10px] text-gray-700 mt-px">{i + 1}.</span>
                    <span className="text-[11px] text-gray-500">{q}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
