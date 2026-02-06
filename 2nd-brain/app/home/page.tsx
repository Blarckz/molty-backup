'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BarChart3, Video, HeartPulse, Trophy, TrendingUp, FileText,
  ClipboardList, Smartphone, Lightbulb, RefreshCw, Clock,
} from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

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

const formatNumber = (n: number) => {
  if (!n) return '0';
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return n.toString();
};

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 5) return '🌙 Night Owl Mode';
  if (hour < 12) return '☀️ Good Morning';
  if (hour < 17) return '🌤️ Good Afternoon';
  if (hour < 21) return '🌆 Good Evening';
  return '🌙 Night Mode';
};

const dashboards = [
  { href: '/ig-tracker/overview', icon: BarChart3, name: 'IG Command Center', desc: 'Full dashboard overview', color: 'purple' },
  { href: '/ig-tracker/posts', icon: Video, name: 'Posts Grid', desc: 'View all content', color: 'blue' },
  { href: '/ig-tracker/health', icon: HeartPulse, name: 'Account Health', desc: 'Check account status', color: 'green' },
  { href: '/ig-tracker/leaderboard', icon: Trophy, name: 'Leaderboard', desc: 'Top performers', color: 'yellow' },
  { href: '/ig-tracker/insights', icon: TrendingUp, name: 'Posting Insights', desc: 'Best times to post', color: 'indigo' },
  { href: '/ig-tracker/report', icon: FileText, name: 'Reports', desc: 'Generate shareable reports', color: 'gray' },
  { href: '/va-tasks', icon: ClipboardList, name: 'VA Tasks', desc: 'Daily task checklist', color: 'teal' },
  { href: '/phone-farm', icon: Smartphone, name: 'Phone Farm', desc: 'Device management', color: 'rose' },
];

const iconColorMap: Record<string, string> = {
  purple: 'text-purple-400 bg-purple-500/15',
  blue: 'text-blue-400 bg-blue-500/15',
  green: 'text-green-400 bg-green-500/15',
  yellow: 'text-yellow-400 bg-yellow-500/15',
  indigo: 'text-indigo-400 bg-indigo-500/15',
  gray: 'text-gray-400 bg-gray-500/15',
  teal: 'text-teal-400 bg-teal-500/15',
  rose: 'text-rose-400 bg-rose-500/15',
};

export default function HomePage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    fetchStats();
    const interval = setInterval(() => setTime(new Date()), 1000);
    const refreshInterval = setInterval(fetchStats, 60000);
    return () => { clearInterval(interval); clearInterval(refreshInterval); };
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/home/stats');
      setStats(await res.json());
    } catch (err) { console.error('Failed to load stats:', err); }
    finally { setLoading(false); }
  };

  const dateLine = time.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });

  return (
    <DashboardLayout title="Home" subtitle={`${greeting()} — ${dateLine}`}>
      {/* Clock + Quick Stats */}
      <div className="mb-6 animate-fade-in-up">
        <div className="glass-static p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="text-4xl font-mono font-light text-white tracking-wide">
              {time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
            </p>
            <p className="text-xs text-gray-500 mt-1">{dateLine}</p>
          </div>
          {stats?.igTracker && (
            <div className="flex gap-4">
              <div className="text-center">
                <p className="text-xl font-bold text-white">{formatNumber(stats.igTracker.totalFollowers)}</p>
                <p className="text-[10px] text-gray-500 uppercase tracking-wider">Followers</p>
              </div>
              <div className="text-center">
                <p className="text-xl font-bold text-green-400">+{formatNumber(stats.igTracker.views24h)}</p>
                <p className="text-[10px] text-gray-500 uppercase tracking-wider">Views 24h</p>
              </div>
              <div className="text-center">
                <p className="text-xl font-bold text-purple-400">{stats.igTracker.accounts}</p>
                <p className="text-[10px] text-gray-500 uppercase tracking-wider">Accounts</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Dashboards Grid */}
      <div className="mb-6">
        <h2 className="text-[11px] font-bold uppercase tracking-widest text-gray-500 mb-3">Dashboards</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 stagger">
          {dashboards.map((dash) => {
            const Icon = dash.icon;
            const colors = iconColorMap[dash.color] || iconColorMap.gray;
            return (
              <Link
                key={dash.href}
                href={dash.href}
                className="glass p-4 animate-fade-in-up group"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${colors}`}>
                  <Icon size={18} />
                </div>
                <h3 className="text-sm font-semibold text-white group-hover:text-purple-200 transition-colors">{dash.name}</h3>
                <p className="text-[11px] text-gray-500 mt-1">{dash.desc}</p>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-6">
        <h2 className="text-[11px] font-bold uppercase tracking-widest text-gray-500 mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-3 stagger">
          <Link href="/content-ideas" className="glass p-4 flex items-center gap-3 animate-fade-in-up group">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 flex items-center justify-center">
              <Lightbulb size={16} className="text-amber-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-white group-hover:text-purple-200 transition-colors">Content Ideas</p>
              <p className="text-[11px] text-gray-500">Generate reel concepts</p>
            </div>
          </Link>
          <Link href="/ig-tracker" className="glass p-4 flex items-center gap-3 animate-fade-in-up group">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/15 flex items-center justify-center">
              <RefreshCw size={16} className="text-cyan-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-white group-hover:text-purple-200 transition-colors">Raw Tracker Data</p>
              <p className="text-[11px] text-gray-500">Full account table</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center text-gray-600 text-xs py-4">
        <p>Built with 💜 by Molty • Running on Clawdbot</p>
        {stats?.lastUpdated && (
          <p className="mt-1 flex items-center justify-center gap-1">
            <Clock size={10} />
            Last sync: {new Date(stats.lastUpdated).toLocaleTimeString()}
          </p>
        )}
      </div>
    </DashboardLayout>
  );
}
