'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  LayoutGrid,
  List,
  Plus,
  Filter,
  CheckSquare,
  Clock,
  Eye,
  CheckCircle2,
  AlertCircle,
  Search,
  Save,
  Sparkles,
} from 'lucide-react';
import { DashboardLayout, TaskCard } from '@/app/components/ui';
import type { Priority, TaskTag } from '@/app/components/ui';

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
  doc?: string;
  waitingFor?: string;
};
type Column = { id: string; title: string; items: Task[] };
type Board = { columns: Column[]; assignees?: string[] };
type ViewMode = 'board' | 'list';

/* ═══════════════════════════════════════════════════
   CONFIG
   ═══════════════════════════════════════════════════ */
const columnConfig: Record<
  string,
  { label: string; color: string; icon: React.ElementType }
> = {
  backlog: { label: 'To Do', color: '#3b82f6', icon: CheckSquare },
  doing: { label: 'In Progress', color: '#f59e0b', icon: Clock },
  waiting: { label: 'In Review', color: '#f97316', icon: Eye },
  done: { label: 'Done', color: '#22c55e', icon: CheckCircle2 },
};

const assigneeColors: Record<string, string> = {
  Petar: '#3b82f6',
  Molty: '#22c55e',
  VA: '#22c55e',
  Partner: '#f59e0b',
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

function generateTags(task: Task): TaskTag[] {
  const tags: TaskTag[] = [];
  const kw = (task.notes || '').toLowerCase();
  if (kw.includes('frontend') || kw.includes('ui') || kw.includes('design') || kw.includes('gui'))
    tags.push({ label: 'frontend', color: '#3b82f6' });
  if (kw.includes('backend') || kw.includes('api') || kw.includes('auth') || kw.includes('parse'))
    tags.push({ label: 'backend', color: '#22c55e' });
  if (kw.includes('video') || kw.includes('lipsync') || kw.includes('dub'))
    tags.push({ label: 'video', color: '#f59e0b' });
  if (kw.includes('reddit') || kw.includes('posting') || kw.includes('tiktok') || kw.includes('twitter'))
    tags.push({ label: 'social', color: '#ef4444' });
  if (kw.includes('construction') || kw.includes('labor') || kw.includes('troškovnik') || kw.includes('xml'))
    tags.push({ label: 'construction', color: '#06b6d4' });
  if (kw.includes('tracker') || kw.includes('ig') || kw.includes('stats'))
    tags.push({ label: 'analytics', color: '#ec4899' });
  return tags.slice(0, 2);
}

function getDueDateLabel(task: Task): string {
  if (task.completedAt) return task.completedAt;
  if (task.createdAt) return task.createdAt;
  return '';
}

/* ═══════════════════════════════════════════════════
   PAGE
   ═══════════════════════════════════════════════════ */
export default function TasksPage() {
  const [board, setBoard] = useState<Board>({ columns: [] });
  const [viewMode, setViewMode] = useState<ViewMode>('board');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/tasks', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: Board) => {
        if (d.columns?.length) setBoard(d);
      })
      .catch(() => {});
  }, []);

  const save = async () => {
    setSaving(true);
    await fetch('/api/tasks', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(board),
    });
    setSaving(false);
    setDirty(false);
  };

  /* ── Column Stats ── */
  const stats = useMemo(() => {
    const cols = board.columns;
    return {
      todo: (cols.find((c) => c.id === 'backlog')?.items || []).length,
      inProgress: (cols.find((c) => c.id === 'doing')?.items || []).length,
      inReview: (cols.find((c) => c.id === 'waiting')?.items || []).length,
      done: (cols.find((c) => c.id === 'done')?.items || []).length,
      overdue: 0,
    };
  }, [board.columns]);

  const totalTasks = stats.todo + stats.inProgress + stats.inReview + stats.done;

  /* ── Filtered Columns ── */
  const filteredColumns = useMemo(() => {
    return board.columns
      .filter((col) => statusFilter === 'all' || col.id === statusFilter)
      .map((col) => ({
        ...col,
        items: col.items.filter((task) => {
          if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
          if (assigneeFilter !== 'all' && task.assignee !== assigneeFilter) return false;
          if (searchQuery) {
            const q = searchQuery.toLowerCase();
            const match =
              task.title.toLowerCase().includes(q) ||
              (task.notes || '').toLowerCase().includes(q) ||
              (task.assignee || '').toLowerCase().includes(q);
            if (!match) return false;
          }
          return true;
        }),
      }));
  }, [board.columns, statusFilter, priorityFilter, assigneeFilter, searchQuery]);

  /* ── Summary chips ── */
  const summaryItems = [
    { key: 'todo', label: 'To Do', value: stats.todo, icon: CheckSquare, color: '#3b82f6' },
    { key: 'inProgress', label: 'In Progress', value: stats.inProgress, icon: Clock, color: '#f59e0b' },
    { key: 'inReview', label: 'In Review', value: stats.inReview, icon: Eye, color: '#f97316' },
    { key: 'done', label: 'Done', value: stats.done, icon: CheckCircle2, color: '#22c55e' },
    { key: 'overdue', label: 'Overdue', value: stats.overdue, icon: AlertCircle, color: '#ef4444' },
  ];

  return (
    <DashboardLayout title="My Tasks" subtitle={`${totalTasks} tasks across projects`}>
      {/* ═══ TOP ROW: Summary + Controls ═══ */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6 animate-fade-in-up">
        {/* Summary chips */}
        <div className="flex flex-wrap gap-2.5 stagger-children">
          {summaryItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.key}
                className="glass-card-glow !rounded-2xl px-4 py-3 flex items-center gap-3 animate-fade-in-up cursor-default"
                style={{
                  borderColor: item.value > 0 ? `${item.color}20` : undefined,
                }}
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{
                    backgroundColor: `${item.color}12`,
                    boxShadow: item.value > 0 ? `0 0 14px ${item.color}18` : undefined,
                  }}
                >
                  <Icon size={16} style={{ color: item.color }} />
                </div>
                <div>
                  <p className="text-xl font-bold text-white leading-none tabular-nums">{item.value}</p>
                  <p className="text-[10px] text-gray-600 mt-0.5 font-medium">{item.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Save */}
          {dirty && (
            <button
              onClick={save}
              disabled={saving}
              className="flex items-center gap-1.5 px-3.5 py-2.5 bg-green-600/80 hover:bg-green-500 text-white text-[12px] font-semibold rounded-xl transition-all duration-200 animate-fade-in"
            >
              <Save size={13} />
              {saving ? 'Saving…' : 'Save'}
            </button>
          )}

          {/* View toggle */}
          <div className="flex glass-card-static !rounded-xl overflow-hidden !p-0 !border-[#2a2a4e]/40">
            <button
              onClick={() => setViewMode('board')}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-[12px] font-semibold transition-all duration-200 ${
                viewMode === 'board'
                  ? 'bg-green-600/20 text-green-300'
                  : 'text-gray-600 hover:text-white hover:bg-white/[0.03]'
              }`}
            >
              <LayoutGrid size={14} />
              Board
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-[12px] font-semibold transition-all duration-200 ${
                viewMode === 'list'
                  ? 'bg-green-600/20 text-green-300'
                  : 'text-gray-600 hover:text-white hover:bg-white/[0.03]'
              }`}
            >
              <List size={14} />
              List
            </button>
          </div>

          <button className="flex items-center gap-1.5 px-5 py-2.5 bg-green-600/90 hover:bg-green-500 text-white text-[12px] font-semibold rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-green-500/25 hover:-translate-y-0.5">
            <Plus size={14} />
            New Task
          </button>
        </div>
      </div>

      {/* ═══ FILTER BAR ═══ */}
      <div className="flex flex-wrap items-center gap-3 mb-6 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
        {/* Search */}
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600" />
          <input
            type="text"
            placeholder="Search tasks…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-10 pl-10 pr-4 bg-[#0f0a1a]/60 border border-[#2a2a4e]/40 rounded-xl text-[13px] text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/40 focus:ring-1 focus:ring-blue-500/20 transition-all duration-200 backdrop-blur-sm"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <Filter size={13} className="text-gray-600" />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 px-3.5 bg-[#0f0a1a]/60 border border-[#2a2a4e]/40 rounded-xl text-[12px] text-gray-400 focus:outline-none focus:border-blue-500/40 transition-all duration-200 appearance-none cursor-pointer backdrop-blur-sm font-medium"
          >
            <option value="all">All Status</option>
            <option value="backlog">To Do</option>
            <option value="doing">In Progress</option>
            <option value="waiting">In Review</option>
            <option value="done">Done</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="h-10 px-3.5 bg-[#0f0a1a]/60 border border-[#2a2a4e]/40 rounded-xl text-[12px] text-gray-400 focus:outline-none focus:border-blue-500/40 transition-all duration-200 appearance-none cursor-pointer backdrop-blur-sm font-medium"
          >
            <option value="all">All Priority</option>
            <option value="P0">🔥 Urgent</option>
            <option value="P1">⚡ High</option>
            <option value="P2">Medium</option>
            <option value="P3">Low</option>
          </select>

          <select
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            className="h-10 px-3.5 bg-[#0f0a1a]/60 border border-[#2a2a4e]/40 rounded-xl text-[12px] text-gray-400 focus:outline-none focus:border-blue-500/40 transition-all duration-200 appearance-none cursor-pointer backdrop-blur-sm font-medium"
          >
            <option value="all">All Assignees</option>
            {(board.assignees || []).map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>
      </div>

      {/* ═══ BOARD VIEW ═══ */}
      {viewMode === 'board' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 animate-fade-in-up" style={{ animationDelay: '150ms' }}>
          {filteredColumns.map((col) => {
            const config = columnConfig[col.id] || {
              label: col.title,
              color: '#6b7280',
              icon: CheckSquare,
            };
            return (
              <div key={col.id} className="min-w-0 flex flex-col">
                {/* Column Header */}
                <div className="mb-4">
                  {/* Color top border */}
                  <div
                    className="h-[3px] rounded-full mb-4"
                    style={{
                      background: `linear-gradient(90deg, ${config.color}, ${config.color}80, transparent)`,
                      boxShadow: `0 0 16px ${config.color}25`,
                    }}
                  />
                  <div className="flex items-center justify-between px-0.5">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: config.color,
                          boxShadow: `0 0 8px ${config.color}40`,
                        }}
                      />
                      <h3 className="text-[13px] font-bold text-white">{config.label}</h3>
                      <span
                        className="text-[10px] px-2 py-0.5 rounded-lg font-bold tabular-nums"
                        style={{
                          backgroundColor: `${config.color}12`,
                          color: config.color,
                          border: `1px solid ${config.color}20`,
                        }}
                      >
                        {col.items.length}
                      </span>
                    </div>
                    <button
                      className="w-7 h-7 rounded-lg hover:bg-white/[0.05] flex items-center justify-center text-gray-700 hover:text-white transition-all duration-200"
                      title="Add task"
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                </div>

                {/* Cards */}
                <div className="space-y-3 stagger-children flex-1">
                  {col.items.map((task) => (
                    <div key={task.id} className="animate-fade-in-up">
                      <TaskCard
                        title={task.title}
                        tags={generateTags(task)}
                        subtasksDone={col.id === 'done' ? 3 : Math.min(2, Math.floor(Math.random() * 3))}
                        subtasksTotal={3}
                        priority={mapPriority(task.priority)}
                        dueDate={getDueDateLabel(task) || undefined}
                        assignee={
                          task.assignee
                            ? {
                                name: task.assignee,
                                initials: task.assignee.slice(0, 2).toUpperCase(),
                                color: assigneeColors[task.assignee] || '#6b7280',
                              }
                            : undefined
                        }
                        assigneeOnline={task.assignee === 'Molty'}
                      />
                    </div>
                  ))}
                  {col.items.length === 0 && (
                    <div className="py-12 text-center">
                      <div className="text-gray-700 text-[12px]">No tasks</div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ═══ LIST VIEW ═══ */
        <div className="glass-card-static overflow-hidden animate-fade-in-up" style={{ animationDelay: '150ms' }}>
          {/* Header */}
          <div className="grid grid-cols-12 gap-4 px-5 py-3.5 border-b border-[#1e1a35]/60 text-[10px] font-bold text-gray-600 uppercase tracking-[0.15em]">
            <div className="col-span-5">Task</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-2">Priority</div>
            <div className="col-span-2">Assignee</div>
            <div className="col-span-1">Date</div>
          </div>

          {/* Rows */}
          <div className="stagger-children">
            {filteredColumns.flatMap((col) =>
              col.items.map((task) => {
                const config = columnConfig[col.id];
                const prio = mapPriority(task.priority);
                const isUrgent = task.priority === 'P0';
                return (
                  <div
                    key={task.id}
                    className={`
                      grid grid-cols-12 gap-4 px-5 py-3.5 border-b border-[#1e1a35]/30
                      hover:bg-white/[0.015] transition-all duration-200 cursor-pointer group animate-fade-in-up
                      ${isUrgent ? 'bg-red-500/[0.02]' : ''}
                    `}
                  >
                    <div className="col-span-5 flex items-center gap-2.5 min-w-0">
                      {isUrgent && <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse-glow shrink-0" />}
                      <span className="text-[13px] text-white font-medium truncate group-hover:text-green-200 transition-colors duration-200">
                        {task.title}
                      </span>
                    </div>
                    <div className="col-span-2 flex items-center">
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold"
                        style={{
                          backgroundColor: `${config?.color || '#6b7280'}10`,
                          color: config?.color || '#6b7280',
                          border: `1px solid ${config?.color || '#6b7280'}20`,
                        }}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: config?.color }}
                        />
                        {config?.label || col.title}
                      </span>
                    </div>
                    <div className="col-span-2 flex items-center">
                      <span
                        className={`text-[11px] font-semibold ${
                          prio === 'Urgent'
                            ? 'text-red-400'
                            : prio === 'High'
                            ? 'text-orange-400'
                            : prio === 'Medium'
                            ? 'text-yellow-400'
                            : 'text-gray-500'
                        }`}
                      >
                        {prio === 'Urgent' ? '🔥 ' : prio === 'High' ? '⚡ ' : ''}
                        {prio}
                      </span>
                    </div>
                    <div className="col-span-2 flex items-center">
                      {task.assignee && (
                        <div className="flex items-center gap-2">
                          <span
                            className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold text-white shrink-0"
                            style={{ backgroundColor: assigneeColors[task.assignee] || '#6b7280' }}
                          >
                            {task.assignee.slice(0, 2).toUpperCase()}
                          </span>
                          <span className="text-[12px] text-gray-400">{task.assignee}</span>
                        </div>
                      )}
                    </div>
                    <div className="col-span-1 flex items-center">
                      <span className="text-[11px] text-gray-600 tabular-nums">{getDueDateLabel(task)}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {filteredColumns.every((c) => c.items.length === 0) && (
            <div className="px-5 py-16 text-center text-[13px] text-gray-600">
              No tasks match your filters.
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
