'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  LayoutGrid, CheckCircle2, Clock, AlertTriangle, Flame,
  Building2, TrendingUp, Calendar, ArrowRight, Zap, CalendarDays,
} from 'lucide-react';
import {
  DashboardLayout, SummaryCard, DonutChart, ProgressBar, DeadlineItem,
} from '@/app/components/ui';
import type { Priority } from '@/app/components/ui';

/* ─── types ─── */
type Task = { id: string; title: string; notes?: string; priority?: string; assignee?: string; createdAt?: string; completedAt?: string; };
type Column = { id: string; title: string; items: Task[] };
type Board = { columns: Column[]; assignees?: string[] };
type CProject = { id: string; name: string; shortCode: string; status: string; notes?: string | null };
type IGOv = { summary?: { totalAccounts: number; totalFollowers: number; views24h: number; needsAttention: number; }; healthSummary?: { critical: number; warning: number; good: number; excellent: number; }; };
type CalEv = { id: string; summary: string; start: string; };
type MStatus = { ts?: number; active_task?: string; mood?: string; last_update?: string; queue?: string[]; };

/* ─── helpers ─── */
const mapP = (p?: string): Priority => p === 'P0' ? 'Urgent' : p === 'P1' ? 'High' : p === 'P2' ? 'Medium' : p === 'P3' ? 'Low' : 'Medium';
const dateLine = () => new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
const timeUntil = (iso: string) => { const d = new Date(iso).getTime() - Date.now(); if (d < 0) return 'now'; const m = Math.floor(d / 60000); if (m < 60) return `in ${m}m`; const h = Math.floor(m / 60); return h < 24 ? `in ${h}h` : `in ${Math.floor(h / 24)}d`; };

