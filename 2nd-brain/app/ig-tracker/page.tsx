'use client';

import { useEffect, useState, useMemo } from 'react';
import { RefreshCw, Users, Eye, TrendingUp, ChevronDown, ChevronRight, Settings, X, Heart, MessageCircle, Zap, Award, Flame, Activity, Radio } from 'lucide-react';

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
  
  // Chart dimensions
  const width = 100;
  const height = 60;
  const leftPadding = 0; // Y-axis is outside SVG
  
  const points = data.map((d, i) => {
    const x = leftPadding + (i / Math.max(data.length - 1, 1)) * (width - leftPadding);
    const y = height - ((d.views - min) / range) * (height - 10) - 5;
    return { x, y, data: d, idx: i };
  });
  const pathStr = `M ${points.map(p => `${p.x},${p.y}`).join(' L ')}`;
  
  // Y-axis tick values (min, mid, max)
  const midVal = min + range / 2;
  
  return (
    <div className="relative">
      {/* Y-axis labels */}
      <div className="absolute left-0 top-0 h-[60px] flex flex-col justify-between text-[10px] text-gray-500 pr-1" style={{ width: '40px' }}>
        <span>{formatNumber(max)}</span>
        <span>{formatNumber(midVal)}</span>
        <span>{formatNumber(min)}</span>
      </div>
      
      {/* Chart area */}
      <div className="ml-[45px]">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-[60px]" preserveAspectRatio="none">
          {/* Grid lines */}
          <line x1="0" y1={height / 2} x2={width} y2={height / 2} stroke="#374151" strokeWidth="0.5" strokeDasharray="2" />
          
          {/* Path */}
          <path d={pathStr} fill="none" stroke="#3b82f6" strokeWidth="2" />
          
          {/* Interactive dots */}
          {points.map((p, i) => (
            <circle 
              key={p.data.date} 
              cx={p.x} 
              cy={p.y} 
              r={hoveredIdx === i ? 4 : 2} 
              fill="#3b82f6"
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
            />
          ))}
        </svg>
        
        {/* Tooltip */}
        {hoveredIdx !== null && points[hoveredIdx] && (
          <div 
            className="absolute bg-gray-800 border border-gray-600 rounded px-2 py-1 text-xs z-20 pointer-events-none"
            style={{ 
              left: `calc(45px + ${(hoveredIdx / Math.max(data.length - 1, 1)) * 100}% - 40px)`,
              top: '-35px'
            }}
          >
            <div className="font-bold text-blue-400">{formatNumber(points[hoveredIdx].data.views)}</div>
            <div className="text-gray-400">{points[hoveredIdx].data.date}</div>
          </div>
        )}
        
        {/* X-axis labels */}
        <div className="flex justify-between text-[10px] text-gray-500 mt-1">
          <span>{data[0]?.date?.slice(5)}</span>
          <span>{data[data.length - 1]?.date?.slice(5)}</span>
        </div>
      </div>
    </div>
  );
};

