'use client';

type DataPoint = {
  date: string;
  profit: number;
  cumulative?: number;
};

export function ProfitChart({ data, height = 120 }: { data: DataPoint[]; height?: number }) {
  if (!data.length) return <div className="text-[#6e7681] text-sm">No data</div>;

  const maxProfit = Math.max(...data.map(d => d.profit), 1);
  const minProfit = Math.min(...data.map(d => d.profit), 0);
  const range = maxProfit - minProfit || 1;
  const zeroY = (maxProfit / range) * height;

  return (
    <div className="relative" style={{ height }}>
      {/* Zero line */}
      <div 
        className="absolute left-0 right-0 border-t border-dashed border-[#30363d]"
        style={{ top: zeroY }}
      />
      
      {/* Bars */}
      <div className="flex items-end h-full gap-1">
        {data.map((d, i) => {
          const absHeight = (Math.abs(d.profit) / range) * height;
          const isPositive = d.profit >= 0;
          
          return (
            <div key={i} className="flex-1 flex flex-col justify-center" style={{ height }}>
              <div 
                className="relative group"
                style={{ height: zeroY }}
              >
                {isPositive && (
                  <div 
                    className="absolute bottom-0 left-0 right-0 rounded-t bg-[#3fb950] hover:bg-[#46c054] transition-colors"
                    style={{ height: absHeight }}
                  />
                )}
                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 rounded bg-[#1f2937] text-xs text-[#e6edf3] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                  <div>{d.date}</div>
                  <div className={isPositive ? 'text-[#3fb950]' : 'text-[#f85149]'}>
                    €{d.profit.toLocaleString('hr-HR', { minimumFractionDigits: 0 })}
                  </div>
                </div>
              </div>
              <div style={{ height: height - zeroY }}>
                {!isPositive && (
                  <div 
                    className="rounded-b bg-[#f85149] hover:bg-[#f9615b] transition-colors"
                    style={{ height: absHeight }}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function CumulativeChart({ data, height = 120 }: { data: DataPoint[]; height?: number }) {
  if (!data.length) return <div className="text-[#6e7681] text-sm">No data</div>;

  const values = data.map(d => d.cumulative || 0);
  const max = Math.max(...values, 0);
  const min = Math.min(...values, 0);
  const range = max - min || 1;

  // Generate SVG path
  const width = 100;
  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((((d.cumulative || 0) - min) / range) * height);
    return `${x},${y}`;
  });
  const linePath = `M ${points.join(' L ')}`;
  const areaPath = `${linePath} L ${width},${height} L 0,${height} Z`;

  const isPositive = (data[data.length - 1]?.cumulative || 0) >= 0;
  const color = isPositive ? '#3fb950' : '#f85149';

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ height }} preserveAspectRatio="none">
      <defs>
        <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill="url(#areaGradient)" />
      <path d={linePath} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
