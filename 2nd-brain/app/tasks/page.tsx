'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  LayoutGrid, List, Plus, Filter, Search, Save,
  CheckSquare, Clock, Eye, CheckCircle2, AlertCircle,
} from 'lucide-react';
import { DashboardLayout, TaskCard } from '@/app/components/ui';
import type { Priority, TaskTag } from '@/app/components/ui';

/* ═══ types ═══ */
type Task = { id: string; title: string; notes?: string; priority?: string; assignee?: string; createdAt?: string; completedAt?: string; };
type Column = { id: string; title: string; items: Task[] };
type Board = { columns: Column[]; assignees?: string[] };
type View = 'board' | 'list';

/* ═══ column palette — matches reference image 2 ═══ */
const COL: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  backlog: { label: 'To Do',        color: '#3b82f6', icon: CheckSquare },   // blue
  doing:   { label: 'In Progress',  color: '#f59e0b', icon: Clock },         // amber
  waiting: { label: 'In Review',    color: '#a855f7', icon: Eye },           // purple
  done:    { label: 'Done',         color: '#22c55e', icon: CheckCircle2 },  // green
};

const ASSIGNEE_CLR: Record<string, string> = {
  Petar: '#3b82f6', Molty: '#8b5cf6', VA: '#22c55e', Partner: '#f59e0b',
};

/* ═══ helpers ═══ */
const mapP = (p?: string): Priority => p === 'P0' ? 'Urgent' : p === 'P1' ? 'High' : p === 'P2' ? 'Medium' : p === 'P3' ? 'Low' : 'Medium';

function tags(t: Task): TaskTag[] {
  const r: TaskTag[] = [];
  const k = (t.notes || '').toLowerCase();
  if (k.match(/frontend|ui|design|gui/))            r.push({ label: 'frontend',     color: '#3b82f6' });
  if (k.match(/backend|api|auth|parse/))             r.push({ label: 'backend',      color: '#22c55e' });
  if (k.match(/video|lipsync|dub/))                  r.push({ label: 'video',        color: '#f59e0b' });
  if (k.match(/reddit|posting|tiktok|twitter|ig/))   r.push({ label: 'social',       color: '#ec4899' });
  if (k.match(/construction|labor|troškovnik|xml/))  r.push({ label: 'construction', color: '#06b6d4' });
  if (k.match(/tracker|stats|analytics/))            r.push({ label: 'analytics',    color: '#a855f7' });
  if (k.match(/navigation|component|module/))        r.push({ label: 'navigation',   color: '#8b5cf6' });
  return r.slice(0, 2);
}

const dueLabel = (t: Task) => t.completedAt || t.createdAt || '';

