'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Account {
  username: string;
  followers: number;
  posts: number;
  engagement_rate: number;
  avg_views: number;
  total_views: number;
  views_24h: number;
  growth_24h: number;
  growth_7d: number;
  last_check: string;
  recent_posts: any[];
  history: any[];
}

interface HealthStatus {
  level: 'critical' | 'warning' | 'good' | 'excellent';
  color: string;
  bgColor: string;
  issues: string[];
  score: number;
}

function calculateHealth(account: Account): HealthStatus {
  const issues: string[] = [];
  let score = 100;

  // Check engagement rate
  if (account.engagement_rate < 1) {
    issues.push('Very low engagement (<1%)');
    score -= 30;
  } else if (account.engagement_rate < 2) {
    issues.push('Low engagement (<2%)');
    score -= 15;
  }

  // Check follower growth
  if (account.growth_24h < 0) {
    issues.push(`Losing followers (${account.growth_24h} today)`);
    score -= 20;
  } else if (account.growth_24h === 0 && account.followers > 100) {
    issues.push('No growth today');
    score -= 10;
  }

  // Check view performance
  if (account.avg_views > 0 && account.views_24h === 0) {
    issues.push('No new views in 24h');
    score -= 15;
  }

  // Check posting frequency
  const recentPosts = account.recent_posts?.length || 0;
  if (recentPosts === 0) {
    issues.push('No posts tracked');
    score -= 20;
  } else if (recentPosts < 3) {
    issues.push('Very few posts');
    score -= 10;
  }

  // Check if account has low followers but high views (viral potential)
  if (account.followers < 1000 && account.avg_views > 1000) {
    score += 10; // Bonus for viral content
  }

  // Check for stalled growth (7d)
  if (account.growth_7d <= 0 && account.followers > 500) {
    issues.push('No weekly growth');
    score -= 15;
  }

  // Determine level
  let level: HealthStatus['level'];
  let color: string;
  let bgColor: string;

  if (score >= 80) {
    level = 'excellent';
    color = 'text-green-400';
    bgColor = 'bg-green-500/10 border-green-500/30';
  } else if (score >= 60) {
    level = 'good';
    color = 'text-blue-400';
    bgColor = 'bg-blue-500/10 border-blue-500/30';
  } else if (score >= 40) {
    level = 'warning';
    color = 'text-yellow-400';
    bgColor = 'bg-yellow-500/10 border-yellow-500/30';
  } else {
    level = 'critical';
    color = 'text-red-400';
    bgColor = 'bg-red-500/10 border-red-500/30';
  }

  return { level, color, bgColor, issues, score: Math.max(0, Math.min(100, score)) };
}

export default function HealthDashboard() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning'>('all');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/ig-tracker/health');
      const json = await res.json();
      setAccounts(json.accounts || []);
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

  const accountsWithHealth = accounts.map(acc => ({
    ...acc,
    health: calculateHealth(acc)
  })).sort((a, b) => a.health.score - b.health.score); // Worst first

  const filteredAccounts = accountsWithHealth.filter(acc => {
    if (filter === 'all') return true;
    if (filter === 'critical') return acc.health.level === 'critical';
    if (filter === 'warning') return acc.health.level === 'warning' || acc.health.level === 'critical';
    return true;
  });

  const stats = {
    critical: accountsWithHealth.filter(a => a.health.level === 'critical').length,
    warning: accountsWithHealth.filter(a => a.health.level === 'warning').length,
    good: accountsWithHealth.filter(a => a.health.level === 'good').length,
    excellent: accountsWithHealth.filter(a => a.health.level === 'excellent').length,
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white p-6">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-800 rounded w-64"></div>
            <div className="grid grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-24 bg-gray-800 rounded-xl"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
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
            <h1 className="text-lg font-semibold">🏥 Account Health</h1>
          </div>
          <button onClick={fetchData} className="text-gray-400 hover:text-white text-sm">
            Refresh
          </button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
            <p className="text-red-400 text-xs font-medium uppercase">Critical</p>
            <p className="text-3xl font-bold text-red-400">{stats.critical}</p>
          </div>
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
            <p className="text-yellow-400 text-xs font-medium uppercase">Warning</p>
            <p className="text-3xl font-bold text-yellow-400">{stats.warning}</p>
          </div>
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
            <p className="text-blue-400 text-xs font-medium uppercase">Good</p>
            <p className="text-3xl font-bold text-blue-400">{stats.good}</p>
          </div>
          <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
            <p className="text-green-400 text-xs font-medium uppercase">Excellent</p>
            <p className="text-3xl font-bold text-green-400">{stats.excellent}</p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { key: 'all', label: 'All Accounts' },
            { key: 'critical', label: '🚨 Critical Only' },
            { key: 'warning', label: '⚠️ Needs Attention' },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key as any)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                filter === key
                  ? 'bg-white text-black'
                  : 'bg-gray-800/50 text-gray-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Account Cards */}
        <div className="space-y-3">
          {filteredAccounts.map(account => (
            <div
              key={account.username}
              className={`rounded-xl border p-4 ${account.health.bgColor}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  {/* Health indicator */}
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold ${
                    account.health.level === 'critical' ? 'bg-red-500/20 text-red-400' :
                    account.health.level === 'warning' ? 'bg-yellow-500/20 text-yellow-400' :
                    account.health.level === 'good' ? 'bg-blue-500/20 text-blue-400' :
                    'bg-green-500/20 text-green-400'
                  }`}>
                    {account.health.score}
                  </div>
                  
                  <div>
                    <a
                      href={`https://instagram.com/${account.username}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-lg font-semibold hover:underline"
                    >
                      @{account.username}
                    </a>
                    <p className={`text-sm font-medium ${account.health.color}`}>
                      {account.health.level.charAt(0).toUpperCase() + account.health.level.slice(1)}
                    </p>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="flex gap-4 text-right text-sm">
                  <div>
                    <p className="font-bold">{formatNumber(account.followers)}</p>
                    <p className="text-gray-500 text-xs">followers</p>
                  </div>
                  <div>
                    <p className={`font-bold ${account.growth_24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {account.growth_24h >= 0 ? '+' : ''}{account.growth_24h}
                    </p>
                    <p className="text-gray-500 text-xs">24h</p>
                  </div>
                  <div>
                    <p className="font-bold">{account.engagement_rate?.toFixed(1) || 0}%</p>
                    <p className="text-gray-500 text-xs">eng</p>
                  </div>
                  <div>
                    <p className="font-bold">{formatNumber(account.avg_views || 0)}</p>
                    <p className="text-gray-500 text-xs">avg views</p>
                  </div>
                </div>
              </div>

              {/* Issues */}
              {account.health.issues.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {account.health.issues.map((issue, i) => (
                    <span
                      key={i}
                      className={`px-2 py-1 rounded text-xs ${
                        account.health.level === 'critical' ? 'bg-red-500/20 text-red-300' :
                        'bg-yellow-500/20 text-yellow-300'
                      }`}
                    >
                      {issue}
                    </span>
                  ))}
                </div>
              )}

              {/* No issues = show positive message */}
              {account.health.issues.length === 0 && (
                <p className="text-green-400/70 text-sm">✓ All metrics looking healthy</p>
              )}
            </div>
          ))}
        </div>

        {filteredAccounts.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <p className="text-4xl mb-4">✨</p>
            <p>No accounts match this filter</p>
          </div>
        )}
      </div>
    </div>
  );
}
