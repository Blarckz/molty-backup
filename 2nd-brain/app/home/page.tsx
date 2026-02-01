'use client';

import { useEffect, useState } from 'react';

interface DashboardStats {
  igTracker: {
    accounts: number;
    totalFollowers: number;
    views24h: number;
    needsAttention: number;
  };
  phoneFarm: {
    online: number;
    offline: number;
  };
  vaTasks: {
    completed: number;
    total: number;
  };
  lastUpdated: string;
}

export default function HomePage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    fetchStats();
    const interval = setInterval(() => setTime(new Date()), 1000);
    const refreshInterval = setInterval(fetchStats, 60000);
    return () => {
      clearInterval(interval);
      clearInterval(refreshInterval);
    };
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/home/stats');
      const json = await res.json();
      setStats(json);
    } catch (err) {
      console.error('Failed to load stats:', err);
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

  const greeting = () => {
    const hour = time.getHours();
    if (hour < 5) return '🌙 Night Owl Mode';
    if (hour < 12) return '☀️ Good Morning';
    if (hour < 17) return '🌤️ Good Afternoon';
    if (hour < 21) return '🌆 Good Evening';
    return '🌙 Night Mode';
  };

  const dashboards = [
    {
      href: '/ig-tracker/overview',
      icon: '📊',
      name: 'IG Command Center',
      desc: 'Full dashboard overview',
      color: 'from-purple-500/20 to-pink-500/20',
      border: 'border-purple-500/30',
      stat: stats?.igTracker ? `${stats.igTracker.accounts} accounts` : null,
    },
    {
      href: '/ig-tracker/posts',
      icon: '📹',
      name: 'Posts Grid',
      desc: 'View all content',
      color: 'from-blue-500/20 to-cyan-500/20',
      border: 'border-blue-500/30',
      stat: stats?.igTracker ? `+${formatNumber(stats.igTracker.views24h)} views/24h` : null,
    },
    {
      href: '/ig-tracker/health',
      icon: '🏥',
      name: 'Account Health',
      desc: 'Check account status',
      color: 'from-green-500/20 to-emerald-500/20',
      border: 'border-green-500/30',
      stat: stats?.igTracker?.needsAttention ? `${stats.igTracker.needsAttention} need attention` : 'All healthy',
    },
    {
      href: '/ig-tracker/leaderboard',
      icon: '🏆',
      name: 'Leaderboard',
      desc: 'Top performers',
      color: 'from-yellow-500/20 to-orange-500/20',
      border: 'border-yellow-500/30',
    },
    {
      href: '/ig-tracker/insights',
      icon: '📈',
      name: 'Posting Insights',
      desc: 'Best times to post',
      color: 'from-indigo-500/20 to-violet-500/20',
      border: 'border-indigo-500/30',
    },
    {
      href: '/ig-tracker/report',
      icon: '📄',
      name: 'Reports',
      desc: 'Generate shareable reports',
      color: 'from-gray-500/20 to-slate-500/20',
      border: 'border-gray-500/30',
    },
    {
      href: '/va-tasks',
      icon: '📋',
      name: 'VA Tasks',
      desc: 'Daily task checklist',
      color: 'from-teal-500/20 to-cyan-500/20',
      border: 'border-teal-500/30',
      stat: stats?.vaTasks ? `${stats.vaTasks.completed}/${stats.vaTasks.total} done` : null,
    },
    {
      href: '/phone-farm',
      icon: '📱',
      name: 'Phone Farm',
      desc: 'Device management',
      color: 'from-rose-500/20 to-red-500/20',
      border: 'border-rose-500/30',
      stat: stats?.phoneFarm ? `${stats.phoneFarm.online} online` : null,
    },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Hero Header */}
      <header className="border-b border-gray-800/50">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm mb-1">{greeting()}</p>
              <h1 className="text-3xl font-bold">Petar's Dashboard</h1>
            </div>
            <div className="text-right">
              <p className="text-3xl font-mono font-light">
                {time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
              </p>
              <p className="text-gray-500 text-sm">
                {time.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
              </p>
            </div>
          </div>

          {/* Quick Stats */}
          {stats?.igTracker && (
            <div className="grid grid-cols-3 gap-4 mt-6">
              <div className="bg-gray-800/30 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold">{formatNumber(stats.igTracker.totalFollowers)}</p>
                <p className="text-xs text-gray-500">Total Followers</p>
              </div>
              <div className="bg-gray-800/30 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-green-400">+{formatNumber(stats.igTracker.views24h)}</p>
                <p className="text-xs text-gray-500">Views Today</p>
              </div>
              <div className="bg-gray-800/30 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold">{stats.igTracker.accounts}</p>
                <p className="text-xs text-gray-500">Accounts</p>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Dashboard Grid */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-4">
          Dashboards
        </h2>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {dashboards.map((dash) => (
            <a
              key={dash.href}
              href={dash.href}
              className={`bg-gradient-to-br ${dash.color} border ${dash.border} rounded-2xl p-4 hover:scale-[1.02] transition-all group`}
            >
              <span className="text-3xl">{dash.icon}</span>
              <h3 className="font-semibold mt-3">{dash.name}</h3>
              <p className="text-xs text-gray-400 mt-1">{dash.desc}</p>
              {dash.stat && (
                <p className="text-xs text-gray-500 mt-2 bg-black/20 px-2 py-1 rounded inline-block">
                  {dash.stat}
                </p>
              )}
            </a>
          ))}
        </div>

        {/* Quick Actions */}
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-4 mt-10">
          Quick Actions
        </h2>
        
        <div className="grid grid-cols-2 gap-3">
          <a 
            href="/ig-tracker" 
            className="bg-gray-800/30 hover:bg-gray-800/50 border border-gray-700/30 rounded-xl p-4 flex items-center gap-3"
          >
            <span className="text-xl">🔄</span>
            <div>
              <p className="font-medium">Raw Tracker Data</p>
              <p className="text-xs text-gray-500">Full account table</p>
            </div>
          </a>
          <a 
            href="https://clawdhub.com" 
            target="_blank"
            className="bg-gray-800/30 hover:bg-gray-800/50 border border-gray-700/30 rounded-xl p-4 flex items-center gap-3"
          >
            <span className="text-xl">🎯</span>
            <div>
              <p className="font-medium">ClawdHub</p>
              <p className="text-xs text-gray-500">Find new skills</p>
            </div>
          </a>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-gray-600 text-xs">
          <p>Built with 💜 by Molty • Running on Clawdbot</p>
          {stats?.lastUpdated && (
            <p className="mt-1">Last sync: {new Date(stats.lastUpdated).toLocaleTimeString()}</p>
          )}
        </div>
      </main>
    </div>
  );
}
