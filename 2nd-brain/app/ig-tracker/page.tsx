'use client';

import { useEffect, useState, useMemo } from 'react';
import {
  RefreshCw, Users, Eye, TrendingUp, ChevronDown, ChevronRight,
  Settings, X, Heart, MessageCircle, Zap, Award, Flame, Activity,
  Radio, BarChart3, Target, Sparkles,
} from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

// ==================== TYPES ====================
interface Post {
  id: string;
  type: string;
  url?: string;
  views: number;
  likes: number;
  comments?: number;
  thumbnail?: string;
}

interface Account {
  username: string;
  followers: number;
  following: number;
  posts: number;
  total_views: number;
  views_24h: number;
  views_velocity: number;
  velocity_trend?: 'up' | 'down' | 'stable';
  sparkline?: number[];
  avg_views_all_time: number;
  avg_views_7d: number;
  avg_likes: number;
  avg_comments: number;
  engagement_rate: number;
  total_likes: number;
  total_comments: number;
  growth_24h: number;
  growth_7d: number;
  top_post_views: number;
  viral_score: number;
  recent_posts?: Post[];
  history?: Array<{ timestamp: string; followers: number; total_views: number }>;
  is_private?: boolean;
  last_updated?: string;
  error?: string;
}

interface TimelineEntry {
  timestamp: string;
  views: number;
  followers: number;
}

interface DailyEntry {
  date: string;
  views: number;
  followers: number;
  viewsGained: number;
  followersGained: number;
}

interface HourlyEntry {
  timestamp: string;
  views: number;
}

interface Summary {
  total_accounts: number;
  total_followers: number;
  total_views: number;
  total_views_24h: number;
  total_growth_24h: number;
  total_growth_7d: number;
  total_likes: number;
  total_comments: number;
  total_posts: number;
  avg_engagement: number;
  avg_views_per_post: number;
  avg_views_per_account: number;
  top_performer?: { username: string; views: number; views_24h: number; followers_growth: number };
  fastest_growing?: { username: string; views_24h: number; followers_growth_24h: number; followers_growth_7d: number };
  most_viral?: { username: string; top_post_views: number; viral_score: number };
  daily_timeline?: DailyEntry[];
  hourly_timeline?: HourlyEntry[];
}

interface TrackerData {
  status: string;
  last_updated: string | null;
  summary: Summary | null;
  accounts: Account[];
}

interface ActivityData {
  scanner: {
    isRunning: boolean;
    checksToday: number;
    queuePosition: number;
    lastCheck: string | null;
  };
  progress: {
    scannedToday: number;
    deepScannedToday: number;
    totalAccounts: number;
    pendingDeepScan: number;
  };
  accounts: Array<{
    username: string;
    lastCheck: string | null;
    lastDeepScan: string | null;
    totalViews: number;
    followers: number;
  }>;
  logs: string[];
}

// ==================== UTILS ====================
const formatNumber = (n: number) => {
  if (!n && n !== 0) return '0';
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return n.toLocaleString();
};

const formatGrowth = (n: number) => {
  if (n > 0) return `+${formatNumber(n)}`;
  if (n < 0) return formatNumber(n);
  return '0';
};

const timeAgo = (date: string) => {
  const now = new Date();
  const then = new Date(date);
  const diff = Math.floor((now.getTime() - then.getTime()) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
};

// Mini sparkline
const Sparkline = ({ data, color = '#22c55e', width = 60, height = 20 }: { data: number[]; color?: string; width?: number; height?: number }) => {
  if (!data || data.length < 2) return <span className="text-gray-600 text-xs">--</span>;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / range) * (height - 4) - 2;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg width={width} height={height} className="inline-block">
      <polyline fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={points} />
    </svg>
  );
};

