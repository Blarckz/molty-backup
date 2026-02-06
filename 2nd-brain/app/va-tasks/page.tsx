'use client';

import { useEffect, useState } from 'react';
import { CheckCircle, Circle, RefreshCw, Flame, ClipboardList } from 'lucide-react';
import Link from 'next/link';
import { DashboardLayout } from '@/app/components/ui';

interface Task {
  id: string;
  account: string;
  action: string;
  time?: string;
  details?: string;
  done: boolean;
  priority: 'high' | 'medium' | 'low';
}

interface DailyTasks {
  date: string;
  tasks: Task[];
  notes: string;
}

export default function VATasksPage() {
  const [tasks, setTasks] = useState<DailyTasks | null>(null);
  const [loading, setLoading] = useState(true);
  const [customNote, setCustomNote] = useState('');

  useEffect(() => { fetchTasks(); }, []);

  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/va-tasks');
      const json = await res.json();
      setTasks(json);
      setCustomNote(json.notes || '');
    } catch (err) { console.error('Failed to load:', err); }
    finally { setLoading(false); }
  };

  const toggleTask = async (taskId: string) => {
    if (!tasks) return;
    const updated = { ...tasks, tasks: tasks.tasks.map(t => t.id === taskId ? { ...t, done: !t.done } : t) };
    setTasks(updated);
    await fetch('/api/va-tasks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'toggle', taskId }) });
  };

  const saveNotes = async () => {
    await fetch('/api/va-tasks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'saveNotes', notes: customNote }) });
  };

  const completedCount = tasks?.tasks.filter(t => t.done).length || 0;
  const totalCount = tasks?.tasks.length || 0;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const highPriorityTasks = tasks?.tasks.filter(t => t.priority === 'high' && !t.done) || [];
  const otherTasks = tasks?.tasks.filter(t => t.priority !== 'high' || t.done) || [];

  if (loading) return (
    <DashboardLayout title="VA Tasks" subtitle={today}>
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    </DashboardLayout>
  );

  return (
    <DashboardLayout title="VA Tasks" subtitle={today}>
      {/* Refresh */}
      <div className="flex justify-end mb-4">
        <button onClick={fetchTasks} className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium glass text-gray-400 hover:text-purple-300 transition-all">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      <div className="max-w-3xl space-y-5">
        {/* Progress */}
        <div className="glass-static p-5 animate-fade-in-up">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-white">Today's Progress</span>
            <span className="text-xs text-gray-500 font-mono">{completedCount}/{totalCount}</span>
          </div>
          <div className="h-2.5 bg-[var(--bg-base)] rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }} />
          </div>
          {progress === 100 && (
            <p className="text-green-400 text-xs mt-2 text-center flex items-center justify-center gap-1">
              <CheckCircle size={14} /> All tasks complete!
            </p>
          )}
        </div>

        {/* High Priority */}
        {highPriorityTasks.length > 0 && (
          <div className="animate-fade-in-up" style={{ animationDelay: '80ms' }}>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse-glow" />
              <h2 className="text-[10px] font-bold uppercase tracking-widest text-red-400">High Priority</h2>
            </div>
            <div className="space-y-2 stagger">
              {highPriorityTasks.map(task => (
                <TaskCard key={task.id} task={task} onToggle={toggleTask} />
              ))}
            </div>
          </div>
        )}

        {/* Other Tasks */}
        {otherTasks.length > 0 && (
          <div className="animate-fade-in-up" style={{ animationDelay: '160ms' }}>
            <h2 className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-3">Tasks</h2>
            <div className="space-y-2 stagger">
              {otherTasks.map(task => (
                <TaskCard key={task.id} task={task} onToggle={toggleTask} />
              ))}
            </div>
          </div>
        )}

        {/* No Tasks */}
        {(tasks?.tasks.length || 0) === 0 && (
          <div className="glass-static p-12 text-center animate-fade-in">
            <span className="text-4xl block mb-3">✨</span>
            <p className="text-gray-400">No tasks for today</p>
            <p className="text-xs text-gray-600 mt-2">Tasks are auto-generated based on account schedules</p>
          </div>
        )}

        {/* Notes */}
        <div className="glass-static p-5 animate-fade-in-up" style={{ animationDelay: '240ms' }}>
          <h2 className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-3 flex items-center gap-1.5">
            <ClipboardList size={12} /> Notes for VA
          </h2>
          <textarea
            value={customNote} onChange={(e) => setCustomNote(e.target.value)} onBlur={saveNotes}
            placeholder="Add instructions or notes..."
            className="w-full h-24 bg-[var(--bg-base)] rounded-xl p-3 text-sm text-white placeholder-gray-600 border border-[var(--border-muted)] resize-none focus:outline-none focus:border-purple-500/40 transition-colors"
          />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3 animate-fade-in-up" style={{ animationDelay: '320ms' }}>
          <Link href="/ig-tracker/posts" className="glass p-4 group">
            <span className="text-lg">📹</span>
            <p className="text-xs font-medium mt-2 text-white group-hover:text-purple-200 transition-colors">View Posts</p>
          </Link>
          <Link href="/ig-tracker/health" className="glass p-4 group">
            <span className="text-lg">🏥</span>
            <p className="text-xs font-medium mt-2 text-white group-hover:text-purple-200 transition-colors">Account Health</p>
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}

function TaskCard({ task, onToggle }: { task: Task; onToggle: (id: string) => void }) {
  return (
    <div
      onClick={() => onToggle(task.id)}
      className={`glass flex items-start gap-3 p-4 cursor-pointer animate-fade-in-up group transition-all ${
        task.done ? 'opacity-50' : ''
      } ${task.priority === 'high' && !task.done ? 'animate-breathe-red !border-red-500/20' : ''}`}
    >
      {/* Checkbox */}
      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all ${
        task.done
          ? 'bg-green-500 border-green-500'
          : task.priority === 'high'
            ? 'border-red-400/50'
            : 'border-gray-600'
      }`}>
        {task.done && (
          <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className={`text-sm font-medium ${task.done ? 'line-through text-gray-600' : 'text-white group-hover:text-purple-200'} transition-colors`}>
            {task.action}
          </span>
          {task.time && (
            <span className="text-[10px] text-gray-600 bg-white/[.03] px-2 py-0.5 rounded-md font-mono">{task.time}</span>
          )}
        </div>
        <p className="text-xs text-gray-500 mt-0.5">@{task.account}</p>
        {task.details && <p className="text-[10px] text-gray-600 mt-1">{task.details}</p>}
      </div>
    </div>
  );
}
