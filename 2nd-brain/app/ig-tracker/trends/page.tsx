'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/app/components/ui';
import { TrendingUp, Users, Eye, RefreshCw, BarChart3, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface TrendData {
  accounts: {
    username: string;
    history: {
      timestamp: string;
      followers: number;
      views: number;
    }[];
    growth: {
      followers7d: number;
      followers30d: number;
      views7d: number;
    };
  }[];
  totals: {
    dates: string[];
    followers: number[];
    views: number[];
  };
}

const formatNumber = (n: number) => {
  if (!n) return '0';
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return n.toString();
};

const formatDate = (dateStr: string) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export default function TrendsPage() {
  const [data, setData] = useState<TrendData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedAccount, setSelectedAccount] = useState<string>('all');
  const [period, setPeriod] = useState<'7d' | '30d'>('7d');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/ig-tracker/trends');
      const json = await res.json();
      setData(json);
    } catch (err) { console.error('Failed to load:', err); }
    finally { setLoading(false); }
  };

  if (loading) {
    return (
      <DashboardLayout title="Growth Trends" subtitle="Loading...">
        <div className="flex items-center justify-center h-[60vh]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-gray-500">Loading trends…</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!data || data.accounts.length === 0) {
    return (
      <DashboardLayout title="Growth Trends" subtitle="Insufficient data">
        <div className="flex items-center justify-center h-[60vh] animate-fade-in">
          <div className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mx-auto mb-4">
              <TrendingUp size={28} className="text-purple-400" />
            </div>
            <p className="text-gray-400 font-medium">Not enough historical data yet</p>
            <p className="text-sm text-gray-600 mt-2">Check back after a few days of tracking</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const chartData = selectedAccount === 'all'
    ? data.totals
    : (() => {
        const acc = data.accounts.find(a => a.username === selectedAccount);
        if (!acc) return data.totals;
        return {
          dates: acc.history.map(h => h.timestamp),
          followers: acc.history.map(h => h.followers),
          views: acc.history.map(h => h.views),
        };
      })();

  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - (period === '7d' ? 7 : 30));

  const filteredIndices = chartData.dates
    .map((d, i) => ({ date: new Date(d), index: i }))
    .filter(({ date }) => date >= cutoffDate)
    .map(({ index }) => index);

  const filteredDates = filteredIndices.map(i => chartData.dates[i]);
  const filteredFollowers = filteredIndices.map(i => chartData.followers[i]);
  const filteredViews = filteredIndices.map(i => chartData.views[i]);

  const filteredMaxFollowers = Math.max(...filteredFollowers, 1);
  const filteredMaxViews = Math.max(...filteredViews, 1);

  const followerChange = (filteredFollowers[filteredFollowers.length - 1] || 0) - (filteredFollowers[0] || 0);
  const viewsChange = (filteredViews[filteredViews.length - 1] || 0) - (filteredViews[0] || 0);

  return (
    <DashboardLayout title="Growth Trends" subtitle={`${data.accounts.length} accounts tracked`}>
      {/* Action Bar */}
      <div className="flex items-center justify-between mb-6 animate-fade-in-up">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500/20 to-blue-500/20 border border-green-500/20 flex items-center justify-center">
            <TrendingUp size={18} className="text-green-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Growth Trends</h2>
            <p className="text-xs text-gray-500">Historical performance over time</p>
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

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6 animate-fade-in-up" style={{ animationDelay: '80ms' }}>
        <select
          value={selectedAccount}
          onChange={(e) => setSelectedAccount(e.target.value)}
          className="bg-[#12102a]/70 border border-[#2a2a4e]/50 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-purple-500/40 focus:ring-1 focus:ring-purple-500/20 transition-all appearance-none cursor-pointer"
        >
          <option value="all">All Accounts</option>
          {data.accounts.map(acc => (
            <option key={acc.username} value={acc.username}>@{acc.username}</option>
          ))}
        </select>

        <div className="flex gap-1.5">
          {[
            { key: '7d', label: '7 Days' },
            { key: '30d', label: '30 Days' },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setPeriod(key as '7d' | '30d')}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                period === key
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                  : 'bg-[#12102a]/40 text-gray-500 border border-[#2a2a4e]/20 hover:text-gray-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Followers Chart */}
      <div className="glass-static p-5 mb-6 animate-fade-in-up" style={{ animationDelay: '160ms' }}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Users size={14} className="text-purple-400" />
            <span className="text-xs font-bold uppercase tracking-[0.15em] text-gray-400">Followers Over Time</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-white font-bold">{formatNumber(filteredFollowers[filteredFollowers.length - 1] || 0)}</span>
            <span className={`text-xs font-medium flex items-center gap-0.5 ${followerChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {followerChange >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
              {followerChange >= 0 ? '+' : ''}{formatNumber(followerChange)}
            </span>
          </div>
        </div>

        {filteredFollowers.length > 1 ? (
          <div className="h-48 flex items-end gap-1">
            {filteredFollowers.map((value, i) => {
              const height = (value / filteredMaxFollowers) * 100;
              const isLast = i === filteredFollowers.length - 1;

              return (
                <div key={i} className="flex-1 flex flex-col items-center justify-end group">
                  <div
                    className={`w-full rounded-t transition-all duration-300 cursor-pointer ${
                      isLast
                        ? 'bg-gradient-to-t from-purple-600 to-purple-400'
                        : 'bg-purple-500/30 group-hover:bg-purple-500/50'
                    }`}
                    style={{ height: `${Math.max(height, 4)}%` }}
                    title={`${formatDate(filteredDates[i])}: ${formatNumber(value)}`}
                  />
                  {i % Math.ceil(filteredDates.length / 7) === 0 && (
                    <span className="text-[10px] text-gray-600 mt-1">{formatDate(filteredDates[i])}</span>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">Not enough data points</p>
        )}
      </div>

      {/* Views Chart */}
      <div className="glass-static p-5 mb-6 animate-fade-in-up" style={{ animationDelay: '240ms' }}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Eye size={14} className="text-blue-400" />
            <span className="text-xs font-bold uppercase tracking-[0.15em] text-gray-400">Total Views Over Time</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-white font-bold">{formatNumber(filteredViews[filteredViews.length - 1] || 0)}</span>
            <span className={`text-xs font-medium flex items-center gap-0.5 ${viewsChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {viewsChange >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
              +{formatNumber(viewsChange)}
            </span>
          </div>
        </div>

        {filteredViews.length > 1 ? (
          <div className="h-48 flex items-end gap-1">
            {filteredViews.map((value, i) => {
              const height = (value / filteredMaxViews) * 100;
              const isLast = i === filteredViews.length - 1;

              return (
                <div key={i} className="flex-1 flex flex-col items-center justify-end group">
                  <div
                    className={`w-full rounded-t transition-all duration-300 cursor-pointer ${
                      isLast
                        ? 'bg-gradient-to-t from-blue-600 to-blue-400'
                        : 'bg-blue-500/30 group-hover:bg-blue-500/50'
                    }`}
                    style={{ height: `${Math.max(height, 4)}%` }}
                    title={`${formatDate(filteredDates[i])}: ${formatNumber(value)}`}
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">Not enough data points</p>
        )}
      </div>

      {/* Per-Account Growth Table */}
      <div className="glass-static p-5 animate-fade-in-up" style={{ animationDelay: '320ms' }}>
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 size={14} className="text-green-400" />
          <span className="text-xs font-bold uppercase tracking-[0.15em] text-gray-400">Growth by Account</span>
        </div>

        <div className="space-y-1">
          {data.accounts
            .sort((a, b) => b.growth.followers7d - a.growth.followers7d)
            .map(acc => (
              <div
                key={acc.username}
                className="flex items-center justify-between py-3 px-3 rounded-xl hover:bg-white/[0.02] transition-colors border-b border-[#2a2a4e]/20 last:border-0"
              >
                <span className="font-medium text-white">@{acc.username}</span>
                <div className="flex gap-6 text-sm">
                  <span className={`flex items-center gap-1 ${acc.growth.followers7d >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {acc.growth.followers7d >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                    {acc.growth.followers7d >= 0 ? '+' : ''}{formatNumber(acc.growth.followers7d)} followers
                  </span>
                  <span className="text-blue-400 flex items-center gap-1">
                    <ArrowUpRight size={12} />
                    +{formatNumber(acc.growth.views7d)} views
                  </span>
                </div>
              </div>
            ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
