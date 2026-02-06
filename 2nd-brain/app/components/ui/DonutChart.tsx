'use client';

export interface DonutSegment { label: string; value: number; color: string; }
export interface DonutChartProps {
  segments: DonutSegment[]; size?: number; strokeWidth?: number; showLegend?: boolean;
  title?: string; centerLabel?: string; centerSublabel?: string;
}

export function DonutChart({ segments = [], size = 140, strokeWidth = 20, showLegend = true, title, centerLabel, centerSublabel }: DonutChartProps) {
  const total = segments.reduce((s, seg) => s + seg.value, 0);
  if (total === 0) return null;
  const r = (size - strokeWidth) / 2;
  const C = 2 * Math.PI * r;
  const cx = size / 2;
  let acc = 0;
  const arcs = segments.map(seg => {
    const f = seg.value / total;
    const dl = f * C;
    const gl = C - dl;
    const off = -acc;
    acc += dl;
    return { ...seg, da: `${dl} ${gl}`, off, f };
  });

  return (
    <div className="glass-static p-5">
      {title && <h3 className="text-sm font-semibold text-white mb-5">{title}</h3>}
      <div className={`flex ${showLegend ? 'items-center gap-8' : 'justify-center'}`}>
        <div className="relative shrink-0" style={{ width: size, height: size }}>
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="transform -rotate-90">
            <circle cx={cx} cy={cx} r={r} fill="none" stroke="#1e1a35" strokeWidth={strokeWidth} />
            {arcs.map((a, i) => (
              <circle key={i} cx={cx} cy={cx} r={r} fill="none" stroke={a.color} strokeWidth={strokeWidth}
                strokeDasharray={a.da} strokeDashoffset={a.off} strokeLinecap="round"
                className="transition-all duration-1000" style={{ filter: `drop-shadow(0 0 6px ${a.color}50)` }} />
            ))}
          </svg>
          {(centerLabel || centerSublabel) && (
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              {centerLabel && <span className="text-xl font-bold text-white">{centerLabel}</span>}
              {centerSublabel && <span className="text-[10px] text-gray-500 font-medium">{centerSublabel}</span>}
            </div>
          )}
        </div>
        {showLegend && (
          <div className="space-y-3 min-w-0">
            {segments.map((s, i) => (
              <div key={i} className="flex items-center justify-between gap-5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color, boxShadow: `0 0 6px ${s.color}40` }} />
                  <span className="text-[13px] text-gray-400 truncate">{s.label}</span>
                </div>
                <span className="text-[13px] font-bold text-white tabular-nums">{s.value}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
