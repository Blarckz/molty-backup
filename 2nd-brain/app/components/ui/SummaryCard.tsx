'use client';

import { TrendingUp, TrendingDown } from 'lucide-react';

export interface SummaryCardProps {
  label: string; value: number | string; icon: React.ElementType;
  iconColor?: string; iconBg?: string; changePercent?: number; changeLabel?: string;
}

const palette: Record<string, { bg: string; text: string; glow: string }> = {
  purple: { bg: 'rgba(139,92,246,0.15)',  text: '#a78bfa', glow: 'rgba(139,92,246,0.25)' },
  green:  { bg: 'rgba(34,197,94,0.15)',   text: '#4ade80', glow: 'rgba(34,197,94,0.25)' },
  blue:   { bg: 'rgba(59,130,246,0.15)',   text: '#60a5fa', glow: 'rgba(59,130,246,0.25)' },
  orange: { bg: 'rgba(245,158,11,0.15)',   text: '#fbbf24', glow: 'rgba(245,158,11,0.25)' },
  red:    { bg: 'rgba(239,68,68,0.15)',    text: '#f87171', glow: 'rgba(239,68,68,0.25)' },
  cyan:   { bg: 'rgba(6,182,212,0.15)',    text: '#22d3ee', glow: 'rgba(6,182,212,0.25)' },
};

export function SummaryCard({ label, value, icon: Icon, iconColor = 'purple', changePercent, changeLabel = 'vs last week' }: SummaryCardProps) {
  const c = palette[iconColor] ?? palette.purple;
  const pos = (changePercent ?? 0) >= 0;
  return (
    <div className="glass-glow flex-1 min-w-[160px] p-5 cursor-default">
      <div className="flex items-start justify-between mb-4">
        <span className="text-[13px] text-gray-400 font-medium">{label}</span>
        <div className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0" style={{ backgroundColor: c.bg, boxShadow: `0 0 20px ${c.glow}` }}>
          <Icon size={20} style={{ color: c.text }} />
        </div>
      </div>
      <p className="text-[32px] font-bold text-white mb-2 leading-none tracking-tight">{value}</p>
      {changePercent !== undefined && (
        <div className="flex items-center gap-1.5">
          {pos
            ? <div className="flex items-center gap-1 text-green-400"><TrendingUp size={13} /><span className="text-[12px] font-semibold">+{changePercent}%</span></div>
            : <div className="flex items-center gap-1 text-red-400"><TrendingDown size={13} /><span className="text-[12px] font-semibold">{changePercent}%</span></div>}
          <span className="text-[11px] text-gray-600">{changeLabel}</span>
        </div>
      )}
    </div>
  );
}
