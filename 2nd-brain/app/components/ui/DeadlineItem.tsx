'use client';

import { Clock } from 'lucide-react';
import type { Priority } from './TaskCard';

export interface DeadlineItemProps {
  taskName: string; projectName?: string; priority?: Priority; daysLeft: number; onClick?: () => void;
}

const barColor: Record<Priority, string> = { Urgent: '#ef4444', High: '#f59e0b', Medium: '#3b82f6', Low: '#6b7280' };
const badge: Record<Priority, { bg: string; text: string; border: string }> = {
  Urgent: { bg: 'rgba(239,68,68,0.12)', text: '#f87171', border: 'rgba(239,68,68,0.25)' },
  High:   { bg: 'rgba(245,158,11,0.12)',text: '#fbbf24', border: 'rgba(245,158,11,0.25)' },
  Medium: { bg: 'rgba(59,130,246,0.12)',text: '#60a5fa', border: 'rgba(59,130,246,0.25)' },
  Low:    { bg: 'rgba(107,114,128,0.12)',text:'#9ca3af', border: 'rgba(107,114,128,0.25)' },
};

export function DeadlineItem({ taskName, projectName, priority = 'Medium', daysLeft, onClick }: DeadlineItemProps) {
  const bc = barColor[priority];
  const b = badge[priority];
  const overdue = daysLeft < 0;
  const urgent = daysLeft <= 3 && daysLeft >= 0;
  const txt = overdue ? `${Math.abs(daysLeft)} days overdue` : daysLeft === 0 ? 'Due today' : daysLeft === 1 ? '1 day left' : `${daysLeft} days left`;

  return (
    <div onClick={onClick} className="flex items-center gap-3.5 py-3.5 px-2 hover:bg-white/[.02] rounded-xl transition-all cursor-pointer group">
      <div className="w-[3px] h-10 rounded-full shrink-0" style={{ backgroundColor: bc, boxShadow: `0 0 8px ${bc}30` }} />
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-semibold text-white truncate group-hover:text-purple-200 transition-colors">{taskName}</p>
        <div className="flex items-center gap-2.5 mt-1">
          {projectName && <span className="text-[11px] text-gray-600 truncate">{projectName}</span>}
          <span className="px-1.5 py-[1px] rounded-md text-[9px] font-bold tracking-wide" style={{ backgroundColor: b.bg, border: `1px solid ${b.border}`, color: b.text }}>{priority}</span>
        </div>
      </div>
      <div className={`flex items-center gap-1.5 shrink-0 text-[12px] font-medium ${overdue ? 'text-red-400' : urgent ? 'text-orange-400' : 'text-gray-500'}`}>
        {(overdue || urgent) && <Clock size={12} />}
        <span>{txt}</span>
      </div>
    </div>
  );
}
