'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/app/components/ui';
import {
  Users, Eye, Target, AlertTriangle, RefreshCw, Activity,
  Film, Shield, Trophy, Sparkles, Flame, TrendingUp,
} from 'lucide-react';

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

export default function OverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 120000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/ig-tracker/overview');
      const json = await res.json();
      setData(json);
    } catch (err) { console.error('Failed to load:', err); }
    finally { setLoading(false); }
  };

  if (loading) {
    return (
      <DashboardLayout title="Command Center" subtitle="Loading...">
        <div className="flex items-center justify-center h-[60vh]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-gray-500">Loading overview…</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!data) {
    return (
      <DashboardLayout title="Command Center" subtitle="No data">
        <div className="flex items-center justify-center h-[60vh] animate-fade-in">
          <div className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mx-auto mb-4">
              <Activity size={28} className="text-purple-400" />
            </div>
            <p className="text-gray-400 font-medium">No data available</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Command Center" subtitle={data.lastUpdated ? `Updated ${timeAgo(data.lastUpdated)}` : undefined}>
      {/* Action Bar */}
      <div className="flex items-center justify-between mb-6 animate-fade-in-up">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/20 flex items-center justify-center">
            <Activity size={18} className="text-purple-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">IG Command Center</h2>
            <p className="text-xs text-gray-500">Real-time overview of all tracked accounts</p>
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

      {/* Alerts Banner */}
      {data.recentAlerts.length > 0 && (
        <div className="glass-glow !border-yellow-500/20 p-4 mb-6 animate-fade-in-up" style={{ animationDelay: '60ms' }}>
          <div className="bg-gradient-to-r from-yellow-500/10 to-orange-500/5 rounded-lg p-3">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🎉</span>
              <div className="flex-1">
                {data.recentAlerts.map((alert, i) => (
                  <p key={i} className="text-yellow-200 text-sm">{alert.message}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 stagger animate-fade-in-up" style={{ animationDelay: '120ms' }}>
        <div className="glass p-5">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-gray-500 font-bold mb-2">
            <Users size={12} /> Total Followers
          </div>
          <p className="text-3xl font-bold text-white">{formatNumber(data.summary.totalFollowers)}</p>
          {data.summary.followers24h !== 0 && (
            <p className={`text-xs mt-1 font-medium ${data.summary.followers24h > 0 ? 'text-green-400' : 'text-red-400'}`}>
              {data.summary.followers24h > 0 ? '+' : ''}{formatNumber(data.summary.followers24h)} today
            </p>
          )}
        </div>

        <div className="glass p-5 !border-purple-500/20">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-gray-500 font-bold mb-2">
            <Eye size={12} /> Total Views
          </div>
          <p className="text-3xl font-bold text-purple-400">{formatNumber(data.summary.totalViews)}</p>
          {data.summary.views24h > 0 && (
            <p className="text-xs mt-1 text-green-400 font-medium">+{formatNumber(data.summary.views24h)} today</p>
          )}
        </div>

        <div className="glass p-5">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-gray-500 font-bold mb-2">
            <Target size={12} /> Accounts
          </div>
          <p className="text-3xl font-bold text-white">{data.summary.totalAccounts}</p>
          <p className="text-xs mt-1 text-gray-600">tracking</p>
        </div>

        <div className="glass p-5">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-gray-500 font-bold mb-2">
            <AlertTriangle size={12} /> Need Attention
          </div>
          <p className={`text-3xl font-bold ${data.summary.needsAttention > 0 ? 'text-yellow-400' : 'text-green-400'}`}>
            {data.summary.needsAttention}
          </p>
          <p className="text-xs mt-1 text-gray-600">accounts</p>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 stagger animate-fade-in-up" style={{ animationDelay: '200ms' }}>
        <Link href="/ig-tracker/posts" className="glass-glow p-4 group">
          <div className="bg-gradient-to-br from-purple-500/15 to-pink-500/10 rounded-lg p-3 mb-2 w-fit">
            <Film size={20} className="text-purple-400" />
          </div>
          <p className="font-semibold text-white group-hover:text-purple-300 transition-colors">Posts Grid</p>
          <p className="text-xs text-gray-500 mt-0.5">View all content</p>
        </Link>

        <Link href="/ig-tracker/health" className="glass-glow p-4 group">
          <div className="bg-gradient-to-br from-green-500/15 to-emerald-500/10 rounded-lg p-3 mb-2 w-fit">
            <Shield size={20} className="text-green-400" />
          </div>
          <p className="font-semibold text-white group-hover:text-green-300 transition-colors">Health Check</p>
          <p className="text-xs text-gray-500 mt-0.5">{data.healthSummary.critical} critical</p>
        </Link>

        <Link href="/ig-tracker/leaderboard" className="glass-glow p-4 group">
          <div className="bg-gradient-to-br from-yellow-500/15 to-orange-500/10 rounded-lg p-3 mb-2 w-fit">
            <Trophy size={20} className="text-yellow-400" />
          </div>
          <p className="font-semibold text-white group-hover:text-yellow-300 transition-colors">Leaderboard</p>
          <p className="text-xs text-gray-500 mt-0.5">Top performers</p>
        </Link>

        <Link href="/ig-tracker/insights" className="glass-glow p-4 group">
          <div className="bg-gradient-to-br from-blue-500/15 to-cyan-500/10 rounded-lg p-3 mb-2 w-fit">
            <Sparkles size={20} className="text-blue-400" />
          </div>
          <p className="font-semibold text-white group-hover:text-blue-300 transition-colors">Insights</p>
          <p className="text-xs text-gray-500 mt-0.5">Best times to post</p>
        </Link>
      </div>

      {/* Top Videos Preview */}
      {data.topVideos.length > 0 && (
        <div className="glass-static p-5 mb-6 animate-fade-in-up" style={{ animationDelay: '280ms' }}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Flame size={14} className="text-orange-400" />
              <span className="text-xs font-bold uppercase tracking-[0.15em] text-gray-400">Top Performing Videos</span>
            </div>
            <Link href="/ig-tracker/leaderboard" className="text-purple-400 text-xs hover:text-purple-300 font-medium transition-colors">
              View all →
            </Link>
          </div>

          <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
            {data.topVideos.slice(0, 5).map((video: any, i: number) => (
              <a
                key={video.id}
                href={video.url || `https://instagram.com/p/${video.id}`}
                target="_blank"
                className="group"
              >
                <div className="aspect-square rounded-xl overflow-hidden bg-[#12102a] border border-[#2a2a4e]/30 relative group-hover:border-purple-500/30 transition-all duration-300">
                  {video.thumbnail ? (
                    <img
                      src={`/api/ig-tracker/thumbnail/${encodeURIComponent(video.thumbnail.split('/').pop() || '')}`}
                      alt=""
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl">🎬</div>
                  )}

                  <div className={`absolute top-1.5 left-1.5 w-5 h-5 rounded-lg flex items-center justify-center text-[10px] font-bold ${
                    i === 0 ? 'bg-gradient-to-br from-yellow-400 to-yellow-600 text-black' :
                    i === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-black' :
                    i === 2 ? 'bg-gradient-to-br from-amber-600 to-amber-800 text-white' :
                    'bg-[#1a1a2e] text-white border border-[#2a2a4e]/50'
                  }`}>
                    {i + 1}
                  </div>

                  <div className="absolute bottom-1.5 left-1.5 bg-black/70 px-1.5 py-0.5 rounded-md text-xs text-white font-medium">
                    👁 {formatNumber(video.views)}
                  </div>
                </div>
                <p className="text-xs text-gray-600 mt-1.5 truncate">@{video.username}</p>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Health Summary */}
      <div className="glass-static p-5 animate-fade-in-up" style={{ animationDelay: '360ms' }}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Shield size={14} className="text-green-400" />
            <span className="text-xs font-bold uppercase tracking-[0.15em] text-gray-400">Health Overview</span>
          </div>
          <Link href="/ig-tracker/health" className="text-purple-400 text-xs hover:text-purple-300 font-medium transition-colors">
            Details →
          </Link>
        </div>

        <div className="grid grid-cols-4 gap-3">
          <div className="text-center p-3 rounded-xl bg-red-500/10 border border-red-500/20">
            <p className="text-2xl font-bold text-red-400">{data.healthSummary.critical}</p>
            <p className="text-[10px] uppercase tracking-wider text-red-400/70 font-medium">Critical</p>
          </div>
          <div className="text-center p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
            <p className="text-2xl font-bold text-yellow-400">{data.healthSummary.warning}</p>
            <p className="text-[10px] uppercase tracking-wider text-yellow-400/70 font-medium">Warning</p>
          </div>
          <div className="text-center p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
            <p className="text-2xl font-bold text-blue-400">{data.healthSummary.good}</p>
            <p className="text-[10px] uppercase tracking-wider text-blue-400/70 font-medium">Good</p>
          </div>
          <div className="text-center p-3 rounded-xl bg-green-500/10 border border-green-500/20">
            <p className="text-2xl font-bold text-green-400">{data.healthSummary.excellent}</p>
            <p className="text-[10px] uppercase tracking-wider text-green-400/70 font-medium">Excellent</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
