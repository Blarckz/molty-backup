'use client';

import { useEffect, useState } from 'react';
import { Settings, RefreshCw, Eye, Heart, Users, TrendingUp, ChevronDown, ChevronRight, MessageCircle } from 'lucide-react';

// ==================== TYPES ====================
interface Post {
  id: string;
  type: string;
  url?: string;
  views: number;
  likes: number;
  comments?: number;
  caption?: string;
  posted_at?: string;
  thumbnail?: string;
}

interface Account {
  username: string;
  followers: number;
  following: number;
  posts: number;
  avg_likes: number;
  avg_comments: number;
  avg_views?: number;
  engagement_rate: number;
  growth_24h: number;
  growth_7d: number;
  is_verified?: boolean;
  error?: string;
  recent_posts?: Post[];
  latest?: {
    total_views?: number;
    views_24h?: number;
    last_browser_check?: string;
  };
}

interface TrackerData {
  status: string;
  last_updated: string | null;
  summary: {
    total_accounts: number;
    total_followers: number;
    growth_24h: number;
    avg_engagement: number;
    total_views_recent?: number;
  } | null;
  accounts: Account[];
}

// ==================== UTILS ====================
const formatNumber = (n: number) => {
  if (!n) return '0';
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return n.toString();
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

const getHealthColor = (account: Account) => {
  if (account.error) return 'bg-red-500';
  if (account.growth_24h > 100) return 'bg-green-500';
  if (account.growth_24h > 0) return 'bg-green-400';
  if (account.growth_24h < -100) return 'bg-red-400';
  return 'bg-yellow-500';
};

// ==================== MAIN COMPONENT ====================
export default function IGTrackerPage() {
  const [data, setData] = useState<TrackerData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'posts' | 'settings'>('overview');
  const [expandedAccount, setExpandedAccount] = useState<string | null>(null);
  const [selectedPostAccount, setSelectedPostAccount] = useState<string | null>(null);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [sortBy, setSortBy] = useState<'followers' | 'growth' | 'views'>('followers');
  const [postSortBy, setPostSortBy] = useState<'views' | 'likes' | 'recent'>('views');
  
  // Settings
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const [cookiesInput, setCookiesInput] = useState('');
  const [newAccount, setNewAccount] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchData();
    checkLoginStatus();
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, []);

  const checkLoginStatus = async () => {
    try {
      const res = await fetch('/api/ig-tracker/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'status' })
      });
      const json = await res.json();
      setIsLoggedIn(json.loggedIn);
    } catch { setIsLoggedIn(false); }
  };

  const fetchData = async () => {
    try {
      const res = await fetch('/api/ig-tracker');
      const json = await res.json();
      setData(json);
      // Auto-select first account for posts view
      if (!selectedPostAccount && json.accounts?.length > 0) {
        const withPosts = json.accounts.find((a: Account) => a.recent_posts?.length);
        setSelectedPostAccount(withPosts?.username || json.accounts[0].username);
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleRunScrape = async () => {
    setActionLoading('scrape');
    setMessage({ type: 'success', text: 'Scraping...' });
    try {
      const res = await fetch('/api/ig-tracker/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'run' })
      });
      const json = await res.json();
      setMessage({ type: json.success ? 'success' : 'error', text: json.success ? 'Done!' : json.error });
      if (json.success) fetchData();
    } catch { setMessage({ type: 'error', text: 'Failed' }); }
    setActionLoading(null);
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
      if (json.success) { setIsLoggedIn(true); setCookiesInput(''); }
      setMessage({ type: json.success ? 'success' : 'error', text: json.success ? 'Saved!' : json.error });
    } catch { setMessage({ type: 'error', text: 'Invalid JSON' }); }
    setActionLoading(null);
  };

  // Sorted accounts
  const sortedAccounts = data?.accounts ? [...data.accounts].sort((a, b) => {
    switch (sortBy) {
      case 'growth': return (b.growth_24h || 0) - (a.growth_24h || 0);
      case 'views': return (b.latest?.total_views || b.avg_views || 0) - (a.latest?.total_views || a.avg_views || 0);
      default: return (b.followers || 0) - (a.followers || 0);
    }
  }) : [];

  // Total views across accounts
  const totalViews = data?.accounts?.reduce((sum, a) => sum + (a.latest?.total_views || 0), 0) || 0;
  const totalViews24h = data?.accounts?.reduce((sum, a) => sum + (a.latest?.views_24h || 0), 0) || 0;

  // Current account for posts tab
  const currentPostAccount = data?.accounts?.find(a => a.username === selectedPostAccount);
  const posts = currentPostAccount?.recent_posts || [];
  const sortedPosts = [...posts].sort((a, b) => {
    if (postSortBy === 'views') return (b.views || 0) - (a.views || 0);
    if (postSortBy === 'likes') return (b.likes || 0) - (a.likes || 0);
    return 0;
  });

  if (loading) {
    return <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-blue-500" />
    </div>;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#0a0a0a]/95 backdrop-blur border-b border-gray-800">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold">📊 IG Tracker</h1>
            {data?.last_updated && (
              <span className="text-xs text-gray-500">Updated {timeAgo(data.last_updated)}</span>
            )}
          </div>
          <button
            onClick={handleRunScrape}
            disabled={actionLoading === 'scrape'}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 rounded text-sm disabled:opacity-50"
          >
            <RefreshCw size={14} className={actionLoading === 'scrape' ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
        
        {/* Tabs */}
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex gap-1">
            {(['overview', 'posts', 'settings'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab 
                    ? 'border-blue-500 text-white' 
                    : 'border-transparent text-gray-500 hover:text-gray-300'
                }`}
              >
                {tab === 'overview' && '📈 Overview'}
                {tab === 'posts' && '📸 Posts'}
                {tab === 'settings' && '⚙️ Settings'}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-4">
        {/* Message */}
        {message && (
          <div className={`mb-4 p-3 rounded flex justify-between ${message.type === 'success' ? 'bg-green-900/50 text-green-300' : 'bg-red-900/50 text-red-300'}`}>
            {message.text}
            <button onClick={() => setMessage(null)}>×</button>
          </div>
        )}

        {/* ==================== OVERVIEW TAB ==================== */}
        {activeTab === 'overview' && (
          <>
            {/* Summary Stats */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-4">
              <StatCard icon={<Users size={14} />} label="Accounts" value={data?.summary?.total_accounts || 0} />
              <StatCard icon={<Users size={14} />} label="Followers" value={formatNumber(data?.summary?.total_followers || 0)} />
              <StatCard icon={<TrendingUp size={14} />} label="Growth 24h" value={formatGrowth(data?.summary?.growth_24h || 0)} color={data?.summary?.growth_24h && data.summary.growth_24h >= 0 ? 'text-green-400' : 'text-red-400'} />
              <StatCard icon={<Eye size={14} />} label="Total Views" value={formatNumber(totalViews)} />
              <StatCard icon={<Eye size={14} />} label="Views 24h" value={`+${formatNumber(totalViews24h)}`} color="text-green-400" />
            </div>

            {/* Sort */}
            <div className="flex items-center gap-2 mb-3">
              <span className="text-sm text-gray-500">Sort:</span>
              {(['followers', 'growth', 'views'] as const).map(s => (
                <button key={s} onClick={() => setSortBy(s)}
                  className={`px-3 py-1 rounded text-sm ${sortBy === s ? 'bg-blue-600' : 'bg-gray-800'}`}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>

            {/* Accounts List */}
            <div className="space-y-2">
              {sortedAccounts.map(account => {
                const isExpanded = expandedAccount === account.username;
                return (
                  <div key={account.username} className="bg-gray-900 rounded-lg border border-gray-800">
                    <div className="flex items-center gap-3 p-3 cursor-pointer hover:bg-gray-800/50"
                      onClick={() => setExpandedAccount(isExpanded ? null : account.username)}>
                      <div className={`w-2 h-2 rounded-full ${getHealthColor(account)}`} />
                      {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                      <span className="font-medium min-w-[100px]">@{account.username}</span>
                      <div className="flex items-center gap-4 flex-1 text-sm text-gray-400">
                        <span><Users size={12} className="inline mr-1" />{formatNumber(account.followers)}</span>
                        <span className={account.growth_24h >= 0 ? 'text-green-400' : 'text-red-400'}>
                          {formatGrowth(account.growth_24h)}/24h
                        </span>
                        {account.latest?.total_views && (
                          <span><Eye size={12} className="inline mr-1" />{formatNumber(account.latest.total_views)}</span>
                        )}
                        <span>{account.engagement_rate?.toFixed(1)}% eng</span>
                      </div>
                      <button onClick={(e) => { e.stopPropagation(); handleRemoveAccount(account.username); }}
                        className="text-gray-600 hover:text-red-400 px-2">×</button>
                    </div>
                    
                    {isExpanded && (
                      <div className="border-t border-gray-800 p-4 bg-gray-800/30">
                        <div className="grid md:grid-cols-3 gap-4">
                          <div>
                            <h4 className="text-xs text-gray-500 mb-2">STATS</h4>
                            <div className="space-y-1 text-sm">
                              <div>Followers: {formatNumber(account.followers)}</div>
                              <div>Following: {formatNumber(account.following)}</div>
                              <div>Posts: {account.posts}</div>
                              <div>Growth 7d: <span className={account.growth_7d >= 0 ? 'text-green-400' : 'text-red-400'}>{formatGrowth(account.growth_7d)}</span></div>
                            </div>
                          </div>
                          <div>
                            <h4 className="text-xs text-gray-500 mb-2">ENGAGEMENT</h4>
                            <div className="space-y-1 text-sm">
                              <div>Avg Likes: {formatNumber(account.avg_likes)}</div>
                              <div>Avg Comments: {formatNumber(account.avg_comments)}</div>
                              <div>Eng Rate: {account.engagement_rate?.toFixed(2)}%</div>
                            </div>
                          </div>
                          <div>
                            <h4 className="text-xs text-gray-500 mb-2">VIEWS</h4>
                            <div className="space-y-1 text-sm">
                              <div>Total: {formatNumber(account.latest?.total_views || 0)}</div>
                              <div>24h: <span className="text-green-400">+{formatNumber(account.latest?.views_24h || 0)}</span></div>
                              <div>Avg: {formatNumber(account.avg_views || 0)}</div>
                            </div>
                          </div>
                        </div>
                        {account.error && (
                          <div className="mt-3 p-2 bg-red-900/30 rounded text-red-400 text-sm">⚠️ {account.error}</div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* ==================== POSTS TAB ==================== */}
        {activeTab === 'posts' && (
          <>
            {/* Account selector */}
            <div className="flex gap-2 overflow-x-auto pb-3 mb-4">
              {data?.accounts?.filter(a => a.recent_posts?.length).map(acc => (
                <button key={acc.username}
                  onClick={() => setSelectedPostAccount(acc.username)}
                  className={`flex-shrink-0 px-4 py-2 rounded-full text-sm ${
                    selectedPostAccount === acc.username ? 'bg-white text-black' : 'bg-gray-800 text-gray-300'
                  }`}>
                  @{acc.username}
                  {acc.latest?.views_24h ? <span className="ml-2 text-green-400">+{formatNumber(acc.latest.views_24h)}</span> : null}
                </button>
              ))}
            </div>

            {/* Account stats */}
            {currentPostAccount && (
              <div className="grid grid-cols-4 gap-3 mb-4">
                <StatCard label="Posts" value={posts.length} />
                <StatCard label="Total Views" value={formatNumber(currentPostAccount.latest?.total_views || 0)} />
                <StatCard label="24h Views" value={`+${formatNumber(currentPostAccount.latest?.views_24h || 0)}`} color="text-green-400" />
                <StatCard label="Followers" value={formatNumber(currentPostAccount.followers)} />
              </div>
            )}

            {/* Post sort */}
            <div className="flex gap-1 mb-4">
              {(['views', 'likes', 'recent'] as const).map(s => (
                <button key={s} onClick={() => setPostSortBy(s)}
                  className={`px-3 py-1.5 rounded text-sm ${postSortBy === s ? 'bg-gray-700' : 'bg-gray-800/50'}`}>
                  {s === 'views' && '👁 Views'}
                  {s === 'likes' && '❤️ Likes'}
                  {s === 'recent' && '🕐 Recent'}
                </button>
              ))}
            </div>

            {/* Posts grid */}
            <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
              {sortedPosts.map((post, i) => (
                <div key={post.id} onClick={() => setSelectedPost(post)}
                  className="aspect-square relative cursor-pointer group rounded-lg overflow-hidden bg-gray-900">
                  {post.thumbnail ? (
                    <img src={`/api/ig-tracker/thumbnail/${encodeURIComponent(post.thumbnail.split('/').pop() || '')}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl opacity-50">🎬</div>
                  )}
                  {postSortBy === 'views' && i < 3 && (
                    <div className={`absolute top-2 left-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      i === 0 ? 'bg-yellow-500 text-black' : i === 1 ? 'bg-gray-300 text-black' : 'bg-amber-700'
                    }`}>{i + 1}</div>
                  )}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                    <div className="text-center"><div className="font-bold">{formatNumber(post.views)}</div><div className="text-xs text-gray-400">views</div></div>
                    <div className="text-center"><div className="font-bold">{formatNumber(post.likes)}</div><div className="text-xs text-gray-400">likes</div></div>
                  </div>
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 p-2">
                    <div className="text-xs flex justify-between">
                      <span>👁 {formatNumber(post.views)}</span>
                      <span>❤️ {formatNumber(post.likes)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {sortedPosts.length === 0 && (
              <div className="text-center py-12 text-gray-500">No posts tracked for this account</div>
            )}
          </>
        )}

        {/* ==================== SETTINGS TAB ==================== */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            {/* Add Account */}
            <div className="bg-gray-900 rounded-lg p-4 border border-gray-800">
              <h3 className="font-medium mb-3">Add Account</h3>
              <div className="flex gap-2">
                <input type="text" value={newAccount} onChange={(e) => setNewAccount(e.target.value)}
                  placeholder="@username" className="flex-1 bg-gray-800 border border-gray-700 rounded px-3 py-2"
                  onKeyDown={(e) => e.key === 'Enter' && handleAddAccount()} />
                <button onClick={handleAddAccount} disabled={actionLoading === 'add'}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded disabled:opacity-50">Add</button>
              </div>
            </div>

            {/* Cookies */}
            <div className="bg-gray-900 rounded-lg p-4 border border-gray-800">
              <h3 className="font-medium mb-3">Instagram Cookies {isLoggedIn ? '✅' : '❌'}</h3>
              <div className="flex gap-2">
                <input type="password" value={cookiesInput} onChange={(e) => setCookiesInput(e.target.value)}
                  placeholder="Paste cookies JSON..." className="flex-1 bg-gray-800 border border-gray-700 rounded px-3 py-2" />
                <button onClick={handleSetCookies} disabled={actionLoading === 'cookies'}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded disabled:opacity-50">Save</button>
              </div>
            </div>

            {/* Tracked Accounts */}
            <div className="bg-gray-900 rounded-lg p-4 border border-gray-800">
              <h3 className="font-medium mb-3">Tracked Accounts ({data?.accounts?.length || 0})</h3>
              <div className="space-y-2">
                {data?.accounts?.map(acc => (
                  <div key={acc.username} className="flex items-center justify-between p-2 bg-gray-800 rounded">
                    <span>@{acc.username}</span>
                    <button onClick={() => handleRemoveAccount(acc.username)}
                      className="text-red-400 hover:text-red-300 text-sm">Remove</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Post Modal */}
      {selectedPost && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4" onClick={() => setSelectedPost(null)}>
          <div className="bg-gray-900 rounded-xl max-w-md w-full overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="aspect-square bg-black">
              {selectedPost.thumbnail ? (
                <img src={`/api/ig-tracker/thumbnail/${encodeURIComponent(selectedPost.thumbnail.split('/').pop() || '')}`}
                  className="w-full h-full object-contain" />
              ) : <div className="w-full h-full flex items-center justify-center text-6xl">🎬</div>}
            </div>
            <div className="p-4">
              <div className="flex gap-6 mb-4">
                <div><div className="text-2xl font-bold">{formatNumber(selectedPost.views)}</div><div className="text-gray-500 text-sm">views</div></div>
                <div><div className="text-2xl font-bold">{formatNumber(selectedPost.likes)}</div><div className="text-gray-500 text-sm">likes</div></div>
                {selectedPost.comments && <div><div className="text-2xl font-bold">{selectedPost.comments}</div><div className="text-gray-500 text-sm">comments</div></div>}
              </div>
              {selectedPost.caption && <p className="text-gray-400 text-sm mb-4 line-clamp-2">{selectedPost.caption}</p>}
              <a href={selectedPost.url || `https://instagram.com/p/${selectedPost.id}`} target="_blank"
                className="block w-full bg-gradient-to-r from-purple-500 to-pink-500 text-center py-3 rounded-lg font-medium">
                View on Instagram
              </a>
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
    <div className="bg-gray-900 rounded-lg p-3 border border-gray-800">
      <div className="flex items-center gap-1 text-gray-500 text-xs mb-1">{icon} {label}</div>
      <div className={`text-xl font-bold ${color || ''}`}>{value}</div>
    </div>
  );
}
