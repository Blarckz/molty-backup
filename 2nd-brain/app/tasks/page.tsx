'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, Save, GripVertical } from 'lucide-react';

type Task = { id: string; title: string; notes?: string; priority?: string; assignee?: string };
type Column = { id: string; title: string; items: Task[] };
type Board = { columns: Column[]; assignees?: string[] };

const defaultBoard: Board = {
  columns: [
    { id: 'backlog', title: 'Backlog', items: [] },
    { id: 'doing', title: 'Doing', items: [] },
    { id: 'waiting', title: 'Waiting', items: [] },
    { id: 'done', title: 'Done', items: [] },
  ],
  assignees: ['Petar', 'Molty', 'VA', 'Partner'],
};

const columnColors: Record<string, string> = {
  backlog: '#6e7681',
  doing: '#58a6ff',
  waiting: '#d29922',
  done: '#3fb950',
};

export default function TasksPage() {
  const [board, setBoard] = useState<Board>(defaultBoard);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dragItem, setDragItem] = useState<{ colId: string; taskId: string } | null>(null);

  useEffect(() => {
    fetch('/api/tasks', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (d.columns?.length) setBoard(d);
      });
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

  const addTask = (colId: string) => {
    const newTask: Task = {
      id: `task-${crypto.randomUUID()}`,
      title: 'New Task',
      assignee: 'Petar',
    };
    setBoard((b) => ({
      ...b,
      columns: b.columns.map((c) => (c.id === colId ? { ...c, items: [...c.items, newTask] } : c)),
    }));
    setDirty(true);
  };

  const updateTask = (colId: string, taskId: string, patch: Partial<Task>) => {
    setBoard((b) => ({
      ...b,
      columns: b.columns.map((c) =>
        c.id === colId ? { ...c, items: c.items.map((t) => (t.id === taskId ? { ...t, ...patch } : t)) } : c
      ),
    }));
    setDirty(true);
  };

  const deleteTask = (colId: string, taskId: string) => {
    setBoard((b) => ({
      ...b,
      columns: b.columns.map((c) => (c.id === colId ? { ...c, items: c.items.filter((t) => t.id !== taskId) } : c)),
    }));
    setDirty(true);
  };

  const handleDragStart = (colId: string, taskId: string) => {
    setDragItem({ colId, taskId });
  };

  const handleDrop = (targetColId: string) => {
    if (!dragItem) return;
    if (dragItem.colId === targetColId) {
      setDragItem(null);
      return;
    }
    const srcCol = board.columns.find((c) => c.id === dragItem.colId);
    const task = srcCol?.items.find((t) => t.id === dragItem.taskId);
    if (!task) return;

    setBoard((b) => ({
      ...b,
      columns: b.columns.map((c) => {
        if (c.id === dragItem.colId) return { ...c, items: c.items.filter((t) => t.id !== dragItem.taskId) };
        if (c.id === targetColId) return { ...c, items: [...c.items, task] };
        return c;
      }),
    }));
    setDirty(true);
    setDragItem(null);
  };

  return (
    <main className="min-h-[calc(100vh-48px)] p-3 md:p-6 bg-[#0d1117]">
      <div className="flex items-center justify-between mb-4 md:mb-6">
        <h1 className="text-lg md:text-2xl font-bold text-[#e6edf3]">Task Board</h1>
        <button
          onClick={save}
          disabled={!dirty || saving}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-colors border ${
            dirty 
              ? 'bg-[#3fb950] border-[#3fb950] text-white hover:bg-[#2ea043]' 
              : 'bg-[#21262d] border-[#30363d] text-[#6e7681] cursor-not-allowed opacity-60'
          }`}
        >
          <Save size={16} /> {saving ? 'Saving…' : 'Save'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {board.columns.map((col) => (
          <div
            key={col.id}
            className="rounded-lg overflow-hidden bg-[#161b22] border border-[#21262d]"
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDrop(col.id)}
          >
            <div 
              className="px-4 py-3 flex items-center justify-between border-b border-[#21262d]"
              style={{ borderLeft: `3px solid ${columnColors[col.id] || '#30363d'}` }}
            >
              <div className="font-semibold text-[#e6edf3]">{col.title}</div>
              <div className="flex items-center gap-2">
                <span className="text-xs px-2 py-0.5 rounded-full bg-[#21262d] text-[#6e7681]">{col.items.length}</span>
                <button
                  onClick={() => addTask(col.id)}
                  className="p-1 rounded bg-[#21262d] hover:bg-[#30363d] text-[#8b949e]"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            <div className="p-2 space-y-2 min-h-[200px]">
              {col.items.map((task) => (
                <div
                  key={task.id}
                  draggable
                  onDragStart={() => handleDragStart(col.id, task.id)}
                  className="rounded-lg p-3 cursor-grab active:cursor-grabbing bg-[#21262d] border border-[#30363d] hover:border-[#8b949e]"
                >
                  <div className="flex items-start gap-2">
                    <GripVertical size={14} className="mt-1 flex-shrink-0 text-[#6e7681]" />
                    <div className="flex-1 min-w-0">
                      <input
                        value={task.title}
                        onChange={(e) => updateTask(col.id, task.id, { title: e.target.value })}
                        className="w-full bg-transparent text-sm font-medium outline-none text-[#e6edf3]"
                      />
                      <textarea
                        value={task.notes || ''}
                        onChange={(e) => updateTask(col.id, task.id, { notes: e.target.value })}
                        placeholder="Notes…"
                        rows={2}
                        className="w-full mt-2 bg-transparent text-xs outline-none resize-none text-[#6e7681] placeholder-[#484f58]"
                      />
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <select
                      value={task.assignee || ''}
                      onChange={(e) => updateTask(col.id, task.id, { assignee: e.target.value })}
                      className="text-xs rounded px-2 py-1 outline-none bg-[#0d1117] border border-[#30363d] text-[#8b949e]"
                    >
                      <option value="">—</option>
                      {(board.assignees || []).map((a) => (
                        <option key={a} value={a}>{a}</option>
                      ))}
                    </select>
                    <select
                      value={task.priority || ''}
                      onChange={(e) => updateTask(col.id, task.id, { priority: e.target.value })}
                      className="text-xs rounded px-2 py-1 outline-none bg-[#0d1117] border border-[#30363d] text-[#8b949e]"
                    >
                      <option value="">—</option>
                      <option value="P0">P0</option>
                      <option value="P1">P1</option>
                      <option value="P2">P2</option>
                    </select>
                    <button
                      onClick={() => deleteTask(col.id, task.id)}
                      className="p-1 rounded text-[#6e7681] hover:text-[#f85149] hover:bg-[#f8514922]"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
