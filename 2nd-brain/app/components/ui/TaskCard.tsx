'use client';

import { Calendar, CircleDot } from 'lucide-react';

export type Priority = 'Urgent' | 'High' | 'Medium' | 'Low';
export interface TaskTag { label: string; color?: string; }
export interface TaskCardProps {
  title: string; tags?: TaskTag[]; subtasksDone?: number; subtasksTotal?: number;
  priority?: Priority; dueDate?: string;
  assignee?: { name: string; avatarUrl?: string; initials?: string; color?: string; };
  assigneeOnline?: boolean; onClick?: () => void;
}

const prioStyle: Record<Priority, { bg: string; text: string; border: string; bar: string }> = {
  Urgent: { bg: 'rgba(239,68,68,0.12)',  text: '#f87171', border: 'rgba(239,68,68,0.25)',  bar: '#ef4444' },
  High:   { bg: 'rgba(245,158,11,0.12)', text: '#fbbf24', border: 'rgba(245,158,11,0.25)', bar: '#f59e0b' },
  Medium: { bg: 'rgba(34,197,94,0.12)',  text: '#4ade80', border: 'rgba(34,197,94,0.25)',  bar: '#22c55e' },
  Low:    { bg: 'rgba(107,114,128,0.12)',text: '#9ca3af', border: 'rgba(107,114,128,0.25)',bar: '#6b7280' },
};

const tagColors = ['#3b82f6','#22c55e','#f59e0b','#ef4444','#06b6d4','#ec4899','#8b5cf6'];

export function TaskCard({
  title, tags = [], subtasksDone = 0, subtasksTotal = 0,
  priority, dueDate, assignee, assigneeOnline, onClick,
}: TaskCardProps) {
  const ps = priority ? prioStyle[priority] : null;
  const pct = subtasksTotal > 0 ? (subtasksDone / subtasksTotal) * 100 : 0;
  const barColor = ps?.bar ?? '#3b82f6';

  return (
    <div onClick={onClick} className="bg-[#12102a]/80 border border-[#2a2a4e]/50 rounded-2xl p-4 hover:border-purple-500/25 hover:bg-[#16143a]/80 hover:shadow-lg hover:shadow-purple-500/5 hover:-translate-y-0.5 transition-all duration-300 cursor-pointer backdrop-blur-sm group">
      {/* Tags */}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {tags.map((t, i) => {
            const c = t.color ?? tagColors[i % tagColors.length];
            return <span key={`${t.label}-${i}`} className="px-2.5 py-[3px] rounded-lg text-[10px] font-semibold tracking-wide" style={{ backgroundColor: `${c}12`, border: `1px solid ${c}25`, color: c }}>{t.label}</span>;
          })}
        </div>
      )}

      {/* Title */}
      <h3 className="text-[13px] font-semibold text-white mb-3 leading-snug group-hover:text-purple-200 transition-colors">{title}</h3>

      {/* Subtasks */}
      {subtasksTotal > 0 && (
        <div className="mb-3">
          <div className="flex items-center gap-2 mb-2">
            <CircleDot size={12} className="text-gray-600" />
            <span className="text-[11px] text-gray-500 font-medium">{subtasksDone}/{subtasksTotal} subtasks</span>
          </div>
          <div className="w-full h-[5px] bg-[#1e1a35] rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: barColor, boxShadow: `0 0 8px ${barColor}40` }} />
          </div>
        </div>
      )}

      {/* Bottom */}
      <div className="flex items-center justify-between mt-1">
        <div className="flex items-center gap-2.5">
          {ps && priority && (
            <span className="flex items-center gap-1.5 px-2 py-[3px] rounded-lg text-[10px] font-bold" style={{ backgroundColor: ps.bg, border: `1px solid ${ps.border}`, color: ps.text }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: ps.bar }} />{priority}
            </span>
          )}
          {dueDate && <span className="flex items-center gap-1 text-[11px] text-gray-600 font-medium"><Calendar size={10} />{dueDate}</span>}
        </div>
        {assignee && (
          <div className="relative">
            {assignee.avatarUrl
              ? <img src={assignee.avatarUrl} alt={assignee.name} className="w-7 h-7 rounded-full object-cover ring-2 ring-[#12102a]" />
              : <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white ring-2 ring-[#12102a]" style={{ backgroundColor: assignee.color ?? '#8b5cf6' }}>{assignee.initials ?? assignee.name.split(' ').map(n=>n[0]).join('')}</div>}
            {assigneeOnline && <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-green-500 border-2 border-[#12102a]" style={{ boxShadow: '0 0 6px rgba(34,197,94,0.5)' }} />}
          </div>
        )}
      </div>
    </div>
  );
}
