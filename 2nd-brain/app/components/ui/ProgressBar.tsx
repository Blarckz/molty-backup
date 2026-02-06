'use client';

export interface ProgressBarProps {
  label?: string; percent: number; color?: string; showPercent?: boolean;
  icon?: React.ReactNode; subtitle?: string; size?: 'sm' | 'md' | 'lg';
}

const h = { sm: 'h-1', md: 'h-1.5', lg: 'h-2.5' };

export function ProgressBar({ label, percent, color = '#3b82f6', showPercent = true, icon, subtitle, size = 'md' }: ProgressBarProps) {
  const p = Math.max(0, Math.min(100, percent));
  const hex = color.startsWith('#');
  const pc = p >= 75 ? 'text-green-400' : p >= 40 ? 'text-blue-400' : p >= 10 ? 'text-orange-400' : 'text-gray-500';

  return (
    <div className="w-full">
      {(label || subtitle || showPercent) && (
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 min-w-0">
            {icon && <div className="shrink-0">{icon}</div>}
            {label && <span className="text-sm font-medium text-white truncate">{label}</span>}
            {subtitle && <span className="text-[11px] text-gray-500 shrink-0">{subtitle}</span>}
          </div>
          {showPercent && <span className={`text-xs font-bold ${pc} shrink-0 ml-2 tabular-nums`}>{p}%</span>}
        </div>
      )}
      <div className={`w-full ${h[size]} bg-[#1e1a35] rounded-full overflow-hidden`}>
        <div className={`h-full rounded-full transition-all duration-700 ${!hex ? color : ''}`}
          style={{ width: `${p}%`, ...(hex ? { backgroundColor: color, boxShadow: `0 0 8px ${color}30` } : {}) }} />
      </div>
    </div>
  );
}
