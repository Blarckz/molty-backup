'use client';

import { useEffect, useState, useMemo } from 'react';
import { RefreshCw, Users, Eye, TrendingUp, ChevronDown, ChevronRight, Settings, X, BarChart2, Clock, Heart } from 'lucide-react';

// ==================== TYPES ====================
interface Post {
  id: string;
  type: string;
  url?: string;
  views: number;
  likes: number;
  comments?: number;
  caption?: string;
  taken_at?: string;
  thumbnail?: string;
}

interface HistoryEntry {
  timestamp: string;
  followers: number;
  engagement_rate?: number;
  total_views?: number;
  views_24h?: number;
}

interface Account {
  username: string;
  followers: number;
  following: number;
  posts: number;
  avg_likes: number;
  avg_comments: number;
  avg_views?: number;
  total_views_recent: number;
  views_24h?: number;
  engagement_rate: number;
  growth_24h: number;
  growth_7d: number;
  is_verified?: boolean;
  error?: string;
  recent_posts?: Post[];
  history?: HistoryEntry[];
  latest?: {
    total_views?: number;
    views_24h?: number;
    last_browser_check?: string;
  };
}

interface Summary {
  total_accounts: number;
  total_followers: number;
  growth_24h: number;
  avg_engagement: number;
  total_views_recent: number;
  views_24h?: number;
}