// Cumulative Views Line Chart with Y-axis and tooltips
const CumulativeChart = ({ data }: { data: DailyEntry[] }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!data || data.length < 1) return null;

  const views = data.map(d => d.views);
  const min = Math.min(...views);
  const max = Math.max(...views);
  const range = max - min || 1;

  const width = 100;
  const height = 60;
  const leftPadding = 0;

  const points = data.map((d, i) => {
    const x = leftPadding + (i / Math.max(data.length - 1, 1)) * (width - leftPadding);
    const y = height - ((d.views - min) / range) * (height - 10) - 5;
    return { x, y, data: d, idx: i };
  });
  const pathStr = `M ${points.map(p => `${p.x},${p.y}`).join(' L ')}`;
  const midVal = min + range / 2;

  return (
    <div className="relative">
      <div className="absolute left-0 top-0 h-[60px] flex flex-col justify-between text-[10px] text-gray-500 pr-1" style={{ width: '40px' }}>
        <span>{formatNumber(max)}</span>
        <span>{formatNumber(midVal)}</span>
        <span>{formatNumber(min)}</span>
      </div>
      <div className="ml-[45px]">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-[60px]" preserveAspectRatio="none">
          <line x1="0" y1={height / 2} x2={width} y2={height / 2} stroke="rgba(42,42,78,0.4)" strokeWidth="0.5" strokeDasharray="2" />
          <defs>
            <linearGradient id="chartLine" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#3b82f6" />
            </linearGradient>
          </defs>
          <path d={pathStr} fill="none" stroke="url(#chartLine)" strokeWidth="2" />
          {points.map((p) => (
            <circle
              key={p.data.date}
              cx={p.x}
              cy={p.y}
              r={hoveredIdx === p.idx ? 4 : 2}
              fill={hoveredIdx === p.idx ? '#a78bfa' : '#8b5cf6'}
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredIdx(p.idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            />
          ))}
        </svg>
        {hoveredIdx !== null && points[hoveredIdx] && (
          <div
            className="absolute bg-[#1a1a2e] border border-[#2a2a4e] rounded-lg px-2.5 py-1.5 text-xs z-20 pointer-events-none shadow-xl"
            style={{
              left: `calc(45px + ${(hoveredIdx / Math.max(data.length - 1, 1)) * 100}% - 40px)`,
              top: '-40px'
            }}
          >
            <div className="font-bold text-purple-400">{formatNumber(points[hoveredIdx].data.views)}</div>
            <div className="text-gray-500">{points[hoveredIdx].data.date}</div>
          </div>
        )}
        <div className="flex justify-between text-[10px] text-gray-600 mt-1">
          <span>{data[0]?.date?.slice(5)}</span>
          <span>{data[data.length - 1]?.date?.slice(5)}</span>
        </div>
      </div>
    </div>
  );
};

// Daily Bar Chart Component
const DailyBarChart = ({ data, height = 100 }: { data: DailyEntry[]; height?: number }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!data || data.length < 1) {
    return (
      <div className="h-[100px] flex flex-col items-center justify-center text-gray-500 text-sm">
        <BarChart3 size={24} className="text-gray-600 mb-2" />
        <div>Building history...</div>
        <div className="text-xs mt-1 text-gray-600">Day-by-day data will appear as tracking continues</div>
      </div>
    );
  }

  const viewsGained = data.map(d => d.viewsGained);
  const max = Math.max(...viewsGained, 1);
  const totalGained = viewsGained.reduce((a, b) => a + b, 0);
  const midVal = max / 2;

  return (
    <div className="relative" style={{ height }}>
      <div className="absolute left-0 top-0 h-[70px] flex flex-col justify-between text-[10px] text-gray-600" style={{ width: '40px' }}>
        <span>+{formatNumber(max)}</span>
        <span>+{formatNumber(midVal)}</span>
        <span>0</span>
      </div>
      <div className="ml-[45px] h-[70px] flex items-end gap-1 relative">
        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
          <div className="border-b border-[#2a2a4e]/30 border-dashed" />
          <div className="border-b border-[#2a2a4e]/30 border-dashed" />
          <div />
        </div>
        {data.map((d, i) => {
          const barHeight = (d.viewsGained / max) * 100;
          const isToday = d.date === new Date().toISOString().slice(0, 10);
          const isHovered = hoveredIdx === i;
          return (
            <div
              key={d.date}
              className="flex-1 flex flex-col items-center relative z-10"
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              {isHovered && (
                <div className="absolute bottom-full mb-2 bg-[#1a1a2e] border border-[#2a2a4e] rounded-lg px-2.5 py-1.5 text-xs whitespace-nowrap z-20 shadow-xl">
                  <div className="font-bold text-green-400">+{formatNumber(d.viewsGained)}</div>
                  <div className="text-gray-500">{d.date}</div>
                  <div className="text-gray-600">Total: {formatNumber(d.views)}</div>
                </div>
              )}
              <div
                className={`w-full rounded-t cursor-pointer transition-all duration-300 ${
                  isToday
                    ? 'bg-gradient-to-t from-purple-600 to-purple-400'
                    : 'bg-gradient-to-t from-green-600 to-green-400'
                } ${isHovered ? 'opacity-100 scale-105' : 'opacity-70 hover:opacity-100'}`}
                style={{ height: `${Math.max(barHeight, 5)}%`, minHeight: '4px' }}
              />
              <div className={`text-[10px] mt-1 ${isHovered ? 'text-white' : 'text-gray-700'}`}>
                {new Date(d.date).toLocaleDateString('en-US', { day: 'numeric' })}
              </div>
            </div>
          );
        })}
      </div>
      <div className="absolute top-0 right-0 text-right">
        <div className="text-xl font-bold text-green-400">+{formatNumber(totalGained)}</div>
        <div className="text-xs text-gray-600">{data.length} day{data.length !== 1 ? 's' : ''}</div>
      </div>
    </div>
  );
};

