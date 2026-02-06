'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/app/components/ui';
import { Lightbulb, Clock, Calendar, BarChart3, RefreshCw, Sparkles, TrendingUp } from 'lucide-react';

interface PostingData {
  hour: number;
  day: number;
  posts: number;
  avgViews: number;
  avgLikes: number;
  totalViews: number;
}

interface Insight {
  bestHours: number[];
  bestDays: string[];
  avgViewsByHour: Record<number, number>;
  avgViewsByDay: Record<number, number>;
  heatmapData: PostingData[];
  topCaption: string | null;
  recommendations: string[];
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

const formatNumber = (n: number) => {
  if (!n) return '0';
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return n.toString();
};

const formatHour = (h: number) => {
  if (h === 0) return '12am';
  if (h === 12) return '12pm';
  return h > 12 ? `${h - 12}pm` : `${h}am`;
};

const getHeatmapColor = (value: number, max: number) => {
  if (!value || !max) return 'bg-[#12102a]/60';
  const intensity = value / max;
  if (intensity > 0.8) return 'bg-purple-500';
  if (intensity > 0.6) return 'bg-purple-500/70';
  if (intensity > 0.4) return 'bg-purple-500/50';
  if (intensity > 0.2) return 'bg-purple-500/30';
  if (intensity > 0) return 'bg-purple-500/15';
  return 'bg-[#12102a]/60';
};

export default function InsightsPage() {
  const [insights, setInsights] = useState<Insight | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/ig-tracker/insights');
      const json = await res.json();
      setInsights(json);
    } catch (err) { console.error('Failed to load:', err); }
    finally { setLoading(false); }
  };

  if (loading) {
    return (
      <DashboardLayout title="Posting Insights" subtitle="Loading...">
        <div className="flex items-center justify-center h-[60vh]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-gray-500">Analyzing posting patterns…</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!insights) {
    return (
      <DashboardLayout title="Posting Insights" subtitle="Insufficient data">
        <div className="flex items-center justify-center h-[60vh] animate-fade-in">
          <div className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mx-auto mb-4">
              <BarChart3 size={28} className="text-purple-400" />
            </div>
            <p className="text-gray-400 font-medium">Not enough data for insights yet</p>
            <p className="text-gray-600 text-sm mt-2">Need more posts with timestamps</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // Build heatmap grid
  const heatmapGrid: Record<string, PostingData> = {};
  let maxViews = 0;
  for (const data of insights.heatmapData) {
    const key = `${data.day}-${data.hour}`;
    heatmapGrid[key] = data;
    if (data.avgViews > maxViews) maxViews = data.avgViews;
  }

  return (
    <DashboardLayout title="Posting Insights" subtitle="Optimal posting patterns">
      {/* Action Bar */}
      <div className="flex items-center justify-between mb-6 animate-fade-in-up">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-500/20 flex items-center justify-center">
            <Sparkles size={18} className="text-blue-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Content Intelligence</h2>
            <p className="text-xs text-gray-500">Discover when your audience is most active</p>
          </div>
        </div>
        <button
          onClick={fetchData}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white text-sm font-medium transition-all duration-200 shadow-lg shadow-purple-500/20"
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      {/* Recommendations */}
      <div className="glass-glow p-6 mb-6 animate-fade-in-up" style={{ animationDelay: '80ms' }}>
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb size={16} className="text-yellow-400" />
          <span className="text-xs font-bold uppercase tracking-[0.15em] text-yellow-400">Recommendations</span>
        </div>
        <ul className="space-y-2.5">
          {insights.recommendations.map((rec, i) => (
            <li key={i} className="flex items-start gap-2.5 text-gray-300 text-sm">
              <span className="text-green-400 mt-0.5 flex-shrink-0">✓</span>
              <span>{rec}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Best Times Summary */}
      <div className="grid grid-cols-2 gap-4 mb-6 animate-fade-in-up" style={{ animationDelay: '160ms' }}>
        <div className="glass p-5">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-gray-500 font-bold mb-3">
            <Clock size={12} /> Best Hours
          </div>
          <div className="flex flex-wrap gap-2">
            {insights.bestHours.slice(0, 5).map(hour => (
              <span key={hour} className="bg-green-500/15 text-green-400 px-3 py-1.5 rounded-lg text-sm font-medium border border-green-500/20">
                {formatHour(hour)}
              </span>
            ))}
          </div>
        </div>
        <div className="glass p-5">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-gray-500 font-bold mb-3">
            <Calendar size={12} /> Best Days
          </div>
          <div className="flex flex-wrap gap-2">
            {insights.bestDays.slice(0, 3).map(day => (
              <span key={day} className="bg-blue-500/15 text-blue-400 px-3 py-1.5 rounded-lg text-sm font-medium border border-blue-500/20">
                {day}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Heatmap */}
      <div className="glass-static p-5 mb-6 overflow-x-auto animate-fade-in-up" style={{ animationDelay: '240ms' }}>
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 size={14} className="text-purple-400" />
          <span className="text-xs font-bold uppercase tracking-[0.15em] text-gray-400">Views by Day & Hour</span>
        </div>

        <div className="min-w-[600px]">
          {/* Hour labels */}
          <div className="flex gap-1 mb-1 pl-12">
            {HOURS.filter(h => h % 3 === 0).map(hour => (
              <div key={hour} className="w-8 text-center text-xs text-gray-600" style={{ marginLeft: hour === 0 ? 0 : '16px' }}>
                {formatHour(hour)}
              </div>
            ))}
          </div>

          {/* Grid */}
          {DAYS.map((day, dayIndex) => (
            <div key={day} className="flex items-center gap-1 mb-1">
              <div className="w-10 text-xs text-gray-500 text-right pr-2 font-medium">{day}</div>
              <div className="flex gap-0.5">
                {HOURS.map(hour => {
                  const cellData = heatmapGrid[`${dayIndex}-${hour}`];
                  const avgViews = cellData?.avgViews || 0;
                  return (
                    <div
                      key={hour}
                      className={`w-5 h-5 rounded-sm ${getHeatmapColor(avgViews, maxViews)} cursor-pointer transition-all duration-200 hover:scale-125 hover:ring-1 hover:ring-purple-500/50`}
                      title={`${day} ${formatHour(hour)}: ${formatNumber(avgViews)} avg views`}
                    />
                  );
                })}
              </div>
            </div>
          ))}

          {/* Legend */}
          <div className="flex items-center gap-2 mt-4 pl-12">
            <span className="text-xs text-gray-600">Less</span>
            <div className="flex gap-0.5">
              <div className="w-4 h-4 rounded-sm bg-[#12102a]/60"></div>
              <div className="w-4 h-4 rounded-sm bg-purple-500/15"></div>
              <div className="w-4 h-4 rounded-sm bg-purple-500/30"></div>
              <div className="w-4 h-4 rounded-sm bg-purple-500/50"></div>
              <div className="w-4 h-4 rounded-sm bg-purple-500/70"></div>
              <div className="w-4 h-4 rounded-sm bg-purple-500"></div>
            </div>
            <span className="text-xs text-gray-600">More Views</span>
          </div>
        </div>
      </div>

      {/* Hour Performance Chart */}
      <div className="glass-static p-5 animate-fade-in-up" style={{ animationDelay: '320ms' }}>
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp size={14} className="text-green-400" />
          <span className="text-xs font-bold uppercase tracking-[0.15em] text-gray-400">Average Views by Hour</span>
        </div>

        <div className="flex items-end gap-1 h-32">
          {HOURS.map(hour => {
            const views = insights.avgViewsByHour[hour] || 0;
            const maxHourViews = Math.max(...Object.values(insights.avgViewsByHour));
            const height = maxHourViews > 0 ? (views / maxHourViews) * 100 : 0;
            const isBestHour = insights.bestHours.includes(hour);

            return (
              <div key={hour} className="flex-1 flex flex-col items-center justify-end group">
                <div
                  className={`w-full rounded-t transition-all duration-300 cursor-pointer ${
                    isBestHour
                      ? 'bg-gradient-to-t from-purple-600 to-purple-400 group-hover:from-purple-500 group-hover:to-purple-300'
                      : 'bg-[#2a2a4e]/50 group-hover:bg-[#2a2a4e]/80'
                  }`}
                  style={{ height: `${Math.max(height, 4)}%` }}
                  title={`${formatHour(hour)}: ${formatNumber(views)} avg views`}
                />
                {hour % 4 === 0 && (
                  <span className="text-[10px] text-gray-600 mt-1">{formatHour(hour)}</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}
