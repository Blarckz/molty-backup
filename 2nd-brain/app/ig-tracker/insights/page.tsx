'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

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

export default function InsightsPage() {
  const [insights, setInsights] = useState<Insight | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/ig-tracker/insights');
      const json = await res.json();
      setInsights(json);
    } catch (err) {
      console.error('Failed to load:', err);
    } finally {
      setLoading(false);
    }
  };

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
    if (!value || !max) return 'bg-gray-800/30';
    const intensity = value / max;
    if (intensity > 0.8) return 'bg-green-500';
    if (intensity > 0.6) return 'bg-green-600/80';
    if (intensity > 0.4) return 'bg-green-700/60';
    if (intensity > 0.2) return 'bg-green-800/40';
    if (intensity > 0) return 'bg-green-900/30';
    return 'bg-gray-800/30';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white p-6">
        <div className="max-w-4xl mx-auto animate-pulse space-y-4">
          <div className="h-8 bg-gray-800 rounded w-48"></div>
          <div className="h-64 bg-gray-800 rounded-xl"></div>
        </div>
      </div>
    );
  }

  if (!insights) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white p-6">
        <div className="max-w-4xl mx-auto text-center py-16">
          <p className="text-4xl mb-4">📊</p>
          <p className="text-gray-400">Not enough data for insights yet</p>
          <p className="text-gray-600 text-sm mt-2">Need more posts with timestamps</p>
        </div>
      </div>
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
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-[#0a0a0a]/95 backdrop-blur border-b border-gray-800/50">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/ig-tracker" className="text-gray-400 hover:text-white">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <h1 className="text-lg font-semibold">📈 Posting Insights</h1>
          </div>
          <button onClick={fetchData} className="text-gray-400 hover:text-white text-sm">
            Refresh
          </button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Quick Recommendations */}
        <div className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-2xl p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span>💡</span> Recommendations
          </h2>
          <ul className="space-y-2">
            {insights.recommendations.map((rec, i) => (
              <li key={i} className="flex items-start gap-2 text-gray-300">
                <span className="text-green-400 mt-0.5">✓</span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Best Times Summary */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-800/30 rounded-xl p-4 border border-gray-700/30">
            <p className="text-gray-500 text-xs uppercase mb-2">Best Hours</p>
            <div className="flex flex-wrap gap-2">
              {insights.bestHours.slice(0, 5).map(hour => (
                <span key={hour} className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-sm font-medium">
                  {formatHour(hour)}
                </span>
              ))}
            </div>
          </div>
          <div className="bg-gray-800/30 rounded-xl p-4 border border-gray-700/30">
            <p className="text-gray-500 text-xs uppercase mb-2">Best Days</p>
            <div className="flex flex-wrap gap-2">
              {insights.bestDays.slice(0, 3).map(day => (
                <span key={day} className="bg-blue-500/20 text-blue-400 px-3 py-1 rounded-full text-sm font-medium">
                  {day}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Heatmap */}
        <div className="bg-gray-800/20 rounded-2xl p-4 mb-6 overflow-x-auto">
          <h3 className="text-sm font-medium text-gray-400 mb-4">Views by Day & Hour</h3>
          
          <div className="min-w-[600px]">
            {/* Hour labels */}
            <div className="flex gap-1 mb-1 pl-12">
              {HOURS.filter(h => h % 3 === 0).map(hour => (
                <div key={hour} className="w-8 text-center text-xs text-gray-500" style={{ marginLeft: hour === 0 ? 0 : '16px' }}>
                  {formatHour(hour)}
                </div>
              ))}
            </div>

            {/* Grid */}
            {DAYS.map((day, dayIndex) => (
              <div key={day} className="flex items-center gap-1 mb-1">
                <div className="w-10 text-xs text-gray-500 text-right pr-2">{day}</div>
                <div className="flex gap-0.5">
                  {HOURS.map(hour => {
                    const data = heatmapGrid[`${dayIndex}-${hour}`];
                    const avgViews = data?.avgViews || 0;
                    
                    return (
                      <div
                        key={hour}
                        className={`w-5 h-5 rounded-sm ${getHeatmapColor(avgViews, maxViews)} cursor-pointer transition-transform hover:scale-125`}
                        title={`${day} ${formatHour(hour)}: ${formatNumber(avgViews)} avg views`}
                      />
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Legend */}
            <div className="flex items-center gap-2 mt-4 pl-12">
              <span className="text-xs text-gray-500">Less</span>
              <div className="flex gap-0.5">
                <div className="w-4 h-4 rounded-sm bg-gray-800/30"></div>
                <div className="w-4 h-4 rounded-sm bg-green-900/30"></div>
                <div className="w-4 h-4 rounded-sm bg-green-800/40"></div>
                <div className="w-4 h-4 rounded-sm bg-green-700/60"></div>
                <div className="w-4 h-4 rounded-sm bg-green-600/80"></div>
                <div className="w-4 h-4 rounded-sm bg-green-500"></div>
              </div>
              <span className="text-xs text-gray-500">More Views</span>
            </div>
          </div>
        </div>

        {/* Hour Performance Chart */}
        <div className="bg-gray-800/20 rounded-2xl p-4">
          <h3 className="text-sm font-medium text-gray-400 mb-4">Average Views by Hour</h3>
          
          <div className="flex items-end gap-1 h-32">
            {HOURS.map(hour => {
              const views = insights.avgViewsByHour[hour] || 0;
              const maxHourViews = Math.max(...Object.values(insights.avgViewsByHour));
              const height = maxHourViews > 0 ? (views / maxHourViews) * 100 : 0;
              const isBestHour = insights.bestHours.includes(hour);
              
              return (
                <div
                  key={hour}
                  className="flex-1 flex flex-col items-center justify-end"
                >
                  <div
                    className={`w-full rounded-t transition-all ${
                      isBestHour ? 'bg-green-500' : 'bg-gray-700'
                    }`}
                    style={{ height: `${Math.max(height, 4)}%` }}
                    title={`${formatHour(hour)}: ${formatNumber(views)} avg views`}
                  />
                  {hour % 4 === 0 && (
                    <span className="text-[10px] text-gray-500 mt-1">{formatHour(hour)}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
