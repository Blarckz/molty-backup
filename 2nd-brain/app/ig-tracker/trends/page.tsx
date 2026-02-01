'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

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

export default function TrendsPage() {
  const [data, setData] = useState<TrendData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedAccount, setSelectedAccount] = useState<string>('all');
  const [period, setPeriod] = useState<'7d' | '30d'>('7d');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/ig-tracker/trends');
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

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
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

  if (!data || data.accounts.length === 0) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white p-6">
        <div className="max-w-4xl mx-auto text-center py-16">
          <p className="text-4xl mb-4">📈</p>
          <p className="text-gray-400">Not enough historical data yet</p>
          <p className="text-sm text-gray-600 mt-2">Check back after a few days of tracking</p>
        </div>
      </div>
    );
  }

  // Get data for selected account or totals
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

  // Calculate chart dimensions
  const maxFollowers = Math.max(...chartData.followers, 1);
  const maxViews = Math.max(...chartData.views, 1);

  // Filter by period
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
            <h1 className="text-lg font-semibold">📈 Growth Trends</h1>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Filters */}
        <div className="flex flex-wrap gap-4">
          {/* Account Selector */}
          <select
            value={selectedAccount}
            onChange={(e) => setSelectedAccount(e.target.value)}
            className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-sm"
          >
            <option value="all">All Accounts</option>
            {data.accounts.map(acc => (
              <option key={acc.username} value={acc.username}>@{acc.username}</option>
            ))}
          </select>

          {/* Period Selector */}
          <div className="flex gap-2">
            {[
              { key: '7d', label: '7 Days' },
              { key: '30d', label: '30 Days' },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setPeriod(key as any)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  period === key
                    ? 'bg-white text-black'
                    : 'bg-gray-800 text-gray-400 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Followers Chart */}
        <div className="bg-gray-800/30 rounded-2xl p-5 border border-gray-700/30">
          <h3 className="text-sm font-medium text-gray-400 mb-4">Followers Over Time</h3>
          
          {filteredFollowers.length > 1 ? (
            <div className="h-48 flex items-end gap-1">
              {filteredFollowers.map((value, i) => {
                const height = (value / filteredMaxFollowers) * 100;
                const isLast = i === filteredFollowers.length - 1;
                
                return (
                  <div
                    key={i}
                    className="flex-1 flex flex-col items-center justify-end"
                  >
                    <div
                      className={`w-full rounded-t transition-all ${
                        isLast ? 'bg-purple-500' : 'bg-purple-500/40'
                      }`}
                      style={{ height: `${Math.max(height, 4)}%` }}
                      title={`${formatDate(filteredDates[i])}: ${formatNumber(value)}`}
                    />
                    {i % Math.ceil(filteredDates.length / 7) === 0 && (
                      <span className="text-[10px] text-gray-500 mt-1">
                        {formatDate(filteredDates[i])}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">Not enough data points</p>
          )}

          {/* Growth Stats */}
          <div className="flex gap-4 mt-4 pt-4 border-t border-gray-700/30">
            <div>
              <p className="text-xs text-gray-500">Current</p>
              <p className="font-bold">{formatNumber(filteredFollowers[filteredFollowers.length - 1] || 0)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Change</p>
              <p className={`font-bold ${
                (filteredFollowers[filteredFollowers.length - 1] || 0) >= (filteredFollowers[0] || 0)
                  ? 'text-green-400'
                  : 'text-red-400'
              }`}>
                {(filteredFollowers[filteredFollowers.length - 1] || 0) >= (filteredFollowers[0] || 0) ? '+' : ''}
                {formatNumber((filteredFollowers[filteredFollowers.length - 1] || 0) - (filteredFollowers[0] || 0))}
              </p>
            </div>
          </div>
        </div>

        {/* Views Chart */}
        <div className="bg-gray-800/30 rounded-2xl p-5 border border-gray-700/30">
          <h3 className="text-sm font-medium text-gray-400 mb-4">Total Views Over Time</h3>
          
          {filteredViews.length > 1 ? (
            <div className="h-48 flex items-end gap-1">
              {filteredViews.map((value, i) => {
                const height = (value / filteredMaxViews) * 100;
                const isLast = i === filteredViews.length - 1;
                
                return (
                  <div
                    key={i}
                    className="flex-1 flex flex-col items-center justify-end"
                  >
                    <div
                      className={`w-full rounded-t transition-all ${
                        isLast ? 'bg-blue-500' : 'bg-blue-500/40'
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
        <div className="bg-gray-800/30 rounded-2xl p-5 border border-gray-700/30">
          <h3 className="text-sm font-medium text-gray-400 mb-4">Growth by Account</h3>
          
          <div className="space-y-2">
            {data.accounts
              .sort((a, b) => b.growth.followers7d - a.growth.followers7d)
              .map(acc => (
                <div 
                  key={acc.username}
                  className="flex items-center justify-between py-2 border-b border-gray-700/30 last:border-0"
                >
                  <span className="font-medium">@{acc.username}</span>
                  <div className="flex gap-6 text-sm">
                    <span className={acc.growth.followers7d >= 0 ? 'text-green-400' : 'text-red-400'}>
                      {acc.growth.followers7d >= 0 ? '+' : ''}{formatNumber(acc.growth.followers7d)} followers
                    </span>
                    <span className="text-blue-400">
                      +{formatNumber(acc.growth.views7d)} views
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
