'use client';

import { useEffect, useState } from 'react';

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

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/va-tasks');
      const json = await res.json();
      setTasks(json);
      setCustomNote(json.notes || '');
    } catch (err) {
      console.error('Failed to load:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleTask = async (taskId: string) => {
    if (!tasks) return;
    
    const updated = {
      ...tasks,
      tasks: tasks.tasks.map(t => 
        t.id === taskId ? { ...t, done: !t.done } : t
      )
    };
    setTasks(updated);

    // Save to server
    await fetch('/api/va-tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle', taskId })
    });
  };

  const saveNotes = async () => {
    await fetch('/api/va-tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'saveNotes', notes: customNote })
    });
  };

  const formatTime = (time?: string) => {
    if (!time) return '';
    return time;
  };

  const completedCount = tasks?.tasks.filter(t => t.done).length || 0;
  const totalCount = tasks?.tasks.length || 0;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white p-6">
        <div className="max-w-2xl mx-auto animate-pulse space-y-4">
          <div className="h-8 bg-gray-800 rounded w-48"></div>
          <div className="h-64 bg-gray-800 rounded-xl"></div>
        </div>
      </div>
    );
  }

  const today = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  const highPriorityTasks = tasks?.tasks.filter(t => t.priority === 'high' && !t.done) || [];
  const otherTasks = tasks?.tasks.filter(t => t.priority !== 'high' || t.done) || [];

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#0a0a0a]/95 backdrop-blur border-b border-gray-800/50">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold">📋 VA Daily Tasks</h1>
            <p className="text-xs text-gray-500">{today}</p>
          </div>
          
          <button 
            onClick={fetchTasks}
            className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Progress */}
        <div className="bg-gray-800/30 rounded-2xl p-5 border border-gray-700/30">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium">Today's Progress</span>
            <span className="text-sm text-gray-400">{completedCount}/{totalCount} complete</span>
          </div>
          <div className="h-3 bg-gray-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-green-500 to-emerald-400 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          {progress === 100 && (
            <p className="text-green-400 text-sm mt-2 text-center">🎉 All tasks complete!</p>
          )}
        </div>

        {/* High Priority */}
        {highPriorityTasks.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-red-400 uppercase tracking-wide mb-3 flex items-center gap-2">
              <span>🔴</span> High Priority
            </h2>
            <div className="space-y-2">
              {highPriorityTasks.map(task => (
                <TaskCard key={task.id} task={task} onToggle={toggleTask} />
              ))}
            </div>
          </div>
        )}

        {/* Other Tasks */}
        {otherTasks.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">
              Tasks
            </h2>
            <div className="space-y-2">
              {otherTasks.map(task => (
                <TaskCard key={task.id} task={task} onToggle={toggleTask} />
              ))}
            </div>
          </div>
        )}

        {/* No Tasks */}
        {(tasks?.tasks.length || 0) === 0 && (
          <div className="text-center py-12 text-gray-500">
            <p className="text-4xl mb-4">✨</p>
            <p>No tasks for today</p>
            <p className="text-sm mt-2">Tasks are auto-generated based on account schedules</p>
          </div>
        )}

        {/* Notes Section */}
        <div className="bg-gray-800/30 rounded-2xl p-5 border border-gray-700/30">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">
            📝 Notes for VA
          </h2>
          <textarea
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
            onBlur={saveNotes}
            placeholder="Add instructions or notes for the VA..."
            className="w-full h-24 bg-gray-800/50 rounded-xl p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          <a 
            href="/ig-tracker/posts"
            className="bg-gray-800/30 rounded-xl p-4 border border-gray-700/30 hover:bg-gray-800/50 transition-colors"
          >
            <span className="text-xl">📹</span>
            <p className="text-sm font-medium mt-2">View Posts</p>
          </a>
          <a 
            href="/ig-tracker/health"
            className="bg-gray-800/30 rounded-xl p-4 border border-gray-700/30 hover:bg-gray-800/50 transition-colors"
          >
            <span className="text-xl">🏥</span>
            <p className="text-sm font-medium mt-2">Account Health</p>
          </a>
        </div>
      </main>
    </div>
  );
}

function TaskCard({ task, onToggle }: { task: Task; onToggle: (id: string) => void }) {
  return (
    <div 
      onClick={() => onToggle(task.id)}
      className={`flex items-start gap-4 p-4 rounded-xl cursor-pointer transition-all ${
        task.done 
          ? 'bg-gray-800/20 opacity-60' 
          : 'bg-gray-800/40 hover:bg-gray-800/60'
      }`}
    >
      {/* Checkbox */}
      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${
        task.done 
          ? 'bg-green-500 border-green-500' 
          : task.priority === 'high' 
            ? 'border-red-400' 
            : 'border-gray-500'
      }`}>
        {task.done && (
          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className={`font-medium ${task.done ? 'line-through text-gray-500' : ''}`}>
            {task.action}
          </span>
          {task.time && (
            <span className="text-xs text-gray-500 bg-gray-700/50 px-2 py-0.5 rounded">
              {task.time}
            </span>
          )}
        </div>
        
        <p className="text-sm text-gray-400 mt-0.5">@{task.account}</p>
        
        {task.details && (
          <p className="text-xs text-gray-500 mt-1">{task.details}</p>
        )}
      </div>
    </div>
  );
}