// Daily Bar Chart Component with Y-axis and improved tooltips
const DailyBarChart = ({ data, height = 100 }: { data: DailyEntry[]; height?: number }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  
  if (!data || data.length < 1) {
    return (
      <div className="h-[100px] flex flex-col items-center justify-center text-gray-500 text-sm">
        <div>📊 Building history...</div>
        <div className="text-xs mt-1">Day-by-day data will appear as tracking continues</div>
      </div>
    );
  }
  
  const viewsGained = data.map(d => d.viewsGained);
  const max = Math.max(...viewsGained, 1);
  const totalGained = viewsGained.reduce((a, b) => a + b, 0);
  
  // Y-axis values
  const midVal = max / 2;
  
  return (
    <div className="relative" style={{ height }}>
      {/* Y-axis labels */}
      <div className="absolute left-0 top-0 h-[70px] flex flex-col justify-between text-[10px] text-gray-500" style={{ width: '40px' }}>
        <span>+{formatNumber(max)}</span>
        <span>+{formatNumber(midVal)}</span>
        <span>0</span>
      </div>
      
      {/* Chart area */}
      <div className="ml-[45px] h-[70px] flex items-end gap-1 relative">
        {/* Grid lines */}
        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
          <div className="border-b border-gray-700 border-dashed" />
          <div className="border-b border-gray-700 border-dashed" />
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
              {/* Tooltip - always visible when hovered */}
              {isHovered && (
                <div className="absolute bottom-full mb-2 bg-gray-800 border border-gray-600 rounded px-2 py-1 text-xs whitespace-nowrap z-20 shadow-lg">
                  <div className="font-bold text-green-400">+{formatNumber(d.viewsGained)}</div>
                  <div className="text-gray-400">{d.date}</div>
                  <div className="text-gray-500">Total: {formatNumber(d.views)}</div>
                </div>
              )}
              
              {/* Bar */}
              <div 
                className={`w-full rounded-t cursor-pointer transition-all ${isToday ? 'bg-blue-500' : 'bg-green-500'} ${isHovered ? 'opacity-100 scale-105' : 'opacity-80 hover:opacity-100'}`}
                style={{ height: `${Math.max(barHeight, 5)}%`, minHeight: '4px' }}
              />
              {/* Day label under bar */}
              <div className={`text-[10px] mt-1 ${isHovered ? 'text-white' : 'text-gray-600'}`}>
                {new Date(d.date).toLocaleDateString('en-US', { day: 'numeric' })}
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Stats overlay */}
      <div className="absolute top-0 right-0 text-right">
        <div className="text-xl font-bold text-green-400">+{formatNumber(totalGained)}</div>
        <div className="text-xs text-gray-500">{data.length} day{data.length !== 1 ? 's' : ''}</div>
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
    const activityInterval = setInterval(fetchActivity, 10000); // More frequent for activity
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
    } catch {}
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
    } catch {}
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
    } catch {}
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

  // Sorted accounts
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

  // Posts modal account
  const postsModalAccount = useMemo(() => {
    if (!showPostsModal || !data?.accounts) return null;
    return data.accounts.find(a => a.username === showPostsModal);
  }, [showPostsModal, data?.accounts]);

  if (loading) {
    return <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-blue-500" />
    </div>;
  }

  const s = data?.summary;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#0a0a0a]/95 backdrop-blur border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold">📊 IG Tracker</h1>
            {data?.last_updated && (
              <span className="text-xs text-gray-500">Updated {timeAgo(data.last_updated)}</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowSettings(true)} className="p-2 hover:bg-gray-800 rounded">
              <Settings size={18} />
            </button>
            <button onClick={handleRefresh} disabled={refreshing}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 rounded text-sm disabled:opacity-50">
              <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-4 space-y-4">
        {/* Message */}
        {message && (
          <div className={`p-3 rounded flex justify-between text-sm ${message.type === 'success' ? 'bg-green-900/50 text-green-300' : 'bg-red-900/50 text-red-300'}`}>
            {message.text}
            <button onClick={() => setMessage(null)}>×</button>
          </div>
        )}

        {/* ==================== SCANNER ACTIVITY PANEL ==================== */}
        <div className="bg-gray-900 rounded-lg border border-gray-800 overflow-hidden">
          <button 
            onClick={() => setShowActivity(!showActivity)}
            className="w-full flex items-center justify-between p-3 hover:bg-gray-800/50"
          >
            <div className="flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full ${activity?.scanner?.isRunning ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
              <Activity size={16} className="text-gray-400" />
              <span className="font-medium">Scanner</span>
              {activity && (
                <span className="text-sm text-gray-500">
                  • {activity.progress.deepScannedToday}/{activity.progress.totalAccounts} accounts scanned
                </span>
              )}
            </div>
            {showActivity ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
          
          {showActivity && activity && (
            <div className="border-t border-gray-800 p-4">
              {/* Progress Bar - Full Width */}
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-400">Today's Progress</span>
                  <span className="text-green-400">{activity.progress.deepScannedToday} of {activity.progress.totalAccounts} accounts</span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-3">
                  <div 
                    className="bg-green-500 h-3 rounded-full transition-all"
                    style={{ width: `${(activity.progress.deepScannedToday / activity.progress.totalAccounts) * 100}%` }}
                  />
                </div>
                {activity.progress.pendingDeepScan > 0 && (
                  <p className="text-xs text-yellow-400 mt-1">{activity.progress.pendingDeepScan} accounts waiting to be scanned</p>
                )}
              </div>

              {/* Accounts List - Sorted by scan status */}
              <h4 className="text-xs text-gray-500 font-medium mb-2">ACCOUNTS ({activity.accounts.length})</h4>
              <div className="max-h-[300px] overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="text-xs text-gray-500 border-b border-gray-800">
                    <tr>
                      <th className="text-left py-1 font-medium">Account</th>
                      <th className="text-right py-1 font-medium">Views</th>
                      <th className="text-right py-1 font-medium">Last Scan</th>
                      <th className="text-center py-1 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...activity.accounts]
                      .sort((a, b) => {
                        // Sort: not scanned today first, then by last check time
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
                          <tr key={acc.username} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                            <td className="py-2">
                              <span className="text-gray-300">@{acc.username}</span>
                            </td>
                            <td className="py-2 text-right text-gray-400">{formatNumber(acc.totalViews)}</td>
                            <td className="py-2 text-right text-gray-500 text-xs">{lastCheckTime}</td>
                            <td className="py-2 text-center">
                              {scannedToday ? (
                                <span className="text-green-400 text-xs">✓ Done</span>
                              ) : (
                                <span className="text-yellow-400 text-xs">Pending</span>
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

        {/* ==================== TOP SUMMARY SECTION ==================== */}
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl border border-gray-700 p-4">
          {/* Main Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-4">
            <div className="bg-black/30 rounded-lg p-3">
              <div className="flex items-center gap-1.5 text-gray-400 text-xs mb-1">
                <Users size={12} /> Accounts
              </div>
              <div className="text-2xl font-bold">{s?.total_accounts || 0}</div>
            </div>
            
            <div className="bg-black/30 rounded-lg p-3">
              <div className="flex items-center gap-1.5 text-gray-400 text-xs mb-1">
                <Users size={12} /> Total Followers
              </div>
              <div className="text-2xl font-bold">{formatNumber(s?.total_followers || 0)}</div>
              <div className={`text-xs mt-0.5 ${(s?.total_growth_24h || 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {formatGrowth(s?.total_growth_24h || 0)} today
              </div>
            </div>
            
            <div className="bg-black/30 rounded-lg p-3">
              <div className="flex items-center gap-1.5 text-gray-400 text-xs mb-1">
                <Eye size={12} /> Total Views
              </div>
              <div className="text-2xl font-bold text-blue-400">{formatNumber(s?.total_views || 0)}</div>
              <div className="text-xs text-green-400 mt-0.5">
                +{formatNumber(s?.total_views_24h || 0)} today
              </div>
            </div>
            
            <div className="bg-black/30 rounded-lg p-3">
              <div className="flex items-center gap-1.5 text-gray-400 text-xs mb-1">
                <Zap size={12} /> Avg Views/Post
              </div>
              <div className="text-2xl font-bold">{formatNumber(s?.avg_views_per_post || 0)}</div>
              <div className="text-xs text-gray-500 mt-0.5">
                {s?.total_posts || 0} posts tracked
              </div>
            </div>
            
            <div className="bg-black/30 rounded-lg p-3">
              <div className="flex items-center gap-1.5 text-gray-400 text-xs mb-1">
                <Heart size={12} /> Engagement
              </div>
              <div className="text-2xl font-bold">{(s?.avg_engagement || 0).toFixed(1)}%</div>
              <div className="text-xs text-gray-500 mt-0.5">
                {formatNumber(s?.total_likes || 0)} likes
              </div>
            </div>
            
            <div className="bg-black/30 rounded-lg p-3">
              <div className="flex items-center gap-1.5 text-gray-400 text-xs mb-1">
                <TrendingUp size={12} /> 7d Growth
              </div>
              <div className={`text-2xl font-bold ${(s?.total_growth_7d || 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {formatGrowth(s?.total_growth_7d || 0)}
              </div>
              <div className="text-xs text-gray-500 mt-0.5">followers</div>
            </div>
          </div>
          
          {/* Highlights Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Top Performer */}
            {s?.top_performer && (
              <div className="bg-gradient-to-r from-yellow-900/30 to-yellow-800/20 rounded-lg p-3 border border-yellow-700/30">
                <div className="flex items-center gap-2 mb-1">
                  <Award size={14} className="text-yellow-400" />
                  <span className="text-xs text-yellow-400 font-medium">TOP PERFORMER</span>
                </div>
                <div className="font-bold">@{s.top_performer.username}</div>
                <div className="text-sm text-gray-400">
                  {formatNumber(s.top_performer.views)} views • +{formatNumber(s.top_performer.views_24h)} today
                </div>
              </div>
            )}
            
            {/* Fastest Growing (by views) */}
            {s?.fastest_growing && s.fastest_growing.views_24h > 0 && (
              <div className="bg-gradient-to-r from-green-900/30 to-green-800/20 rounded-lg p-3 border border-green-700/30">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingUp size={14} className="text-green-400" />
                  <span className="text-xs text-green-400 font-medium">FASTEST GROWING</span>
                </div>
                <div className="font-bold">@{s.fastest_growing.username}</div>
                <div className="text-sm text-gray-400">
                  +{formatNumber(s.fastest_growing.views_24h)} views today
                </div>
              </div>
            )}
            
            {/* Most Viral */}
            {s?.most_viral && (
              <div className="bg-gradient-to-r from-orange-900/30 to-red-800/20 rounded-lg p-3 border border-orange-700/30">
                <div className="flex items-center gap-2 mb-1">
                  <Flame size={14} className="text-orange-400" />
                  <span className="text-xs text-orange-400 font-medium">MOST VIRAL POST</span>
                </div>
                <div className="font-bold">@{s.most_viral.username}</div>
                <div className="text-sm text-gray-400">
                  {formatNumber(s.most_viral.top_post_views)} views • {s.most_viral.viral_score}x avg
                </div>
              </div>
            )}
          </div>
          
          {/* Views Charts */}
          <div className="mt-4 grid md:grid-cols-2 gap-4">
            {/* Cumulative Views */}
            <div className="bg-black/30 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp size={14} className="text-blue-400" />
                <span className="text-sm font-medium">TOTAL VIEWS</span>
              </div>
              <CumulativeChart data={s?.daily_timeline || []} />
            </div>
            
            {/* Daily Gains */}
            <div className="bg-black/30 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Eye size={14} className="text-green-400" />
                <span className="text-sm font-medium">VIEWS PER DAY</span>
              </div>
              <DailyBarChart data={s?.daily_timeline || []} height={100} />
            </div>
          </div>
        </div>

        {/* ==================== ACCOUNTS SECTION ==================== */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-medium text-gray-400">ACCOUNTS</h2>
            <div className="flex gap-1">
              {(['views', 'followers', 'growth', 'engagement'] as const).map(s => (
                <button key={s} onClick={() => setSortBy(s)}
                  className={`px-2.5 py-1 rounded text-xs ${sortBy === s ? 'bg-gray-700 text-white' : 'bg-gray-800/50 text-gray-500'}`}>
                  {s === 'views' && '👁 Views'}
                  {s === 'followers' && '👥 Followers'}
                  {s === 'growth' && '📈 Growth'}
                  {s === 'engagement' && '❤️ Engagement'}
                </button>
              ))}
            </div>
          </div>

          {/* Account Rows */}
          <div className="space-y-1">
            {sortedAccounts.map((account, idx) => {
              const isExpanded = expandedAccount === account.username;
              const viewHistory = account.history?.map(h => h.total_views).slice(-7) || [];
              const followerHistory = account.history?.map(h => h.followers).slice(-7) || [];
              
              return (
                <div key={account.username} className="bg-gray-900 rounded-lg border border-gray-800 overflow-hidden">
                  {/* Main Row */}
                  <div 
                    className="flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-gray-800/50"
                    onClick={() => setExpandedAccount(isExpanded ? null : account.username)}
                  >
                    {/* Rank */}
                    <span className="w-6 text-center text-gray-600 text-sm font-medium">{idx + 1}</span>
                    
                    {/* Expand */}
                    {isExpanded ? <ChevronDown size={14} className="text-gray-500" /> : <ChevronRight size={14} className="text-gray-500" />}
                    
                    {/* Username */}
                    <span className="font-medium min-w-[110px]">@{account.username}</span>
                    
                    {/* Stats */}
                    <div className="flex items-center gap-3 flex-1 text-sm">
                      {/* Followers + Growth */}
                      <div className="flex items-center gap-1 min-w-[90px]">
                        <Users size={11} className="text-gray-500" />
                        <span>{formatNumber(account.followers)}</span>
                        {account.growth_24h !== 0 && (
                          <span className={`text-xs ${account.growth_24h > 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {formatGrowth(account.growth_24h)}
                          </span>
                        )}
                      </div>
                      
                      {/* Views + 24h */}
                      <div className="flex items-center gap-1 min-w-[110px]">
                        <Eye size={11} className="text-gray-500" />
                        <span className="text-blue-400">{formatNumber(account.total_views)}</span>
                        {account.views_24h > 0 && (
                          <span className="text-xs text-green-400">+{formatNumber(account.views_24h)}</span>
                        )}
                      </div>
                      
                      {/* Avg Views */}
                      <div className="hidden md:flex items-center gap-1 min-w-[80px]" title="Avg views/post">
                        <span className="text-gray-500 text-xs">avg</span>
                        <span>{formatNumber(account.avg_views_all_time)}</span>
                      </div>
                      
                      {/* Engagement */}
                      <div className="hidden md:flex items-center gap-1 min-w-[50px]">
                        <Heart size={11} className="text-gray-500" />
                        <span>{account.engagement_rate.toFixed(1)}%</span>
                      </div>
                      
                      {/* Sparkline + Velocity */}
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
                      
                      {/* Top Post */}
                      {account.top_post_views > 0 && (
                        <div className="hidden lg:flex items-center gap-1 text-xs">
                          {account.viral_score >= 3 && <Flame size={12} className="text-orange-400" />}
                          <span className="text-gray-500">Top:</span>
                          <span className="text-orange-400">{formatNumber(account.top_post_views)}</span>
                        </div>
                      )}
                    </div>
                    
                    {/* Actions */}
                    <button 
                      onClick={(e) => { e.stopPropagation(); setShowPostsModal(account.username); }}
                      className="px-2 py-1 text-xs bg-gray-800 hover:bg-gray-700 rounded"
                    >
                      Posts
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleRemoveAccount(account.username); }}
                      className="px-1.5 py-1 text-xs text-gray-600 hover:text-red-400"
                    >
                      ×
                    </button>
                  </div>
                  
                  {/* Expanded Details */}
                  {isExpanded && (
                    <div className="border-t border-gray-800 p-4 bg-gray-800/30">
                      <div className="grid md:grid-cols-5 gap-4">
                        {/* Profile */}
                        <div>
                          <h4 className="text-xs text-gray-500 mb-2 font-medium">PROFILE</h4>
                          <div className="space-y-1.5 text-sm">
                            <Row label="Followers" value={formatNumber(account.followers)} />
                            <Row label="Following" value={formatNumber(account.following)} />
                            <Row label="Posts" value={account.posts.toString()} />
                            <Row label="24h Growth" value={formatGrowth(account.growth_24h)} color={account.growth_24h >= 0 ? 'text-green-400' : 'text-red-400'} />
                            <Row label="7d Growth" value={formatGrowth(account.growth_7d)} color={account.growth_7d >= 0 ? 'text-green-400' : 'text-red-400'} />
                          </div>
                        </div>
                        
                        {/* Views */}
                        <div>
                          <h4 className="text-xs text-gray-500 mb-2 font-medium">VIEWS</h4>
                          <div className="space-y-1.5 text-sm">
                            <Row label="Total" value={formatNumber(account.total_views)} color="text-blue-400" />
                            <Row label="+24h" value={`+${formatNumber(account.views_24h)}`} color="text-green-400" />
                            <Row label="Velocity" value={`${formatNumber(account.views_velocity)}/hr`} />
                            <Row label="Top Post" value={formatNumber(account.top_post_views)} color="text-orange-400" />
                            <Row label="Viral Score" value={`${account.viral_score}x`} />
                          </div>
                        </div>
                        
                        {/* Averages */}
                        <div>
                          <h4 className="text-xs text-gray-500 mb-2 font-medium">AVERAGES</h4>
                          <div className="space-y-1.5 text-sm">
                            <Row label="Views/Post" value={formatNumber(account.avg_views_all_time)} />
                            <Row label="Views (7d)" value={formatNumber(account.avg_views_7d)} />
                            <Row label="Likes/Post" value={formatNumber(account.avg_likes)} />
                            <Row label="Comments" value={formatNumber(account.avg_comments)} />
                          </div>
                        </div>
                        
                        {/* Engagement */}
                        <div>
                          <h4 className="text-xs text-gray-500 mb-2 font-medium">ENGAGEMENT</h4>
                          <div className="space-y-1.5 text-sm">
                            <Row label="Rate" value={`${account.engagement_rate.toFixed(2)}%`} />
                            <Row label="Total Likes" value={formatNumber(account.total_likes)} />
                            <Row label="Total Comments" value={formatNumber(account.total_comments)} />
                          </div>
                        </div>
                        
                        {/* Trends */}
                        <div>
                          <h4 className="text-xs text-gray-500 mb-2 font-medium">TREND (7d)</h4>
                          <div className="space-y-2">
                            <div className="bg-gray-900 rounded p-2">
                              <div className="text-xs text-gray-500 mb-1">Views</div>
                              <Sparkline data={viewHistory} color="#3b82f6" width={100} height={24} />
                            </div>
                            <div className="bg-gray-900 rounded p-2">
                              <div className="text-xs text-gray-500 mb-1">Followers</div>
                              <Sparkline data={followerHistory} color="#22c55e" width={100} height={24} />
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Recent Posts */}
                      {account.recent_posts && account.recent_posts.length > 0 && (
                        <div className="mt-4">
                          <h4 className="text-xs text-gray-500 mb-2 font-medium">TOP POSTS</h4>
                          <div className="flex gap-2 overflow-x-auto pb-2">
                            {account.recent_posts.slice(0, 8).map((post, i) => (
                              <div key={post.id} className="flex-shrink-0 w-24 relative">
                                <div className="aspect-square bg-gray-800 rounded-lg overflow-hidden">
                                  {post.thumbnail ? (
                                    <img 
                                      src={`/api/ig-tracker/thumbnail/${encodeURIComponent(post.thumbnail.split('/').pop() || '')}`}
                                      className="w-full h-full object-cover"
                                      alt=""
                                    />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center text-2xl opacity-50">🎬</div>
                                  )}
                                </div>
                                {i < 3 && (
                                  <div className={`absolute top-1 left-1 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                                    i === 0 ? 'bg-yellow-500 text-black' : i === 1 ? 'bg-gray-300 text-black' : 'bg-amber-700'
                                  }`}>{i + 1}</div>
                                )}
                                <div className="text-xs text-center mt-1">
                                  <div className="text-white">{formatNumber(post.views)}</div>
                                  <div className="text-gray-500">{formatNumber(post.likes)} ❤️</div>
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
      </main>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setShowSettings(false)}>
          <div className="bg-gray-900 rounded-xl max-w-md w-full p-6" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold">Settings</h2>
              <button onClick={() => setShowSettings(false)}><X size={20} /></button>
            </div>
            
            <div className="mb-4">
              <label className="text-sm text-gray-400 block mb-1">Add Account</label>
              <div className="flex gap-2">
                <input type="text" value={newAccount} onChange={(e) => setNewAccount(e.target.value)}
                  placeholder="@username" className="flex-1 bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm"
                  onKeyDown={(e) => e.key === 'Enter' && handleAddAccount()} />
                <button onClick={handleAddAccount} disabled={actionLoading === 'add'}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded text-sm disabled:opacity-50">Add</button>
              </div>
            </div>
            
            <div className="mb-4">
              <label className="text-sm text-gray-400 block mb-1">Instagram Cookies</label>
              <div className="flex gap-2">
                <input type="password" value={cookiesInput} onChange={(e) => setCookiesInput(e.target.value)}
                  placeholder="Paste JSON..." className="flex-1 bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm" />
                <button onClick={handleSetCookies} disabled={actionLoading === 'cookies'}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded text-sm disabled:opacity-50">Save</button>
              </div>
            </div>
            
            <div>
              <label className="text-sm text-gray-400 block mb-2">Tracked ({data?.accounts?.length || 0})</label>
              <div className="max-h-48 overflow-y-auto space-y-1">
                {data?.accounts?.map(acc => (
                  <div key={acc.username} className="flex items-center justify-between p-2 bg-gray-800 rounded text-sm">
                    <span>@{acc.username}</span>
                    <button onClick={() => handleRemoveAccount(acc.username)} className="text-red-400 hover:text-red-300">Remove</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Posts Modal */}
      {showPostsModal && postsModalAccount && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setShowPostsModal(null)}>
          <div className="bg-gray-900 rounded-xl max-w-4xl w-full max-h-[85vh] overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center p-4 border-b border-gray-800">
              <div>
                <h2 className="text-lg font-bold">@{postsModalAccount.username}</h2>
                <div className="text-sm text-gray-400">
                  {formatNumber(postsModalAccount.total_views)} views • {formatNumber(postsModalAccount.avg_views_all_time)} avg/post
                </div>
              </div>
              <button onClick={() => setShowPostsModal(null)}><X size={20} /></button>
            </div>
            
            <div className="p-4 overflow-y-auto max-h-[calc(85vh-80px)]">
              <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
                {postsModalAccount.recent_posts?.map((post, i) => (
                  <a key={post.id} href={post.url || `https://instagram.com/p/${post.id}`} target="_blank" className="relative group">
                    <div className="aspect-square bg-gray-800 rounded-lg overflow-hidden">
                      {post.thumbnail ? (
                        <img src={`/api/ig-tracker/thumbnail/${encodeURIComponent(post.thumbnail.split('/').pop() || '')}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform" alt="" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-4xl opacity-50">🎬</div>
                      )}
                    </div>
                    {i < 3 && (
                      <div className={`absolute top-1 left-1 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        i === 0 ? 'bg-yellow-500 text-black' : i === 1 ? 'bg-gray-300 text-black' : 'bg-amber-700'
                      }`}>{i + 1}</div>
                    )}
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 p-2">
                      <div className="flex justify-between text-xs">
                        <span>👁 {formatNumber(post.views)}</span>
                        <span>❤️ {formatNumber(post.likes)}</span>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Helper row component
function Row({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-gray-500">{label}</span>
      <span className={color || ''}>{value}</span>
    </div>
  );
}