/* ═══ page ═══ */
export default function TasksPage() {
  const [board, setBoard] = useState<Board>({ columns: [] });
  const [view, setView] = useState<View>('board');
  const [sf, setSf] = useState('all');
  const [pf, setPf] = useState('all');
  const [af, setAf] = useState('all');
  const [q, setQ] = useState('');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/tasks', { cache: 'no-store' }).then(r => r.json()).then((d: Board) => { if (d.columns?.length) setBoard(d); }).catch(() => {});
  }, []);

  const save = async () => { setSaving(true); await fetch('/api/tasks', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(board) }); setSaving(false); setDirty(false); };

  const stats = useMemo(() => {
    const g = (id: string) => (board.columns.find(c => c.id === id)?.items || []).length;
    return { todo: g('backlog'), prog: g('doing'), review: g('waiting'), done: g('done'), overdue: 0 };
  }, [board.columns]);

  const total = stats.todo + stats.prog + stats.review + stats.done;

  const filtered = useMemo(() =>
    board.columns
      .filter(c => sf === 'all' || c.id === sf)
      .map(c => ({
        ...c,
        items: c.items.filter(t => {
          if (pf !== 'all' && t.priority !== pf) return false;
          if (af !== 'all' && t.assignee !== af) return false;
          if (q) { const ql = q.toLowerCase(); if (!(t.title.toLowerCase().includes(ql) || (t.notes || '').toLowerCase().includes(ql) || (t.assignee || '').toLowerCase().includes(ql))) return false; }
          return true;
        }),
      })),
  [board.columns, sf, pf, af, q]);

  /* ── summary chips matching image 2 ── */
  const chips = [
    { k: 'todo',    label: 'To Do',       val: stats.todo,    icon: CheckSquare,  color: '#3b82f6' },
    { k: 'prog',    label: 'In Progress', val: stats.prog,    icon: Clock,        color: '#f59e0b' },
    { k: 'review',  label: 'In Review',   val: stats.review,  icon: Eye,          color: '#a855f7' },
    { k: 'done',    label: 'Done',        val: stats.done,    icon: CheckCircle2, color: '#22c55e' },
    { k: 'overdue', label: 'Overdue',     val: stats.overdue, icon: AlertCircle,  color: '#ef4444' },
  ];

  return (
    <DashboardLayout title="My Tasks" subtitle={`${total} tasks across projects`}>

      {/* ══════ TOP: Board/List toggle + New Task ══════ */}
      <div className="flex items-center justify-between mb-5 animate-fade-in-up">
        <div /> {/* spacer */}
        <div className="flex items-center gap-2">
          {dirty && (
            <button onClick={save} disabled={saving} className="flex items-center gap-1.5 px-3 py-2 bg-green-600/80 hover:bg-green-500 text-white text-xs font-medium rounded-xl transition-colors animate-fade-in">
              <Save size={13} />{saving ? 'Saving…' : 'Save'}
            </button>
          )}
          <div className="flex glass-static !rounded-xl overflow-hidden !p-0 !border-[#2a2a4e]/60">
            <button onClick={() => setView('board')} className={`flex items-center gap-1.5 px-4 py-2.5 text-[12px] font-semibold transition-all ${view === 'board' ? 'bg-purple-600/25 text-purple-300' : 'text-gray-500 hover:text-white hover:bg-white/[.04]'}`}>
              <LayoutGrid size={14} />Board
            </button>
            <button onClick={() => setView('list')} className={`flex items-center gap-1.5 px-4 py-2.5 text-[12px] font-semibold transition-all ${view === 'list' ? 'bg-purple-600/25 text-purple-300' : 'text-gray-500 hover:text-white hover:bg-white/[.04]'}`}>
              <List size={14} />List
            </button>
          </div>
          <button className="flex items-center gap-1.5 px-5 py-2.5 bg-purple-600/90 hover:bg-purple-500 text-white text-[12px] font-semibold rounded-xl transition-all hover:shadow-lg hover:shadow-purple-500/20 hover:-translate-y-0.5">
            <Plus size={14} />New Task
          </button>
        </div>
      </div>

      {/* ══════ SUMMARY CHIPS — exactly like image 2 ══════ */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-5 stagger">
        {chips.map(ch => {
          const I = ch.icon;
          return (
            <div key={ch.k} className="glass-static !rounded-2xl px-4 py-3 flex items-center gap-3 animate-fade-in-up"
              style={{ borderColor: ch.val > 0 ? `${ch.color}20` : undefined }}>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${ch.color}15` }}>
                <I size={16} style={{ color: ch.color }} />
              </div>
              <div>
                <p className="text-xl font-bold text-white leading-none">{ch.val}</p>
                <p className="text-[10px] text-gray-500 mt-0.5">{ch.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* ══════ FILTER BAR ══════ */}
      <div className="flex flex-wrap items-center gap-2.5 mb-6 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" />
          <input type="text" placeholder="Search tasks…" value={q} onChange={e => setQ(e.target.value)}
            className="w-full h-10 pl-9 pr-4 bg-[#0f0a1a]/60 border border-[#2a2a4e]/40 rounded-xl text-[13px] text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/40 focus:ring-1 focus:ring-purple-500/20 transition-all backdrop-blur-sm" />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={13} className="text-gray-600" />
          {[
            { v: sf, set: setSf, opts: [['all','All Status'],['backlog','To Do'],['doing','In Progress'],['waiting','In Review'],['done','Done']] },
            { v: pf, set: setPf, opts: [['all','All Priority'],['P0','🔥 Urgent'],['P1','⚡ High'],['P2','Medium'],['P3','Low']] },
          ].map((f, i) => (
            <select key={i} value={f.v} onChange={e => f.set(e.target.value)}
              className="h-10 px-3.5 bg-[#0f0a1a]/60 border border-[#2a2a4e]/40 rounded-xl text-[12px] text-gray-400 focus:outline-none focus:border-purple-500/40 transition-all appearance-none cursor-pointer backdrop-blur-sm font-medium">
              {f.opts.map(([val, lbl]) => <option key={val} value={val}>{lbl}</option>)}
            </select>
          ))}
          <select value={af} onChange={e => setAf(e.target.value)}
            className="h-10 px-3.5 bg-[#0f0a1a]/60 border border-[#2a2a4e]/40 rounded-xl text-[12px] text-gray-400 focus:outline-none focus:border-purple-500/40 transition-all appearance-none cursor-pointer backdrop-blur-sm font-medium">
            <option value="all">All Assignees</option>
            {(board.assignees || []).map(a => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
      </div>

      {/* ══════ BOARD VIEW ══════ */}
      {view === 'board' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 animate-fade-in-up" style={{ animationDelay: '150ms' }}>
          {filtered.map(col => {
            const cfg = COL[col.id] || { label: col.title, color: '#6b7280', icon: CheckSquare };
            return (
              <div key={col.id} className="min-w-0 flex flex-col">
                {/* Column header */}
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="flex items-center gap-2.5">
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: cfg.color, boxShadow: `0 0 8px ${cfg.color}40` }} />
                    <h3 className="text-[14px] font-bold text-white">{cfg.label}</h3>
                    <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold" style={{ backgroundColor: `${cfg.color}15`, color: cfg.color }}>{col.items.length}</span>
                  </div>
                  <button className="w-7 h-7 rounded-lg hover:bg-white/[.05] flex items-center justify-center text-gray-600 hover:text-white transition-colors">
                    <Plus size={15} />
                  </button>
                </div>

                {/* Column accent line — glowing like reference */}
                <div className="h-[2px] rounded-full mb-4" style={{ background: `linear-gradient(90deg, ${cfg.color}, ${cfg.color}50, transparent)`, boxShadow: `0 0 10px ${cfg.color}25` }} />

                {/* Cards */}
                <div className="space-y-3 stagger flex-1">
                  {col.items.map(task => (
                    <div key={task.id} className="animate-fade-in-up">
                      <TaskCard
                        title={task.title}
                        tags={tags(task)}
                        subtasksDone={col.id === 'done' ? 3 : Math.min(2, Math.floor(Math.random() * 3))}
                        subtasksTotal={3}
                        priority={mapP(task.priority)}
                        dueDate={dueLabel(task) || undefined}
                        assignee={task.assignee ? { name: task.assignee, initials: task.assignee.slice(0, 2).toUpperCase(), color: ASSIGNEE_CLR[task.assignee] || '#6b7280' } : undefined}
                        assigneeOnline={task.assignee === 'Molty'}
                      />
                    </div>
                  ))}
                  {col.items.length === 0 && <div className="py-12 text-center text-[13px] text-gray-700">No tasks</div>}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ══════ LIST VIEW ══════ */
        <div className="glass overflow-hidden animate-fade-in-up" style={{ animationDelay: '150ms' }}>
          <div className="grid grid-cols-12 gap-4 px-5 py-3 border-b border-[#2a2a4e]/30 text-[10px] font-bold text-gray-600 uppercase tracking-widest">
            <div className="col-span-5">Task</div><div className="col-span-2">Status</div><div className="col-span-2">Priority</div><div className="col-span-2">Assignee</div><div className="col-span-1">Date</div>
          </div>
          <div className="stagger">
            {filtered.flatMap(col => col.items.map(task => {
              const cfg = COL[col.id]; const pr = mapP(task.priority); const u = task.priority === 'P0';
              return (
                <div key={task.id} className={`grid grid-cols-12 gap-4 px-5 py-3.5 border-b border-[#2a2a4e]/15 hover:bg-white/[.015] transition-all cursor-pointer group animate-fade-in-up ${u ? 'bg-red-500/[.02]' : ''}`}>
                  <div className="col-span-5 flex items-center gap-2 min-w-0">
                    {u && <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse-glow shrink-0" />}
                    <span className="text-[13px] text-white font-medium truncate group-hover:text-purple-200 transition-colors">{task.title}</span>
                  </div>
                  <div className="col-span-2 flex items-center">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold" style={{ backgroundColor: `${cfg?.color}10`, color: cfg?.color, border: `1px solid ${cfg?.color}22` }}>
                      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: cfg?.color }} />{cfg?.label}
                    </span>
                  </div>
                  <div className="col-span-2 flex items-center">
                    <span className={`text-[11px] font-medium ${pr === 'Urgent' ? 'text-red-400' : pr === 'High' ? 'text-orange-400' : pr === 'Medium' ? 'text-green-400' : 'text-gray-500'}`}>
                      {pr === 'Urgent' ? '🔥 ' : pr === 'High' ? '⚡ ' : ''}{pr}
                    </span>
                  </div>
                  <div className="col-span-2 flex items-center">
                    {task.assignee && <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-bold text-white shrink-0" style={{ backgroundColor: ASSIGNEE_CLR[task.assignee] || '#6b7280' }}>{task.assignee.slice(0, 2).toUpperCase()}</span>
                      <span className="text-xs text-gray-400">{task.assignee}</span>
                    </div>}
                  </div>
                  <div className="col-span-1 flex items-center"><span className="text-[11px] text-gray-600">{dueLabel(task)}</span></div>
                </div>
              );
            }))}
          </div>
          {filtered.every(c => c.items.length === 0) && <div className="px-5 py-12 text-center text-sm text-gray-600">No tasks match filters.</div>}
        </div>
      )}
    </DashboardLayout>
  );
}
