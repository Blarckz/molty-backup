'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/app/components/ui';
import { Activity, AlertTriangle, CheckCircle, Heart, Shield, TrendingUp, Users, Eye, RefreshCw } from 'lucide-react';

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

  if (account.engagement_rate < 1) {
    issues.push('Very low engagement (<1%)');
    score -= 30;
  } else if (account.engagement_rate < 2) {
    issues.push('Low engagement (<2%)');
    score -= 15;
  }

  if (account.growth_24h < 0) {
    issues.push(`Losing followers (${account.growth_24h} today)`);
    score -= 20;
  } else if (account.growth_24h === 0 && account.followers > 100) {
    issues.push('No growth today');
    score -= 10;
  }

  if (account.avg_views > 0 && account.views_24h === 0) {
    issues.push('No new views in 24h');
    score -= 15;
  }

  const recentPosts = account.recent_posts?.length || 0;
  if (recentPosts === 0) {
    issues.push('No posts tracked');
    score -= 20;
  } else if (recentPosts < 3) {
    issues.push('Very few posts');
    score -= 10;
  }

  if (account.followers < 1000 && account.avg_views > 1000) {
    score += 10;
  }

  if (account.growth_7d <= 0 && account.followers > 500) {
    issues.push('No weekly growth');
    score -= 15;
  }

  let level: HealthStatus['level'];
  let color: string;
  let bgColor: string;

  if (score >= 80) {
    level = 'excellent';
    color = 'text-green-400';
    bgColor = 'bg-green-500/10 border-green-500/20';
  } else if (score >= 60) {
    level = 'good';
    color = 'text-blue-400';
    bgColor = 'bg-blue-500/10 border-blue-500/20';
  } else if (score >= 40) {
    level = 'warning';
    color = 'text-yellow-400';
    bgColor = 'bg-yellow-500/10 border-yellow-500/20';
  } else {
    level = 'critical';
    color = 'text-red-400';
    bgColor = 'bg-red-500/10 border-red-500/20';
  }

  return { level, color, bgColor, issues, score: Math.max(0, Math.min(100, score)) };
}

const formatNumber = (n: number) => {
  if (!n) return '0';
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return n.toString();
};