interface TrackerData {
  status: string;
  last_updated: string | null;
  summary: Summary | null;
  accounts: Account[];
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

// Mini sparkline component
const Sparkline = ({ data, color = '#22c55e' }: { data: number[]; color?: string }) => {
  if (!data || data.length < 2) return <span className="text-gray-600 text-xs">--</span>;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const width = 60;
  const height = 20;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');
  
  return (
    <svg width={width} height={height} className="inline-block">
      <polyline fill="none" stroke={color} strokeWidth="1.5" points={points} />
    </svg>
  );
};

// ==================== MAIN COMPONENT ====================
export default function IGTrackerPage() {
  const [data, setData] = useState<TrackerData | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedAccount, setExpandedAccount] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'followers' | 'views' | 'growth'>('views');
  const [showSettings, setShowSettings] = useState(false);
  const [showPostsModal, setShowPostsModal] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  
  // Settings state
  const [newAccount, setNewAccount] = useState('');
  const [cookiesInput, setCookiesInput] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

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
    setMessage({ type: 'success', text: 'Refreshing...' });
    try {
      await fetch('/api/ig-tracker/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'run' })
      });
      await fetchData();
      setMessage({ type: 'success', text: 'Refreshed!' });
    } catch { setMessage({ type: 'error', text: 'Refresh failed' }); }
    setRefreshing(false);
    setTimeout(() => setMessage(null), 3000);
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
    setActionLoading(`remove-${username}`);
    try {
      await fetch('/api/ig-tracker/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'remove', username })
      });
      fetchData();
    } catch {}
    setActionLoading(null);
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
        case 'views': return (b.total_views_recent || 0) - (a.total_views_recent || 0);
        default: return (b.followers || 0) - (a.followers || 0);
      }
    });
  }, [data?.accounts, sortBy]);

  // Top movers (by growth)
  const topMovers = useMemo(() => {
    if (!data?.accounts) return [];
    return [...data.accounts]
      .filter(a => a.growth_24h > 0)
      .sort((a, b) => b.growth_24h - a.growth_24h)
      .slice(0, 5);
  }, [data?.accounts]);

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

  const summary = data?.summary;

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
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 rounded text-sm disabled:opacity-50"
            >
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

        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
          <StatCard icon={<Users size={14} />} label="Accounts" value={summary?.total_accounts || 0} />
          <StatCard icon={<Users size={14} />} label="Followers" value={formatNumber(summary?.total_followers || 0)} />
          <StatCard 
            icon={<TrendingUp size={14} />} 
            label="Growth 24h" 
            value={formatGrowth(summary?.growth_24h || 0)} 
            color={summary?.growth_24h && summary.growth_24h >= 0 ? 'text-green-400' : 'text-red-400'} 
          />
          <StatCard icon={<Eye size={14} />} label="Total Views" value={formatNumber(summary?.total_views_recent || 0)} />
          <StatCard 
            icon={<Eye size={14} />} 
            label="Views 24h" 
            value={`+${formatNumber(summary?.views_24h || 0)}`} 
            color="text-green-400" 
          />
          <StatCard 
            icon={<BarChart2 size={14} />} 
            label="Avg Engagement" 
            value={`${(summary?.avg_engagement || 0).toFixed(1)}%`} 
          />
        </div>

        {/* Top Movers */}
        {topMovers.length > 0 && (
          <div className="bg-gray-900/50 rounded-lg p-3 border border-gray-800">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-orange-400">🔥</span>
              <span className="text-sm font-medium text-gray-400">TOP MOVERS</span>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-1">
              {topMovers.map(acc => (
                <div key={acc.username} className="flex-shrink-0 bg-gray-800 px-3 py-2 rounded-lg">
                  <div className="font-medium text-sm">@{acc.username}</div>
                  <div className="text-green-400 text-sm font-bold">+{formatNumber(acc.growth_24h)}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sort + Accounts */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-medium text-gray-400">ACCOUNTS</h2>
            <div className="flex gap-1">
              {(['views', 'followers', 'growth'] as const).map(s => (
                <button key={s} onClick={() => setSortBy(s)}
                  className={`px-3 py-1 rounded text-xs ${sortBy === s ? 'bg-gray-700 text-white' : 'bg-gray-800/50 text-gray-500'}`}>
                  {s === 'views' && '👁 Views'}
                  {s === 'followers' && '👥 Followers'}
                  {s === 'growth' && '📈 Growth'}
                </button>
              ))}
            </div>
          </div>

          {/* Account Rows */}
          <div className="space-y-1">
            {sortedAccounts.map((account, idx) => {
              const isExpanded = expandedAccount === account.username;
              const followerHistory = account.history?.map(h => h.followers).slice(-7) || [];
              const viewHistory = account.history?.map(h => h.total_views || 0).slice(-7) || [];
              const topPost = account.recent_posts?.reduce((best, p) => 
                (p.views > (best?.views || 0)) ? p : best, null as Post | null);
              
              return (
                <div key={account.username} className="bg-gray-900 rounded-lg border border-gray-800 overflow-hidden">
                  {/* Main Row */}
                  <div 
                    className="flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-gray-800/50"
                    onClick={() => setExpandedAccount(isExpanded ? null : account.username)}
                  >
                    {/* Rank */}
                    <span className="w-6 text-center text-gray-600 text-sm">{idx + 1}</span>
                    
                    {/* Expand Icon */}
                    {isExpanded ? <ChevronDown size={14} className="text-gray-500" /> : <ChevronRight size={14} className="text-gray-500" />}
                    
                    {/* Username */}
                    <span className="font-medium min-w-[120px]">@{account.username}</span>
                    
                    {/* Stats inline */}
                    <div className="flex items-center gap-4 flex-1 text-sm">
                      {/* Followers */}
                      <div className="flex items-center gap-1 min-w-[80px]">
                        <Users size={12} className="text-gray-500" />
                        <span>{formatNumber(account.followers)}</span>
                        {account.growth_24h !== 0 && (
                          <span className={`text-xs ${account.growth_24h > 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {formatGrowth(account.growth_24h)}
                          </span>
                        )}
                      </div>
                      
                      {/* Views */}
                      <div className="flex items-center gap-1 min-w-[100px]">
                        <Eye size={12} className="text-gray-500" />
                        <span>{formatNumber(account.total_views_recent)}</span>
                        {account.views_24h ? (
                          <span className="text-xs text-green-400">+{formatNumber(account.views_24h)}</span>
                        ) : null}
                      </div>
                      
                      {/* Engagement */}
                      <div className="hidden md:flex items-center gap-1 min-w-[60px]">
                        <Heart size={12} className="text-gray-500" />
                        <span>{(account.engagement_rate || 0).toFixed(1)}%</span>
                      </div>
                      
                      {/* Sparkline */}
                      <div className="hidden md:block">
                        <Sparkline data={viewHistory} color={viewHistory[viewHistory.length-1] > viewHistory[0] ? '#22c55e' : '#ef4444'} />
                      </div>
                      
                      {/* Top Post Preview */}
                      {topPost && (
                        <div className="hidden lg:flex items-center gap-2 text-xs text-gray-500">
                          <span>Top: {formatNumber(topPost.views)} views</span>
                        </div>
                      )}
                    </div>
                    
                    {/* Actions */}
                    <div className="flex gap-1">
                      <button 
                        onClick={(e) => { e.stopPropagation(); setShowPostsModal(account.username); }}
                        className="px-2 py-1 text-xs bg-gray-800 hover:bg-gray-700 rounded"
                      >
                        Posts
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleRemoveAccount(account.username); }}
                        className="px-2 py-1 text-xs text-gray-600 hover:text-red-400 hover:bg-gray-800 rounded"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                  
                  {/* Expanded Details */}
                  {isExpanded && (
                    <div className="border-t border-gray-800 p-4 bg-gray-800/30">
                      <div className="grid md:grid-cols-4 gap-4">
                        {/* Stats */}
                        <div>
                          <h4 className="text-xs text-gray-500 mb-2">STATS</h4>
                          <div className="space-y-1 text-sm">
                            <div className="flex justify-between"><span className="text-gray-500">Followers</span> <span>{formatNumber(account.followers)}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">Following</span> <span>{formatNumber(account.following)}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">Posts</span> <span>{account.posts}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">Growth 7d</span> <span className={account.growth_7d >= 0 ? 'text-green-400' : 'text-red-400'}>{formatGrowth(account.growth_7d)}</span></div>
                          </div>
                        </div>
                        
                        {/* Views */}
                        <div>
                          <h4 className="text-xs text-gray-500 mb-2">VIEWS</h4>
                          <div className="space-y-1 text-sm">
                            <div className="flex justify-between"><span className="text-gray-500">Total</span> <span>{formatNumber(account.total_views_recent)}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">24h</span> <span className="text-green-400">+{formatNumber(account.views_24h || 0)}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">Avg/Post</span> <span>{formatNumber(account.avg_views || 0)}</span></div>
                          </div>
                        </div>
                        
                        {/* Engagement */}
                        <div>
                          <h4 className="text-xs text-gray-500 mb-2">ENGAGEMENT</h4>
                          <div className="space-y-1 text-sm">
                            <div className="flex justify-between"><span className="text-gray-500">Rate</span> <span>{(account.engagement_rate || 0).toFixed(2)}%</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">Avg Likes</span> <span>{formatNumber(account.avg_likes)}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">Avg Comments</span> <span>{formatNumber(account.avg_comments)}</span></div>
                          </div>
                        </div>
                        
                        {/* Trend */}
                        <div>
                          <h4 className="text-xs text-gray-500 mb-2">TREND (7d)</h4>
                          <div className="bg-gray-900 rounded p-2">
                            <div className="text-xs text-gray-500 mb-1">Views</div>
                            <Sparkline data={viewHistory} color="#3b82f6" />
                          </div>
                          <div className="bg-gray-900 rounded p-2 mt-2">
                            <div className="text-xs text-gray-500 mb-1">Followers</div>
                            <Sparkline data={followerHistory} color="#22c55e" />
                          </div>
                        </div>
                      </div>
                      
                      {/* Recent Posts Preview */}
                      {account.recent_posts && account.recent_posts.length > 0 && (
                        <div className="mt-4">
                          <h4 className="text-xs text-gray-500 mb-2">RECENT POSTS</h4>
                          <div className="flex gap-2 overflow-x-auto pb-2">
                            {account.recent_posts.slice(0, 6).map(post => (
                              <div key={post.id} className="flex-shrink-0 w-20">
                                <div className="aspect-square bg-gray-800 rounded overflow-hidden">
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
                                <div className="text-xs text-center mt-1 text-gray-400">
                                  {formatNumber(post.views)} views
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {account.error && (
                        <div className="mt-3 p-2 bg-red-900/30 rounded text-red-400 text-sm">⚠️ {account.error}</div>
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
            
            {/* Add Account */}
            <div className="mb-4">
              <label className="text-sm text-gray-400 block mb-1">Add Account</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={newAccount} 
                  onChange={(e) => setNewAccount(e.target.value)}
                  placeholder="@username" 
                  className="flex-1 bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm"
                  onKeyDown={(e) => e.key === 'Enter' && handleAddAccount()} 
                />
                <button 
                  onClick={handleAddAccount} 
                  disabled={actionLoading === 'add'}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded text-sm disabled:opacity-50"
                >
                  Add
                </button>
              </div>
            </div>
            
            {/* Cookies */}
            <div className="mb-4">
              <label className="text-sm text-gray-400 block mb-1">Instagram Cookies (JSON)</label>
              <div className="flex gap-2">
                <input 
                  type="password" 
                  value={cookiesInput} 
                  onChange={(e) => setCookiesInput(e.target.value)}
                  placeholder="Paste cookies JSON..." 
                  className="flex-1 bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm" 
                />
                <button 
                  onClick={handleSetCookies} 
                  disabled={actionLoading === 'cookies'}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded text-sm disabled:opacity-50"
                >
                  Save
                </button>
              </div>
            </div>
            
            {/* Account List */}
            <div>
              <label className="text-sm text-gray-400 block mb-2">Tracked ({data?.accounts?.length || 0})</label>
              <div className="max-h-48 overflow-y-auto space-y-1">
                {data?.accounts?.map(acc => (
                  <div key={acc.username} className="flex items-center justify-between p-2 bg-gray-800 rounded text-sm">
                    <span>@{acc.username}</span>
                    <button 
                      onClick={() => handleRemoveAccount(acc.username)}
                      className="text-red-400 hover:text-red-300"
                    >
                      Remove
                    </button>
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
          <div className="bg-gray-900 rounded-xl max-w-4xl w-full max-h-[80vh] overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center p-4 border-b border-gray-800">
              <div>
                <h2 className="text-lg font-bold">@{postsModalAccount.username}</h2>
                <div className="text-sm text-gray-400">
                  {formatNumber(postsModalAccount.total_views_recent)} total views
                </div>
              </div>
              <button onClick={() => setShowPostsModal(null)}><X size={20} /></button>
            </div>
            
            <div className="p-4 overflow-y-auto max-h-[calc(80vh-80px)]">
              <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
                {postsModalAccount.recent_posts?.map((post, i) => (
                  <div key={post.id} className="relative group">
                    <div className="aspect-square bg-gray-800 rounded-lg overflow-hidden">
                      {post.thumbnail ? (
                        <img 
                          src={`/api/ig-tracker/thumbnail/${encodeURIComponent(post.thumbnail.split('/').pop() || '')}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          alt=""
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-4xl opacity-50">🎬</div>
                      )}
                    </div>
                    {/* Rank badge */}
                    {i < 3 && (
                      <div className={`absolute top-1 left-1 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                        i === 0 ? 'bg-yellow-500 text-black' : i === 1 ? 'bg-gray-300 text-black' : 'bg-amber-700'
                      }`}>{i + 1}</div>
                    )}
                    {/* Stats overlay */}
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 p-2">
                      <div className="flex justify-between text-xs">
                        <span>👁 {formatNumber(post.views)}</span>
                        <span>❤️ {formatNumber(post.likes)}</span>
                      </div>
                    </div>
                    {/* Link */}
                    <a 
                      href={post.url || `https://instagram.com/p/${post.id}`} 
                      target="_blank"
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 bg-black/50 flex items-center justify-center transition-opacity"
                    >
                      <span className="bg-white text-black px-3 py-1 rounded text-sm font-medium">View</span>
                    </a>
                  </div>
                ))}
              </div>
              
              {(!postsModalAccount.recent_posts || postsModalAccount.recent_posts.length === 0) && (
                <div className="text-center py-12 text-gray-500">No posts tracked</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Stat card component
function StatCard({ icon, label, value, color }: { icon?: React.ReactNode; label: string; value: string | number; color?: string }) {
  return (
    <div className="bg-gray-900 rounded-lg p-2.5 border border-gray-800">
      <div className="flex items-center gap-1 text-gray-500 text-xs mb-0.5">{icon} {label}</div>
      <div className={`text-lg font-bold ${color || ''}`}>{value}</div>
    </div>
  );
}