// ==================== MAIN COMPONENT ====================
export default function IGTrackerPage() {
  const [data, setData] = useState<TrackerData | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedAccount, setExpandedAccount] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'views' | 'followers' | 'growth' | 'engagement'>('views');
  const [showSettings, setShowSettings] = useState(false);
  const [showPostsModal, setShowPostsModal] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [showActivity, setShowActivity] = useState(false);
  const [activity, setActivity] = useState<ActivityData | null>(null);

  // Settings state
  const [newAccount, setNewAccount] = useState('');
  const [cookiesInput, setCookiesInput] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchData();
    fetchActivity();
    const interval = setInterval(fetchData, 30000);
    const activityInterval = setInterval(fetchActivity, 10000);
    return () => {
      clearInterval(interval);
      clearInterval(activityInterval);
    };
  }, []);

  const fetchActivity = async () => {
    try {
      const res = await fetch('/api/ig-tracker/activity');
      const json = await res.json();
      if (json.status === 'ok') {
        setActivity(json);
      }
    } catch { /* ignore */ }
  };

  const fetchData = async () => {
    try {
      const res = await fetch('/api/ig-tracker');
      const json = await res.json();
      setData(json);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await fetch('/api/ig-tracker/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'run' })
      });
      await fetchData();
    } catch { /* ignore */ }
    setRefreshing(false);
  };

  const handleAddAccount = async () => {
    if (!newAccount.trim()) return;
    setActionLoading('add');
    try {
      const res = await fetch('/api/ig-tracker/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'add', username: newAccount.replace('@', '').trim() })
      });
      const json = await res.json();
      if (json.success) { setNewAccount(''); fetchData(); }
      setMessage({ type: json.success ? 'success' : 'error', text: json.success ? 'Added!' : json.error });
    } catch { setMessage({ type: 'error', text: 'Failed' }); }
    setActionLoading(null);
  };

  const handleRemoveAccount = async (username: string) => {
    if (!confirm(`Remove @${username}?`)) return;
    try {
      await fetch('/api/ig-tracker/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'remove', username })
      });
      fetchData();
    } catch { /* ignore */ }
  };

  const handleSetCookies = async () => {
    if (!cookiesInput.trim()) return;
    setActionLoading('cookies');
    try {
      const cookies = JSON.parse(cookiesInput);
      const res = await fetch('/api/ig-tracker/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'set-cookies', cookies })
      });
      const json = await res.json();
      if (json.success) { setCookiesInput(''); }
      setMessage({ type: json.success ? 'success' : 'error', text: json.success ? 'Saved!' : json.error });
    } catch { setMessage({ type: 'error', text: 'Invalid JSON' }); }
    setActionLoading(null);
  };

  const sortedAccounts = useMemo(() => {
    if (!data?.accounts) return [];
    return [...data.accounts].sort((a, b) => {
      switch (sortBy) {
        case 'growth': return (b.growth_24h || 0) - (a.growth_24h || 0);
        case 'followers': return (b.followers || 0) - (a.followers || 0);
        case 'engagement': return (b.engagement_rate || 0) - (a.engagement_rate || 0);
        default: return (b.total_views || 0) - (a.total_views || 0);
      }
    });
  }, [data?.accounts, sortBy]);

  const postsModalAccount = useMemo(() => {
    if (!showPostsModal || !data?.accounts) return null;
    return data.accounts.find(a => a.username === showPostsModal);
  }, [showPostsModal, data?.accounts]);

  if (loading) {
    return (
      <DashboardLayout title="IG Tracker" subtitle="Loading...">
        <div className="flex items-center justify-center h-[60vh]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-gray-500">Loading tracker data…</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const s = data?.summary;

  return (
    <DashboardLayout title="IG Tracker" subtitle={data?.last_updated ? `Updated ${timeAgo(data.last_updated)}` : undefined}>
      {/* ── Message Toast ── */}
      {message && (
        <div className={`mb-4 p-3 rounded-xl flex justify-between items-center text-sm animate-fade-in-up ${
          message.type === 'success'
            ? 'bg-green-500/10 border border-green-500/20 text-green-400'
            : 'bg-red-500/10 border border-red-500/20 text-red-400'
        }`}>
          <span>{message.text}</span>
          <button onClick={() => setMessage(null)} className="ml-3 hover:text-white transition-colors">
            <X size={14} />
          </button>
        </div>
      )}

      {/* ── Action Bar ── */}
      <div className="flex items-center justify-between mb-6 animate-fade-in-up">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-purple-500/20 flex items-center justify-center">
            <Activity size={18} className="text-purple-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Instagram Analytics</h2>
            <p className="text-xs text-gray-500">{s?.total_accounts || 0} accounts • {formatNumber(s?.total_posts || 0)} posts tracked</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSettings(true)}
            className="w-10 h-10 rounded-xl bg-[#12102a]/60 border border-[#2a2a4e]/40 flex items-center justify-center text-gray-500 hover:text-white hover:bg-[#1e1a35] hover:border-purple-500/30 transition-all duration-200"
          >
            <Settings size={18} />
          </button>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white text-sm font-medium disabled:opacity-50 transition-all duration-200 shadow-lg shadow-purple-500/20"
          >
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* ═══════════════════════════════════════════
          SCANNER ACTIVITY PANEL
          ═══════════════════════════════════════════ */}
      <div className="glass-card-glow overflow-hidden mb-6 animate-fade-in-up" style={{ animationDelay: '80ms' }}>
        <button
          onClick={() => setShowActivity(!showActivity)}
          className="w-full flex items-center justify-between p-4 hover:bg-white/[0.02] transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className={`w-2.5 h-2.5 rounded-full ${activity?.scanner?.isRunning ? 'bg-green-500 animate-pulse-glow' : 'bg-red-500'}`} />
            <Radio size={16} className="text-purple-400" />
            <span className="font-semibold text-white text-sm">Scanner</span>
            {activity && (
              <span className="text-sm text-gray-500">
                • {activity.progress.deepScannedToday}/{activity.progress.totalAccounts} accounts scanned
              </span>
            )}
          </div>
          {showActivity ? <ChevronDown size={16} className="text-gray-500" /> : <ChevronRight size={16} className="text-gray-500" />}
        </button>

        {showActivity && activity && (
          <div className="border-t border-[#2a2a4e]/40 p-5">
            {/* Progress Bar */}
            <div className="mb-5">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-400">Today&apos;s Progress</span>
                <span className="text-green-400 font-medium">{activity.progress.deepScannedToday} of {activity.progress.totalAccounts} accounts</span>
              </div>
              <div className="w-full bg-[#1a1a2e] rounded-full h-2.5 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-green-500 to-emerald-400 h-2.5 rounded-full transition-all duration-500"
                  style={{ width: `${(activity.progress.deepScannedToday / Math.max(activity.progress.totalAccounts, 1)) * 100}%` }}
                />
              </div>
              {activity.progress.pendingDeepScan > 0 && (
                <p className="text-xs text-yellow-400/80 mt-2 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-yellow-400" />
                  {activity.progress.pendingDeepScan} accounts waiting to be scanned
                </p>
              )}
            </div>

            {/* Accounts List */}
            <h4 className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-600 mb-3">ACCOUNTS ({activity.accounts.length})</h4>
            <div className="max-h-[300px] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="text-[10px] text-gray-600 border-b border-[#2a2a4e]/30 uppercase tracking-wider">
                  <tr>
                    <th className="text-left py-2 font-medium">Account</th>
                    <th className="text-right py-2 font-medium">Views</th>
                    <th className="text-right py-2 font-medium">Last Scan</th>
                    <th className="text-center py-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {[...activity.accounts]
                    .sort((a, b) => {
                      const today = new Date().toISOString().slice(0, 10);
                      const aScanned = a.lastDeepScan?.startsWith(today);
                      const bScanned = b.lastDeepScan?.startsWith(today);
                      if (aScanned !== bScanned) return aScanned ? 1 : -1;
                      return new Date(b.lastCheck || 0).getTime() - new Date(a.lastCheck || 0).getTime();
                    })
                    .map(acc => {
                      const today = new Date().toISOString().slice(0, 10);
                      const scannedToday = acc.lastDeepScan?.startsWith(today);
                      const lastCheckTime = acc.lastCheck
                        ? new Date(acc.lastCheck).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                        : '--';
                      return (
                        <tr key={acc.username} className="border-b border-[#2a2a4e]/20 hover:bg-white/[0.02] transition-colors">
                          <td className="py-2.5">
                            <span className="text-gray-300 font-medium">@{acc.username}</span>
                          </td>
                          <td className="py-2.5 text-right text-gray-400 font-mono text-xs">{formatNumber(acc.totalViews)}</td>
                          <td className="py-2.5 text-right text-gray-600 text-xs font-mono">{lastCheckTime}</td>
                          <td className="py-2.5 text-center">
                            {scannedToday ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-green-500/10 text-green-400 border border-green-500/20">✓ Done</span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">Pending</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ═══════════════════════════════════════════
          TOP SUMMARY SECTION
          ═══════════════════════════════════════════ */}
      <div className="glass-card-static p-5 mb-6 animate-fade-in-up" style={{ animationDelay: '160ms' }}>
        {/* Main Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-5 stagger-children">
          {/* Accounts */}
          <div className="bg-[#12102a]/60 rounded-xl p-4 border border-[#2a2a4e]/30 animate-fade-in-up">
            <div className="flex items-center gap-1.5 text-gray-500 text-[10px] uppercase tracking-wider font-medium mb-2">
              <Users size={12} /> Accounts
            </div>
            <div className="text-2xl font-bold text-white">{s?.total_accounts || 0}</div>
          </div>

          {/* Total Followers */}
          <div className="bg-[#12102a]/60 rounded-xl p-4 border border-[#2a2a4e]/30 animate-fade-in-up">
            <div className="flex items-center gap-1.5 text-gray-500 text-[10px] uppercase tracking-wider font-medium mb-2">
              <Users size={12} /> Followers
            </div>
            <div className="text-2xl font-bold text-white">{formatNumber(s?.total_followers || 0)}</div>
            <div className={`text-xs mt-1 font-medium ${(s?.total_growth_24h || 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {formatGrowth(s?.total_growth_24h || 0)} today
            </div>
          </div>

          {/* Total Views */}
          <div className="bg-[#12102a]/60 rounded-xl p-4 border border-purple-500/20 animate-fade-in-up">
            <div className="flex items-center gap-1.5 text-gray-500 text-[10px] uppercase tracking-wider font-medium mb-2">
              <Eye size={12} /> Total Views
            </div>
            <div className="text-2xl font-bold text-purple-400">{formatNumber(s?.total_views || 0)}</div>
            <div className="text-xs text-green-400 mt-1 font-medium">
              +{formatNumber(s?.total_views_24h || 0)} today
            </div>
          </div>

          {/* Avg Views/Post */}
          <div className="bg-[#12102a]/60 rounded-xl p-4 border border-[#2a2a4e]/30 animate-fade-in-up">
            <div className="flex items-center gap-1.5 text-gray-500 text-[10px] uppercase tracking-wider font-medium mb-2">
              <Zap size={12} /> Avg/Post
            </div>
            <div className="text-2xl font-bold text-white">{formatNumber(s?.avg_views_per_post || 0)}</div>
            <div className="text-xs text-gray-600 mt-1">
              {s?.total_posts || 0} posts tracked
            </div>
          </div>

          {/* Engagement */}
          <div className="bg-[#12102a]/60 rounded-xl p-4 border border-[#2a2a4e]/30 animate-fade-in-up">
            <div className="flex items-center gap-1.5 text-gray-500 text-[10px] uppercase tracking-wider font-medium mb-2">
              <Heart size={12} /> Engagement
            </div>
            <div className="text-2xl font-bold text-white">{(s?.avg_engagement || 0).toFixed(1)}%</div>
            <div className="text-xs text-gray-600 mt-1">
              {formatNumber(s?.total_likes || 0)} likes
            </div>
          </div>

          {/* 7d Growth */}
          <div className="bg-[#12102a]/60 rounded-xl p-4 border border-[#2a2a4e]/30 animate-fade-in-up">
            <div className="flex items-center gap-1.5 text-gray-500 text-[10px] uppercase tracking-wider font-medium mb-2">
              <TrendingUp size={12} /> 7d Growth
            </div>
            <div className={`text-2xl font-bold ${(s?.total_growth_7d || 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {formatGrowth(s?.total_growth_7d || 0)}
            </div>
            <div className="text-xs text-gray-600 mt-1">followers</div>
          </div>
        </div>

        {/* Highlights Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5 stagger-children">
          {s?.top_performer && (
            <div className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 rounded-xl p-4 border border-yellow-500/20 animate-fade-in-up group hover:border-yellow-500/40 transition-all duration-300">
              <div className="flex items-center gap-2 mb-2">
                <Award size={14} className="text-yellow-400" />
                <span className="text-[10px] text-yellow-400 font-bold uppercase tracking-wider">TOP PERFORMER</span>
              </div>
              <div className="font-bold text-white group-hover:text-yellow-200 transition-colors">@{s.top_performer.username}</div>
              <div className="text-sm text-gray-400 mt-0.5">
                {formatNumber(s.top_performer.views)} views • +{formatNumber(s.top_performer.views_24h)} today
              </div>
            </div>
          )}

          {s?.fastest_growing && s.fastest_growing.views_24h > 0 && (
            <div className="bg-gradient-to-br from-green-500/10 to-green-600/5 rounded-xl p-4 border border-green-500/20 animate-fade-in-up group hover:border-green-500/40 transition-all duration-300">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp size={14} className="text-green-400" />
                <span className="text-[10px] text-green-400 font-bold uppercase tracking-wider">FASTEST GROWING</span>
              </div>
              <div className="font-bold text-white group-hover:text-green-200 transition-colors">@{s.fastest_growing.username}</div>
              <div className="text-sm text-gray-400 mt-0.5">
                +{formatNumber(s.fastest_growing.views_24h)} views today
              </div>
            </div>
          )}

          {s?.most_viral && (
            <div className="bg-gradient-to-br from-orange-500/10 to-red-500/5 rounded-xl p-4 border border-orange-500/20 animate-fade-in-up group hover:border-orange-500/40 transition-all duration-300">
              <div className="flex items-center gap-2 mb-2">
                <Flame size={14} className="text-orange-400" />
                <span className="text-[10px] text-orange-400 font-bold uppercase tracking-wider">MOST VIRAL POST</span>
              </div>
              <div className="font-bold text-white group-hover:text-orange-200 transition-colors">@{s.most_viral.username}</div>
              <div className="text-sm text-gray-400 mt-0.5">
                {formatNumber(s.most_viral.top_post_views)} views • {s.most_viral.viral_score}x avg
              </div>
            </div>
          )}
        </div>

        {/* Views Charts */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-[#12102a]/60 rounded-xl p-5 border border-[#2a2a4e]/30">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp size={14} className="text-purple-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Total Views</span>
            </div>
            <CumulativeChart data={s?.daily_timeline || []} />
          </div>

          <div className="bg-[#12102a]/60 rounded-xl p-5 border border-[#2a2a4e]/30">
            <div className="flex items-center gap-2 mb-3">
              <Eye size={14} className="text-green-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Views Per Day</span>
            </div>
            <DailyBarChart data={s?.daily_timeline || []} height={100} />
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════
          ACCOUNTS SECTION
          ═══════════════════════════════════════════ */}
      <div className="animate-fade-in-up" style={{ animationDelay: '240ms' }}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Target size={14} className="text-blue-400" />
            <h2 className="text-xs font-bold uppercase tracking-[0.15em] text-gray-500">Accounts</h2>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 font-medium border border-blue-500/15">
              {sortedAccounts.length}
            </span>
          </div>
          <div className="flex gap-1.5">
            {(['views', 'followers', 'growth', 'engagement'] as const).map(sortOption => (
              <button
                key={sortOption}
                onClick={() => setSortBy(sortOption)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                  sortBy === sortOption
                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                    : 'bg-[#12102a]/40 text-gray-600 border border-[#2a2a4e]/20 hover:text-gray-400 hover:border-[#2a2a4e]/50'
                }`}
              >
                {sortOption === 'views' && '👁 Views'}
                {sortOption === 'followers' && '👥 Followers'}
                {sortOption === 'growth' && '📈 Growth'}
                {sortOption === 'engagement' && '❤️ Engagement'}
              </button>
            ))}
          </div>
        </div>

        {/* Account Rows */}
        <div className="space-y-2 stagger-children">
          {sortedAccounts.map((account, idx) => {
            const isExpanded = expandedAccount === account.username;
            const viewHistory = account.history?.map(h => h.total_views).slice(-7) || [];
            const followerHistory = account.history?.map(h => h.followers).slice(-7) || [];

            return (
              <div
                key={account.username}
                className={`glass-card overflow-hidden animate-fade-in-up transition-all duration-300 ${
                  isExpanded ? '!border-purple-500/30' : ''
                }`}
              >
                {/* Main Row */}
                <div
                  className="flex items-center gap-2 px-4 py-3 cursor-pointer hover:bg-white/[0.02] transition-colors"
                  onClick={() => setExpandedAccount(isExpanded ? null : account.username)}
                >
                  {/* Rank */}
                  <span className="w-7 h-7 rounded-lg bg-[#12102a]/80 flex items-center justify-center text-gray-500 text-xs font-bold border border-[#2a2a4e]/30">
                    {idx + 1}
                  </span>

                  {/* Expand */}
                  {isExpanded
                    ? <ChevronDown size={14} className="text-purple-400" />
                    : <ChevronRight size={14} className="text-gray-600" />
                  }

                  {/* Username */}
                  <span className="font-semibold text-white min-w-[110px]">@{account.username}</span>

                  {/* Stats */}
                  <div className="flex items-center gap-3 flex-1 text-sm">
                    <div className="flex items-center gap-1 min-w-[90px]">
                      <Users size={11} className="text-gray-600" />
                      <span className="text-gray-300">{formatNumber(account.followers)}</span>
                      {account.growth_24h !== 0 && (
                        <span className={`text-xs font-medium ${account.growth_24h > 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {formatGrowth(account.growth_24h)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 min-w-[110px]">
                      <Eye size={11} className="text-gray-600" />
                      <span className="text-purple-400 font-medium">{formatNumber(account.total_views)}</span>
                      {account.views_24h > 0 && (
                        <span className="text-xs text-green-400 font-medium">+{formatNumber(account.views_24h)}</span>
                      )}
                    </div>

                    <div className="hidden md:flex items-center gap-1 min-w-[80px]" title="Avg views/post">
                      <span className="text-gray-600 text-xs">avg</span>
                      <span className="text-gray-300">{formatNumber(account.avg_views_all_time)}</span>
                    </div>

                    <div className="hidden md:flex items-center gap-1 min-w-[50px]">
                      <Heart size={11} className="text-gray-600" />
                      <span className="text-gray-300">{account.engagement_rate.toFixed(1)}%</span>
                    </div>

                    <div className="hidden lg:flex items-center gap-2">
                      <Sparkline
                        data={account.sparkline || viewHistory}
                        color={account.velocity_trend === 'up' ? '#22c55e' : account.velocity_trend === 'down' ? '#ef4444' : '#6b7280'}
                      />
                      {account.views_velocity > 0 && (
                        <div className="flex items-center gap-0.5 text-xs" title="Views per hour">
                          {account.velocity_trend === 'up' && <TrendingUp size={10} className="text-green-400" />}
                          {account.velocity_trend === 'down' && <TrendingUp size={10} className="text-red-400 rotate-180" />}
                          <span className={account.velocity_trend === 'up' ? 'text-green-400' : account.velocity_trend === 'down' ? 'text-red-400' : 'text-gray-400'}>
                            {formatNumber(account.views_velocity)}/h
                          </span>
                        </div>
                      )}
                    </div>

                    {account.top_post_views > 0 && (
                      <div className="hidden lg:flex items-center gap-1 text-xs">
                        {account.viral_score >= 3 && <Flame size={12} className="text-orange-400" />}
                        <span className="text-gray-600">Top:</span>
                        <span className="text-orange-400 font-medium">{formatNumber(account.top_post_views)}</span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <button
                    onClick={(e) => { e.stopPropagation(); setShowPostsModal(account.username); }}
                    className="px-3 py-1.5 text-xs bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/20 rounded-lg transition-all duration-200 font-medium"
                  >
                    Posts
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleRemoveAccount(account.username); }}
                    className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-700 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
                  >
                    <X size={14} />
                  </button>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="border-t border-[#2a2a4e]/30 p-5 bg-[#0a0818]/50 animate-fade-in">
                    <div className="grid md:grid-cols-5 gap-5">
                      <div>
                        <h4 className="text-[10px] text-gray-600 mb-3 font-bold uppercase tracking-[0.15em]">Profile</h4>
                        <div className="space-y-2 text-sm">
                          <Row label="Followers" value={formatNumber(account.followers)} />
                          <Row label="Following" value={formatNumber(account.following)} />
                          <Row label="Posts" value={account.posts.toString()} />
                          <Row label="24h Growth" value={formatGrowth(account.growth_24h)} color={account.growth_24h >= 0 ? 'text-green-400' : 'text-red-400'} />
                          <Row label="7d Growth" value={formatGrowth(account.growth_7d)} color={account.growth_7d >= 0 ? 'text-green-400' : 'text-red-400'} />
                        </div>
                      </div>

                      <div>
                        <h4 className="text-[10px] text-gray-600 mb-3 font-bold uppercase tracking-[0.15em]">Views</h4>
                        <div className="space-y-2 text-sm">
                          <Row label="Total" value={formatNumber(account.total_views)} color="text-purple-400" />
                          <Row label="+24h" value={`+${formatNumber(account.views_24h)}`} color="text-green-400" />
                          <Row label="Velocity" value={`${formatNumber(account.views_velocity)}/hr`} />
                          <Row label="Top Post" value={formatNumber(account.top_post_views)} color="text-orange-400" />
                          <Row label="Viral Score" value={`${account.viral_score}x`} />
                        </div>
                      </div>

                      <div>
                        <h4 className="text-[10px] text-gray-600 mb-3 font-bold uppercase tracking-[0.15em]">Averages</h4>
                        <div className="space-y-2 text-sm">
                          <Row label="Views/Post" value={formatNumber(account.avg_views_all_time)} />
                          <Row label="Views (7d)" value={formatNumber(account.avg_views_7d)} />
                          <Row label="Likes/Post" value={formatNumber(account.avg_likes)} />
                          <Row label="Comments" value={formatNumber(account.avg_comments)} />
                        </div>
                      </div>

                      <div>
                        <h4 className="text-[10px] text-gray-600 mb-3 font-bold uppercase tracking-[0.15em]">Engagement</h4>
                        <div className="space-y-2 text-sm">
                          <Row label="Rate" value={`${account.engagement_rate.toFixed(2)}%`} />
                          <Row label="Total Likes" value={formatNumber(account.total_likes)} />
                          <Row label="Total Comments" value={formatNumber(account.total_comments)} />
                        </div>
                      </div>

                      <div>
                        <h4 className="text-[10px] text-gray-600 mb-3 font-bold uppercase tracking-[0.15em]">Trend (7d)</h4>
                        <div className="space-y-3">
                          <div className="bg-[#12102a]/60 rounded-xl p-3 border border-[#2a2a4e]/20">
                            <div className="text-[10px] text-gray-600 mb-1 font-medium">Views</div>
                            <Sparkline data={viewHistory} color="#8b5cf6" width={100} height={24} />
                          </div>
                          <div className="bg-[#12102a]/60 rounded-xl p-3 border border-[#2a2a4e]/20">
                            <div className="text-[10px] text-gray-600 mb-1 font-medium">Followers</div>
                            <Sparkline data={followerHistory} color="#22c55e" width={100} height={24} />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Recent Posts */}
                    {account.recent_posts && account.recent_posts.length > 0 && (
                      <div className="mt-5">
                        <h4 className="text-[10px] text-gray-600 mb-3 font-bold uppercase tracking-[0.15em]">Top Posts</h4>
                        <div className="flex gap-3 overflow-x-auto pb-2">
                          {account.recent_posts.slice(0, 8).map((post, i) => (
                            <div key={post.id} className="flex-shrink-0 w-24 relative group">
                              <div className="aspect-square bg-[#12102a] rounded-xl overflow-hidden border border-[#2a2a4e]/30 group-hover:border-purple-500/30 transition-all duration-300">
                                {post.thumbnail ? (
                                  <img
                                    src={`/api/ig-tracker/thumbnail/${encodeURIComponent(post.thumbnail.split('/').pop() || '')}`}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    alt=""
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-2xl opacity-50">🎬</div>
                                )}
                              </div>
                              {i < 3 && (
                                <div className={`absolute top-1.5 left-1.5 w-5 h-5 rounded-lg flex items-center justify-center text-[10px] font-bold shadow-lg ${
                                  i === 0 ? 'bg-gradient-to-br from-yellow-400 to-yellow-600 text-black' :
                                  i === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-black' :
                                  'bg-gradient-to-br from-amber-600 to-amber-800 text-white'
                                }`}>{i + 1}</div>
                              )}
                              <div className="text-xs text-center mt-1.5">
                                <div className="text-white font-medium">{formatNumber(post.views)}</div>
                                <div className="text-gray-600">{formatNumber(post.likes)} ❤️</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ═══════════════════════════════════════════
          SETTINGS MODAL
          ═══════════════════════════════════════════ */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in" onClick={() => setShowSettings(false)}>
          <div className="glass-card-static max-w-md w-full p-6 shadow-2xl shadow-purple-500/10" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-500/15 flex items-center justify-center">
                  <Settings size={16} className="text-purple-400" />
                </div>
                <h2 className="text-lg font-bold text-white">Settings</h2>
              </div>
              <button onClick={() => setShowSettings(false)} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/5 transition-colors">
                <X size={18} className="text-gray-500" />
              </button>
            </div>

            <div className="mb-5">
              <label className="text-xs text-gray-500 font-medium block mb-2 uppercase tracking-wider">Add Account</label>
              <div className="flex gap-2">
                <input
                  type="text" value={newAccount} onChange={(e) => setNewAccount(e.target.value)}
                  placeholder="@username"
                  className="flex-1 bg-[#12102a]/70 border border-[#2a2a4e]/50 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/40 focus:ring-1 focus:ring-purple-500/20 transition-all"
                  onKeyDown={(e) => e.key === 'Enter' && handleAddAccount()}
                />
                <button onClick={handleAddAccount} disabled={actionLoading === 'add'}
                  className="px-5 py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 rounded-xl text-sm font-medium text-white disabled:opacity-50 transition-all shadow-lg shadow-green-500/20">
                  Add
                </button>
              </div>
            </div>

            <div className="mb-5">
              <label className="text-xs text-gray-500 font-medium block mb-2 uppercase tracking-wider">Instagram Cookies</label>
              <div className="flex gap-2">
                <input
                  type="password" value={cookiesInput} onChange={(e) => setCookiesInput(e.target.value)}
                  placeholder="Paste JSON..."
                  className="flex-1 bg-[#12102a]/70 border border-[#2a2a4e]/50 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/40 focus:ring-1 focus:ring-purple-500/20 transition-all"
                />
                <button onClick={handleSetCookies} disabled={actionLoading === 'cookies'}
                  className="px-5 py-2.5 bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-400 hover:to-blue-500 rounded-xl text-sm font-medium text-white disabled:opacity-50 transition-all shadow-lg shadow-purple-500/20">
                  Save
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs text-gray-500 font-medium block mb-3 uppercase tracking-wider">Tracked ({data?.accounts?.length || 0})</label>
              <div className="max-h-48 overflow-y-auto space-y-1.5">
                {data?.accounts?.map(acc => (
                  <div key={acc.username} className="flex items-center justify-between p-3 bg-[#12102a]/60 rounded-xl text-sm border border-[#2a2a4e]/20">
                    <span className="text-gray-300 font-medium">@{acc.username}</span>
                    <button onClick={() => handleRemoveAccount(acc.username)} className="text-red-400/70 hover:text-red-400 text-xs font-medium transition-colors">
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════
          POSTS MODAL
          ═══════════════════════════════════════════ */}
      {showPostsModal && postsModalAccount && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in" onClick={() => setShowPostsModal(null)}>
          <div className="glass-card-static max-w-4xl w-full max-h-[85vh] overflow-hidden shadow-2xl shadow-purple-500/10" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center p-5 border-b border-[#2a2a4e]/30">
              <div>
                <h2 className="text-lg font-bold text-white">@{postsModalAccount.username}</h2>
                <div className="text-sm text-gray-500">
                  {formatNumber(postsModalAccount.total_views)} views • {formatNumber(postsModalAccount.avg_views_all_time)} avg/post
                </div>
              </div>
              <button onClick={() => setShowPostsModal(null)} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/5 transition-colors">
                <X size={18} className="text-gray-500" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto max-h-[calc(85vh-80px)]">
              <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                {postsModalAccount.recent_posts?.map((post, i) => (
                  <a key={post.id} href={post.url || `https://instagram.com/p/${post.id}`} target="_blank" rel="noopener noreferrer" className="relative group">
                    <div className="aspect-square bg-[#12102a] rounded-xl overflow-hidden border border-[#2a2a4e]/30 group-hover:border-purple-500/40 transition-all duration-300">
                      {post.thumbnail ? (
                        <img
                          src={`/api/ig-tracker/thumbnail/${encodeURIComponent(post.thumbnail.split('/').pop() || '')}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          alt=""
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-4xl opacity-50">🎬</div>
                      )}
                    </div>
                    {i < 3 && (
                      <div className={`absolute top-2 left-2 w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold shadow-lg ${
                        i === 0 ? 'bg-gradient-to-br from-yellow-400 to-yellow-600 text-black' :
                        i === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-black' :
                        'bg-gradient-to-br from-amber-600 to-amber-800 text-white'
                      }`}>{i + 1}</div>
                    )}
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-2.5 rounded-b-xl">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-white">👁 {formatNumber(post.views)}</span>
                        <span className="text-pink-300">❤️ {formatNumber(post.likes)}</span>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

// Helper row component
function Row({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-gray-600 text-xs">{label}</span>
      <span className={`font-medium text-xs ${color || 'text-gray-300'}`}>{value}</span>
    </div>
  );
}