export default function HealthDashboard() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning'>('all');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/ig-tracker/health');
      const json = await res.json();
      setAccounts(json.accounts || []);
    } catch (err) { console.error('Failed to load:', err); }
    finally { setLoading(false); }
  };

  const accountsWithHealth = accounts.map(acc => ({
    ...acc,
    health: calculateHealth(acc)
  })).sort((a, b) => a.health.score - b.health.score);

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
      <DashboardLayout title="Account Health" subtitle="Loading...">
        <div className="flex items-center justify-center h-[60vh]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-gray-500">Analyzing account health…</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Account Health" subtitle={`${accounts.length} accounts monitored`}>
      {/* Action Bar */}
      <div className="flex items-center justify-between mb-6 animate-fade-in-up">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500/20 to-orange-500/20 border border-red-500/20 flex items-center justify-center">
            <Shield size={18} className="text-red-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Health Monitor</h2>
            <p className="text-xs text-gray-500">{stats.critical} critical • {stats.warning} warning • {stats.good + stats.excellent} healthy</p>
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

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 stagger animate-fade-in-up" style={{ animationDelay: '80ms' }}>
        <div className="glass p-4 !border-red-500/20">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-red-400 font-bold mb-2">
            <AlertTriangle size={12} /> Critical
          </div>
          <p className="text-3xl font-bold text-red-400">{stats.critical}</p>
        </div>
        <div className="glass p-4 !border-yellow-500/20">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-yellow-400 font-bold mb-2">
            <Activity size={12} /> Warning
          </div>
          <p className="text-3xl font-bold text-yellow-400">{stats.warning}</p>
        </div>
        <div className="glass p-4 !border-blue-500/20">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-blue-400 font-bold mb-2">
            <Heart size={12} /> Good
          </div>
          <p className="text-3xl font-bold text-blue-400">{stats.good}</p>
        </div>
        <div className="glass p-4 !border-green-500/20">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-green-400 font-bold mb-2">
            <CheckCircle size={12} /> Excellent
          </div>
          <p className="text-3xl font-bold text-green-400">{stats.excellent}</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6 animate-fade-in-up" style={{ animationDelay: '160ms' }}>
        {[
          { key: 'all', label: 'All Accounts' },
          { key: 'critical', label: '🚨 Critical Only' },
          { key: 'warning', label: '⚠️ Needs Attention' },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key as 'all' | 'critical' | 'warning')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
              filter === key
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                : 'bg-[#12102a]/40 text-gray-500 border border-[#2a2a4e]/20 hover:text-gray-300 hover:border-[#2a2a4e]/50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Account Cards */}
      <div className="space-y-3 stagger animate-fade-in-up" style={{ animationDelay: '240ms' }}>
        {filteredAccounts.map(account => (
          <div
            key={account.username}
            className={`glass-glow overflow-hidden !rounded-xl border ${account.health.bgColor}`}
          >
            <div className="p-5">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  {/* Health Score Circle */}
                  <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-lg font-bold border ${
                    account.health.level === 'critical' ? 'bg-red-500/15 text-red-400 border-red-500/20' :
                    account.health.level === 'warning' ? 'bg-yellow-500/15 text-yellow-400 border-yellow-500/20' :
                    account.health.level === 'good' ? 'bg-blue-500/15 text-blue-400 border-blue-500/20' :
                    'bg-green-500/15 text-green-400 border-green-500/20'
                  }`}>
                    {account.health.score}
                  </div>

                  <div>
                    <a
                      href={`https://instagram.com/${account.username}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-lg font-bold text-white hover:text-purple-300 transition-colors"
                    >
                      @{account.username}
                    </a>
                    <p className={`text-sm font-medium ${account.health.color}`}>
                      {account.health.level.charAt(0).toUpperCase() + account.health.level.slice(1)}
                    </p>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="flex gap-5 text-right text-sm">
                  <div>
                    <p className="font-bold text-white">{formatNumber(account.followers)}</p>
                    <p className="text-[10px] uppercase tracking-wider text-gray-600">Followers</p>
                  </div>
                  <div>
                    <p className={`font-bold ${account.growth_24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {account.growth_24h >= 0 ? '+' : ''}{account.growth_24h}
                    </p>
                    <p className="text-[10px] uppercase tracking-wider text-gray-600">24h</p>
                  </div>
                  <div>
                    <p className="font-bold text-white">{account.engagement_rate?.toFixed(1) || 0}%</p>
                    <p className="text-[10px] uppercase tracking-wider text-gray-600">Eng</p>
                  </div>
                  <div>
                    <p className="font-bold text-purple-400">{formatNumber(account.avg_views || 0)}</p>
                    <p className="text-[10px] uppercase tracking-wider text-gray-600">Avg Views</p>
                  </div>
                </div>
              </div>

              {/* Issues */}
              {account.health.issues.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {account.health.issues.map((issue, i) => (
                    <span
                      key={i}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                        account.health.level === 'critical' ? 'bg-red-500/15 text-red-300 border border-red-500/20' :
                        'bg-yellow-500/15 text-yellow-300 border border-yellow-500/20'
                      }`}
                    >
                      {issue}
                    </span>
                  ))}
                </div>
              )}

              {account.health.issues.length === 0 && (
                <p className="text-green-400/70 text-sm flex items-center gap-1.5">
                  <CheckCircle size={14} /> All metrics looking healthy
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {filteredAccounts.length === 0 && (
        <div className="text-center py-16 text-gray-500 animate-fade-in">
          <p className="text-4xl mb-4">✨</p>
          <p className="text-gray-400">No accounts match this filter</p>
        </div>
      )}
    </DashboardLayout>
  );
}