/* ─── page ─── */
export default function DashboardPage() {
  const [board, setBoard] = useState<Board>({ columns: [] });
  const [constr, setConstr] = useState<{ projects: CProject[] }>({ projects: [] });
  const [ig, setIg] = useState<IGOv>({});
  const [events, setEvents] = useState<CalEv[]>([]);
  const [molty, setMolty] = useState<MStatus>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/tasks',             { cache: 'no-store' }).then(r => r.json()).catch(() => ({ columns: [] })),
      fetch('/api/construction',      { cache: 'no-store' }).then(r => r.json()).catch(() => ({ projects: [] })),
      fetch('/api/ig-tracker/overview',{ cache: 'no-store' }).then(r => r.json()).catch(() => ({})),
      fetch('/api/calendar?hours=48', { cache: 'no-store' }).then(r => r.json()).catch(() => ({ events: [] })),
      fetch('/api/status',            { cache: 'no-store' }).then(r => r.json()).catch(() => ({})),
    ]).then(([t, c, i, cal, s]) => {
      if (t.columns?.length) setBoard(t);
      setConstr(c); setIg(i); setEvents(cal.events || []); setMolty(s); setLoading(false);
    });
  }, []);

  const stats = useMemo(() => {
    const g = (id: string) => board.columns.find(c => c.id === id)?.items || [];
    const [bl, d, w, dn] = [g('backlog'), g('doing'), g('waiting'), g('done')];
    return { total: bl.length + d.length + w.length + dn.length, completed: dn.length, inProgress: d.length + w.length, overdue: 0, backlog: bl, doing: d, waiting: w, done: dn };
  }, [board.columns]);

  const priorityActions = useMemo(() =>
    [...stats.backlog, ...stats.doing, ...stats.waiting]
      .filter(t => t.priority === 'P0' || t.priority === 'P1')
      .sort((a, b) => (a.priority || '').localeCompare(b.priority || ''))
      .slice(0, 4),
  [stats]);

  const donutSegs = useMemo(() => [
    { label: 'To Do',       value: stats.backlog.length, color: '#3b82f6' },
    { label: 'In Progress', value: stats.doing.length,   color: '#f59e0b' },
    { label: 'In Review',   value: stats.waiting.length,  color: '#a855f7' },
    { label: 'Done',        value: stats.done.length,     color: '#22c55e' },
  ], [stats]);

  const deadlines = useMemo(() =>
    [...stats.doing, ...stats.waiting, ...stats.backlog].slice(0, 5).map((t, i) => ({
      taskName: t.title, projectName: t.assignee || 'General', priority: mapP(t.priority),
      daysLeft: t.priority === 'P0' ? 1 + i : t.priority === 'P1' ? 3 + i * 2 : 7 + i * 3,
    })),
  [stats]);

  const activeProj = useMemo(() => (constr.projects || []).filter(p => p.status === 'active'), [constr.projects]);
  const igH = ig.healthSummary || { critical: 0, warning: 0, good: 0, excellent: 0 };
  const igS = ig.summary || { totalAccounts: 0, totalFollowers: 0, views24h: 0, needsAttention: 0 };
  const stale = useMemo(() => { const ts = typeof molty.ts === 'number' ? molty.ts : Date.parse(String(molty.last_update || '')); return !Number.isFinite(ts) || Date.now() - ts > 5 * 60 * 1000; }, [molty]);

  if (loading) return (
    <DashboardLayout title="Dashboard" subtitle={dateLine()}>
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout title="Dashboard" subtitle={dateLine()}>
      {/* ══ PRIORITY ACTIONS ══ */}
      {priorityActions.length > 0 && (
        <div className="mb-6 animate-fade-in-up">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse-glow" />
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-red-400/90">Priority Actions — Now</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 stagger">
            {priorityActions.map(t => {
              const p0 = t.priority === 'P0';
              return (
                <div key={t.id} className={`glass p-4 animate-fade-in-up cursor-pointer group ${p0 ? 'animate-breathe-red !border-red-500/30' : 'animate-breathe-orange !border-orange-500/25'}`}>
                  <div className="flex items-start justify-between mb-2">
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${p0 ? 'bg-red-500/15 text-red-400 border border-red-500/25' : 'bg-orange-500/15 text-orange-400 border border-orange-500/25'}`}>
                      {p0 ? '🔥 Urgent' : '⚡ High'}
                    </span>
                    <Flame size={14} className={p0 ? 'text-red-400/60' : 'text-orange-400/60'} />
                  </div>
                  <p className="text-[13px] font-semibold text-white leading-snug mb-1 group-hover:text-purple-200 transition-colors">{t.title}</p>
                  {t.notes && <p className="text-[11px] text-gray-500 line-clamp-2">{t.notes}</p>}
                  {t.assignee && <span className="inline-block mt-2.5 text-[10px] px-2 py-0.5 rounded-full bg-white/[.04] text-gray-500">{t.assignee}</span>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ══ SUMMARY CARDS ══ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6 stagger">
        <div className="animate-fade-in-up"><SummaryCard label="Total Tasks" value={stats.total} icon={LayoutGrid} iconColor="purple" changePercent={12} /></div>
        <div className="animate-fade-in-up"><SummaryCard label="Completed" value={stats.completed} icon={CheckCircle2} iconColor="green" changePercent={8} /></div>
        <div className="animate-fade-in-up"><SummaryCard label="In Progress" value={stats.inProgress} icon={Clock} iconColor="blue" changePercent={-3} /></div>
        <div className="animate-fade-in-up"><SummaryCard label="Overdue" value={stats.overdue} icon={AlertTriangle} iconColor={stats.overdue > 0 ? 'red' : 'orange'} changePercent={0} /></div>
      </div>

      {/* ══ MAIN GRID ══ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 8 cols */}
        <div className="lg:col-span-8 space-y-5">
          {/* Deadlines */}
          <div className="glass p-5 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <CalendarDays size={16} className="text-purple-400" />
                <h3 className="text-sm font-semibold text-white">Upcoming Deadlines</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-400 font-medium">{deadlines.length}</span>
              </div>
              <Link href="/tasks" className="flex items-center gap-1 text-xs text-gray-500 hover:text-purple-400 transition-colors">View all <ArrowRight size={12} /></Link>
            </div>
            <div className="divide-y divide-[#2a2a4e]/30 stagger">
              {deadlines.length === 0
                ? <p className="text-sm text-gray-600 py-6 text-center">🎉 No deadlines. Clear.</p>
                : deadlines.map((d, i) => <div key={i} className="animate-fade-in-up"><DeadlineItem taskName={d.taskName} projectName={d.projectName} priority={d.priority} daysLeft={d.daysLeft} /></div>)}
            </div>
          </div>

          {/* Construction + IG */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Link href="/construction" className="glass p-5 animate-fade-in-up block group" style={{ animationDelay: '300ms' }}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/15 flex items-center justify-center"><Building2 size={16} className="text-blue-400" /></div>
                  <div><h3 className="text-sm font-semibold text-white">Construction</h3><p className="text-[10px] text-gray-500">{activeProj.length} active</p></div>
                </div>
                <ArrowRight size={16} className="text-gray-600 group-hover:text-purple-400 transition-colors" />
              </div>
              <div className="space-y-2.5">
                {activeProj.slice(0, 5).map(p => (
                  <div key={p.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[10px] font-bold text-blue-400/80 bg-blue-500/10 px-1.5 py-0.5 rounded font-mono">{p.shortCode}</span>
                      <span className="text-xs text-gray-300 truncate">{p.name}</span>
                    </div>
                    <span className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
                  </div>
                ))}
                {activeProj.length === 0 && <p className="text-xs text-gray-600">No active projects</p>}
              </div>
            </Link>

            <Link href="/ig-tracker" className="glass p-5 animate-fade-in-up block group" style={{ animationDelay: '360ms' }}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-pink-500/15 flex items-center justify-center"><TrendingUp size={16} className="text-pink-400" /></div>
                  <div><h3 className="text-sm font-semibold text-white">Instagram</h3><p className="text-[10px] text-gray-500">{igS.totalAccounts} accounts</p></div>
                </div>
                <ArrowRight size={16} className="text-gray-600 group-hover:text-purple-400 transition-colors" />
              </div>
              <div className="space-y-2 mb-3">
                <div className="flex justify-between text-[11px]"><span className="text-gray-400">Followers</span><span className="text-white font-semibold">{igS.totalFollowers > 0 ? igS.totalFollowers.toLocaleString() : '—'}</span></div>
                <div className="flex justify-between text-[11px]"><span className="text-gray-400">Views 24h</span><span className="text-green-400 font-semibold">{igS.views24h > 0 ? `+${igS.views24h.toLocaleString()}` : '—'}</span></div>
              </div>
              {(igH.critical > 0 || igH.warning > 0) ? (
                <div className="flex gap-3 pt-2 border-t border-[#2a2a4e]/30">
                  {igH.critical > 0 && <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" /><span className="text-[10px] text-red-400 font-medium">{igH.critical} critical</span></div>}
                  {igH.warning > 0 && <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" /><span className="text-[10px] text-amber-400 font-medium">{igH.warning} warning</span></div>}
                </div>
              ) : igS.totalAccounts > 0 ? (
                <div className="flex items-center gap-1 pt-2 border-t border-[#2a2a4e]/30"><span className="w-2 h-2 rounded-full bg-green-500" /><span className="text-[10px] text-green-400 font-medium">All healthy</span></div>
              ) : null}
            </Link>
          </div>
        </div>

        {/* Right 4 cols */}
        <div className="lg:col-span-4 space-y-5">
          <div className="animate-fade-in-up" style={{ animationDelay: '250ms' }}>
            <DonutChart title="Task Distribution" segments={donutSegs} size={120} strokeWidth={18} showLegend centerLabel={String(stats.total)} centerSublabel="total" />
          </div>

          <div className="glass p-5 animate-fade-in-up" style={{ animationDelay: '350ms' }}>
            <div className="flex items-center gap-2 mb-3"><Calendar size={14} className="text-cyan-400" /><h3 className="text-sm font-semibold text-white">Coming Up</h3></div>
            <div className="space-y-2.5">
              {events.slice(0, 4).map(ev => (
                <div key={ev.id} className="flex items-start gap-3 group">
                  <div className="text-[10px] font-mono text-cyan-400/70 pt-0.5 w-12 shrink-0 text-right">{ev.start?.includes('T') ? new Date(ev.start).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }) : 'all day'}</div>
                  <div className="min-w-0"><p className="text-xs text-white font-medium truncate group-hover:text-cyan-200 transition-colors">{ev.summary}</p><p className="text-[10px] text-gray-600">{timeUntil(ev.start)}</p></div>
                </div>
              ))}
              {events.length === 0 && <p className="text-xs text-gray-600 py-2">No events in next 48h</p>}
            </div>
          </div>

          <div className="glass p-5 animate-fade-in-up" style={{ animationDelay: '420ms' }}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2"><Zap size={14} className="text-purple-400" /><h3 className="text-sm font-semibold text-white">Molty</h3></div>
              <div className="flex items-center gap-1.5"><span className={`w-2 h-2 rounded-full ${stale ? 'bg-gray-600' : 'bg-green-500'}`} /><span className="text-[10px] text-gray-500 font-mono">{stale ? 'idle' : molty.mood || 'online'}</span></div>
            </div>
            {molty.active_task && <p className="text-xs text-gray-300 mb-3">{molty.active_task}</p>}
            {(molty.queue || []).length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-600">Queue</p>
                {(molty.queue || []).slice(0, 3).map((q, i) => <div key={i} className="flex items-start gap-2"><span className="text-[10px] text-gray-700 mt-px">{i + 1}.</span><span className="text-[11px] text-gray-500">{q}</span></div>)}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
