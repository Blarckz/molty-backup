'use client';

import { useEffect, useMemo, useState } from 'react';
import { Zap, Clock, Target, AlertCircle } from 'lucide-react';

type Status = {
  ts?: number;
  active_task?: string;
  mood?: string;
  last_update?: string;
  queue?: string[];
  schedule?: Array<{ time: string; task: string }>;
};

type Task = { id: string; title: string; notes?: string; priority?: string; assignee?: string };
type Column = { id: string; title: string; items: Task[] };
type Board = { columns: Column[]; assignees?: string[] };

export default function MissionControl() {
  const [status, setStatus] = useState<Status>({});
  const [board, setBoard] = useState<Board>({ columns: [] });

  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const tick = async () => {
      const [s, t] = await Promise.all([
        fetch('/api/status', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({})),
        fetch('/api/tasks', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({ columns: [] })),
      ]);
      setStatus(s as Status);
      setBoard(t as Board);
    };
    tick();
    const id = setInterval(tick, 5000);
    return () => clearInterval(id);
  }, []);

  const stale = useMemo(() => {
    const ts = typeof status.ts === 'number' ? status.ts : Date.parse(String(status.last_update || ''));
    if (!Number.isFinite(ts)) return true;
    return now - ts > 2 * 60 * 1000;
  }, [status.ts, status.last_update, now]);

  const doing = board.columns.find((c) => c.id === 'doing')?.items || [];
  const waiting = board.columns.find((c) => c.id === 'waiting')?.items || [];
  const inFlight = [...doing, ...waiting].slice(0, 8);

  const petar = useMemo(() => {
    const cols = ['backlog', 'doing', 'waiting'];
    const items: Array<{ col: string; title: string; priority?: string; notes?: string }> = [];
    board.columns
      .filter((c) => cols.includes(c.id))
      .forEach((c) => {
        (c.items || []).filter((t) => t.assignee === 'Petar').forEach((t) => {
          items.push({ col: c.title, title: t.title, priority: t.priority, notes: t.notes });
        });
      });
    return items.slice(0, 6);
  }, [board.columns]);

  return (
    <main className="min-h-[calc(100vh-48px)] flex flex-col md:flex-row bg-[#0d1117]">
      {/* Sidebar - stacks on top on mobile */}
      <aside className="w-full md:w-80 flex-shrink-0 border-b md:border-b-0 md:border-r border-[#21262d] bg-[#161b22] p-3 md:p-4 flex flex-col gap-3 md:gap-4">
        {/* Status card */}
        <div className="rounded-lg p-4 bg-[#21262d] border border-[#30363d]">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Zap size={16} className="text-[#58a6ff]" />
              <span className="text-sm font-semibold text-[#e6edf3]">Molty Status</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${stale ? 'bg-[#6e7681]' : 'bg-[#3fb950]'}`} />
              <span className="text-xs font-mono text-[#6e7681]">
                {stale ? 'stale' : (status.mood || 'online')}
              </span>
            </div>
          </div>
          
          <div className="text-sm text-[#e6edf3]">
            {status.active_task || (stale ? 'No recent updates' : 'Idle')}
          </div>
          
          <div className="text-xs mt-2 font-mono text-[#6e7681]">
            {status.last_update || ''}
          </div>

          {(status.queue || []).length > 0 && (
            <div className="mt-4 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#6e7681]">Queue</div>
              {(status.queue || []).slice(0, 3).map((q, i) => (
                <div key={i} className="text-xs px-2 py-1.5 rounded bg-[#0d1117] text-[#8b949e]">{q}</div>
              ))}
            </div>
          )}
        </div>

        {/* Schedule */}
        <div className="rounded-lg p-4 bg-[#21262d] border border-[#30363d]">
          <div className="flex items-center gap-2 mb-3">
            <Clock size={16} className="text-[#d29922]" />
            <span className="text-sm font-semibold text-[#e6edf3]">Schedule</span>
          </div>
          <div className="space-y-2">
            {(status.schedule || []).slice(0, 6).map((s, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span className="font-mono text-[#6e7681]">{s.time}</span>
                <span className="text-[#8b949e]">{s.task}</span>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* Main */}
      <section className="flex-1 p-3 md:p-6 overflow-y-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          {/* Tasks in flight */}
          <div className="rounded-lg bg-[#161b22] border border-[#21262d]">
            <div className="px-4 py-3 border-b border-[#21262d] flex items-center gap-2">
              <AlertCircle size={16} className="text-[#f85149]" />
              <span className="font-semibold text-[#e6edf3]">In Flight</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-[#21262d] text-[#6e7681]">{inFlight.length}</span>
            </div>
            <div className="p-4 space-y-3">
              {inFlight.length === 0 && <div className="text-sm text-[#6e7681]">No tasks in flight.</div>}
              {inFlight.map((t) => (
                <div key={t.id} className="rounded-lg p-3 bg-[#21262d] border border-[#30363d]">
                  <div className="flex justify-between gap-3">
                    <div className="text-sm font-medium text-[#e6edf3]">{t.title}</div>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[#0d1117] text-[#6e7681] flex-shrink-0">
                      {t.assignee || '—'}
                    </span>
                  </div>
                  {t.notes && <div className="text-xs mt-1 text-[#6e7681]">{t.notes}</div>}
                </div>
              ))}
            </div>
          </div>

          {/* Your focus */}
          <div className="rounded-lg bg-[#161b22] border border-[#21262d]">
            <div className="px-4 py-3 border-b border-[#21262d] flex items-center gap-2">
              <Target size={16} className="text-[#3fb950]" />
              <span className="font-semibold text-[#e6edf3]">Your Focus</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-[#21262d] text-[#6e7681]">Petar</span>
            </div>
            <div className="p-4 space-y-3">
              {petar.length === 0 && <div className="text-sm text-[#6e7681]">No tasks assigned to you.</div>}
              {petar.map((t, i) => (
                <div key={i} className="rounded-lg p-3 bg-[#21262d] border border-[#30363d]">
                  <div className="flex justify-between gap-3">
                    <div className="text-sm font-medium text-[#e6edf3]">{t.title}</div>
                    {t.priority && (
                      <span className={`text-xs px-2 py-0.5 rounded-full font-mono flex-shrink-0 ${
                        t.priority === 'P0' ? 'bg-[#f85149] text-white' : 'bg-[#0d1117] text-[#6e7681]'
                      }`}>
                        {t.priority}
                      </span>
                    )}
                  </div>
                  <div className="text-xs mt-1 text-[#6e7681]">{t.col}</div>
                  {t.notes && <div className="text-xs mt-2 text-[#8b949e]">{t.notes}</div>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
