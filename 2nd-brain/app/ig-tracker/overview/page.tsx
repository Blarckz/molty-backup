'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface OverviewData {
  summary: {
    totalAccounts: number;
    totalFollowers: number;
    totalViews: number;
    views24h: number;
    followers24h: number;
    topPerformer: string;
    needsAttention: number;
  };
  topVideos: any[];
  recentAlerts: any[];
  healthSummary: {
    critical: number;
    warning: number;
    good: number;
    excellent: number;
  };
  lastUpdated: string;
}

export default function OverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    // Auto-refresh every 2 minutes
    const interval = setInterval(fetchData, 120000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/ig-tracker/overview');
      const json = await res.json();
      setData(json);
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

  const timeAgo = (dateStr?: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white p-6">
        <div className="max-w-5xl mx-auto animate-pulse space-y-6">
          <div className="h-10 bg-gray-800 rounded w-64"></div>
          <div className="grid grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-800 rounded-2xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-4xl mb-4">📊</p>
          <p className="text-gray-400">No data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#0a0a0a]/95 backdrop-blur border-b border-gray-800/50">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-xl">
              📊
            </div>
            <div>
              <h1 className="text-lg font-bold">IG Command Center</h1>
              <p className="text-xs text-gray-500">Updated {timeAgo(data.lastUpdated)}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button onClick={fetchData} className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        {/* Alerts Banner */}
        {data.recentAlerts.length > 0 && (
          <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 rounded-2xl p-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🎉</span>
              <div className="flex-1">
                {data.recentAlerts.map((alert, i) => (
                  <p key={i} className="text-yellow-200">{alert.message}</p>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Key Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-800/30 rounded-2xl p-5 border border-gray-700/30">
            <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">Total Followers</p>
            <p className="text-3xl font-bold mt-2">{formatNumber(data.summary.totalFollowers)}</p>
            {data.summary.followers24h !== 0 && (
              <p className={`text-sm mt-1 ${data.summary.followers24h > 0 ? 'text-green-400' : 'text-red-400'}`}>
                {data.summary.followers24h > 0 ? '+' : ''}{formatNumber(data.summary.followers24h)} today
              </p>
            )}
          </div>
          
          <div className="bg-gray-800/30 rounded-2xl p-5 border border-gray-700/30">
            <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">Total Views</p>
            <p className="text-3xl font-bold mt-2">{formatNumber(data.summary.totalViews)}</p>
            {data.summary.views24h > 0 && (
              <p className="text-sm mt-1 text-green-400">+{formatNumber(data.summary.views24h)} today</p>
            )}
          </div>
          
          <div className="bg-gray-800/30 rounded-2xl p-5 border border-gray-700/30">
            <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">Accounts</p>
            <p className="text-3xl font-bold mt-2">{data.summary.totalAccounts}</p>
            <p className="text-sm mt-1 text-gray-500">tracking</p>
          </div>
          
          <div className="bg-gray-800/30 rounded-2xl p-5 border border-gray-700/30">
            <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">Need Attention</p>
            <p className={`text-3xl font-bold mt-2 ${data.summary.needsAttention > 0 ? 'text-yellow-400' : 'text-green-400'}`}>
              {data.summary.needsAttention}
            </p>
            <p className="text-sm mt-1 text-gray-500">accounts</p>
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Link href="/ig-tracker/posts" className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 hover:from-purple-500/30 hover:to-pink-500/30 border border-purple-500/30 rounded-xl p-4 transition-all">
            <span className="text-2xl">📹</span>
            <p className="font-medium mt-2">Posts Grid</p>
            <p className="text-xs text-gray-400">View all content</p>
          </Link>
          
          <Link href="/ig-tracker/health" className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 hover:from-green-500/30 hover:to-emerald-500/30 border border-green-500/30 rounded-xl p-4 transition-all">
            <span className="text-2xl">🏥</span>
            <p className="font-medium mt-2">Health Check</p>
            <p className="text-xs text-gray-400">{data.healthSummary.critical} critical</p>
          </Link>
          
          <Link href="/ig-tracker/leaderboard" className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 hover:from-yellow-500/30 hover:to-orange-500/30 border border-yellow-500/30 rounded-xl p-4 transition-all">
            <span className="text-2xl">🏆</span>
            <p className="font-medium mt-2">Leaderboard</p>
            <p className="text-xs text-gray-400">Top performers</p>
          </Link>
          
          <Link href="/ig-tracker/insights" className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 hover:from-blue-500/30 hover:to-cyan-500/30 border border-blue-500/30 rounded-xl p-4 transition-all">
            <span className="text-2xl">📈</span>
            <p className="font-medium mt-2">Insights</p>
            <p className="text-xs text-gray-400">Best times to post</p>
          </Link>
        </div>

        {/* Top Videos Preview */}
        {data.topVideos.length > 0 && (
          <div className="bg-gray-800/20 rounded-2xl p-5 border border-gray-700/30">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold">🔥 Top Performing Videos</h2>
              <Link href="/ig-tracker/leaderboard" className="text-blue-400 text-sm hover:underline">
                View all →
              </Link>
            </div>
            
            <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
              {data.topVideos.slice(0, 5).map((video, i) => (
                <a
                  key={video.id}
                  href={video.url || `https://instagram.com/p/${video.id}`}
                  target="_blank"
                  className="group"
                >
                  <div className="aspect-square rounded-lg overflow-hidden bg-gray-800 relative">
                    {video.thumbnail ? (
                      <img
                        src={`/api/ig-tracker/thumbnail/${encodeURIComponent(video.thumbnail.split('/').pop() || '')}`}
                        alt=""
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">🎬</div>
                    )}
                    
                    {/* Rank badge */}
                    <div className={`absolute top-1 left-1 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                      i === 0 ? 'bg-yellow-500 text-black' :
                      i === 1 ? 'bg-gray-300 text-black' :
                      i === 2 ? 'bg-amber-700 text-white' :
                      'bg-gray-700 text-white'
                    }`}>
                      {i + 1}
                    </div>
                    
                    {/* Views */}
                    <div className="absolute bottom-1 left-1 bg-black/70 px-1.5 py-0.5 rounded text-xs">
                      👁 {formatNumber(video.views)}
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1 truncate">@{video.username}</p>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Health Summary */}
        <div className="bg-gray-800/20 rounded-2xl p-5 border border-gray-700/30">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">🏥 Health Overview</h2>
            <Link href="/ig-tracker/health" className="text-blue-400 text-sm hover:underline">
              Details →
            </Link>
          </div>
          
          <div className="grid grid-cols-4 gap-3">
            <div className="text-center p-3 rounded-xl bg-red-500/10 border border-red-500/30">
              <p className="text-2xl font-bold text-red-400">{data.healthSummary.critical}</p>
              <p className="text-xs text-red-400/70">Critical</p>
            </div>
            <div className="text-center p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/30">
              <p className="text-2xl font-bold text-yellow-400">{data.healthSummary.warning}</p>
              <p className="text-xs text-yellow-400/70">Warning</p>
            </div>
            <div className="text-center p-3 rounded-xl bg-blue-500/10 border border-blue-500/30">
              <p className="text-2xl font-bold text-blue-400">{data.healthSummary.good}</p>
              <p className="text-xs text-blue-400/70">Good</p>
            </div>
            <div className="text-center p-3 rounded-xl bg-green-500/10 border border-green-500/30">
              <p className="text-2xl font-bold text-green-400">{data.healthSummary.excellent}</p>
              <p className="text-xs text-green-400/70">Excellent</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
