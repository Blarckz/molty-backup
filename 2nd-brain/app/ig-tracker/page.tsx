'use client';

import { useEffect, useState } from 'react';

interface PostStats {
  id: string;
  type: string;
  taken_at: string;
  likes: number;
  comments: number;
  views: number;
  caption: string;
}

interface PostSnapshot {
  timestamp: string;
  views: number;
  likes: number;
  comments: number;
}

interface PostHistory {
  username: string;
  type: string;
  taken_at: string;
  snapshots: PostSnapshot[];
  growth?: { views: number; likes: number };
}

interface Account {
  username: string;
  followers: number;
  following: number;
  posts: number;
  posts_24h?: number;
  posts_7d?: number;
  avg_likes: number;
  avg_comments: number;
  avg_views?: number;
  total_views_recent?: number;
  engagement_rate: number;
  growth_24h: number;
  growth_7d: number;
  is_private?: boolean;
  is_verified?: boolean;
  error?: string;
  recent_posts?: PostStats[];
  history?: Array<{
    timestamp: string;
    followers: number;
    engagement_rate: number;
  }>;
}

interface Summary {
  total_accounts: number;
  total_followers: number;
  growth_24h: number;
  avg_engagement: number;
  avg_views?: number;
  total_views_recent?: number;
  posts_24h?: number;
  posts_7d?: number;
}

interface TrackerData {
  status: string;
  version?: string;
  message?: string;
  last_updated: string | null;
  tracked_count: number;
  summary: Summary | null;
  accounts: Account[];
  posts_history?: Record<string, PostHistory>;
}

export default function IGTrackerPage() {
  const [data, setData] = useState<TrackerData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'followers' | 'growth' | 'engagement' | 'views'>('followers');
  const [expandedAccount, setExpandedAccount] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'accounts' | 'posts' | 'settings'>('accounts');
  
  // Management state
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const [cookiesInput, setCookiesInput] = useState('');
  const [newAccount, setNewAccount] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchData();
    checkLoginStatus();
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
    } catch {
      setIsLoggedIn(false);
    }
  };

  const handleSetCookies = async () => {
    if (!cookiesInput.trim()) return;
    setActionLoading('cookies');
    setActionMessage(null);
    try {
      // Try to parse as JSON
      let cookies;
      try {
        cookies = JSON.parse(cookiesInput);
      } catch {
        setActionMessage({ type: 'error', text: 'Invalid JSON. Paste cookies from browser extension.' });
        setActionLoading(null);
        return;
      }
      
      const res = await fetch('/api/ig-tracker/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'set-cookies', cookies })
      });
      const json = await res.json();
      if (json.success) {
        setIsLoggedIn(true);
        setActionMessage({ type: 'success', text: 'Cookies saved!' });
        setCookiesInput('');
      } else {
        setActionMessage({ type: 'error', text: json.error || 'Failed to save cookies' });
      }
    } catch (err) {
      setActionMessage({ type: 'error', text: 'Request failed' });
    }
    setActionLoading(null);
  };

  const handleAddAccount = async () => {
    if (!newAccount) return;
    setActionLoading('add');
    setActionMessage(null);
    try {
      const res = await fetch('/api/ig-tracker/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'add', username: newAccount })
      });
      const json = await res.json();
      if (json.success) {
        setActionMessage({ type: 'success', text: json.output || 'Account added!' });
        setNewAccount('');
        fetchData();
      } else {
        setActionMessage({ type: 'error', text: json.error || 'Failed to add account' });
      }
    } catch (err) {
      setActionMessage({ type: 'error', text: 'Request failed' });
    }
    setActionLoading(null);
  };

  const handleRemoveAccount = async (username: string) => {
    if (!confirm(`Remove @${username} from tracking?`)) return;
    setActionLoading(`remove-${username}`);
    try {
      const res = await fetch('/api/ig-tracker/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'remove', username })
      });
      const json = await res.json();
      if (json.success) {
        fetchData();
      }
    } catch (err) {
      console.error('Remove failed:', err);
    }
    setActionLoading(null);
  };

  const handleRunScrape = async (quick: boolean = false) => {
    setActionLoading('scrape');
    setActionMessage({ type: 'success', text: 'Scrape started... This may take a few minutes.' });
    try {
      const res = await fetch('/api/ig-tracker/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'run', quick })
      });
      const json = await res.json();
      if (json.success) {
        setActionMessage({ type: 'success', text: 'Scrape completed!' });
        fetchData();
      } else {
        setActionMessage({ type: 'error', text: json.error || 'Scrape failed' });
      }
    } catch (err) {
      setActionMessage({ type: 'error', text: 'Scrape request failed' });
    }
    setActionLoading(null);
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/ig-tracker');
      const json = await res.json();
      setData(json);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const sortedAccounts = data?.accounts ? [...data.accounts].sort((a, b) => {
    switch (sortBy) {
      case 'growth':
        return (b.growth_24h || 0) - (a.growth_24h || 0);
      case 'engagement':
        return (b.engagement_rate || 0) - (a.engagement_rate || 0);
      case 'views':
        return (b.avg_views || 0) - (a.avg_views || 0);
      default:
        return (b.followers || 0) - (a.followers || 0);
    }
  }) : [];

  const formatNumber = (n: number) => {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
    return n.toString();
  };

  const formatGrowth = (n: number) => {
    if (n > 0) return `+${formatNumber(n)}`;
    if (n < 0) return formatNumber(n);
    return '0';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl font-bold mb-6">📊 IG Tracker</h1>
          <div className="animate-pulse">Loading...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl font-bold mb-6">📊 IG Tracker</h1>
          <div className="bg-red-900/50 border border-red-500 rounded-lg p-4">
            <p className="text-red-400">Error: {error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (data?.status === 'not_configured') {
    return (
      <div className="min-h-screen bg-gray-900 text-white p-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl font-bold mb-6">📊 IG Tracker</h1>
          <div className="bg-yellow-900/50 border border-yellow-500 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-yellow-400 mb-4">Setup Required</h2>
            <p className="text-gray-300 mb-4">IG Tracker needs to be configured.</p>
            <div className="bg-gray-800 rounded p-4 font-mono text-sm">
              <p className="text-green-400">python scripts/ig-tracker.py --login</p>
              <p className="text-green-400">python scripts/ig-tracker.py --add @username</p>
              <p className="text-green-400">python scripts/ig-tracker.py --run</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">📊 IG Tracker</h1>
            <a href="/ig-tracker/overview" className="text-sm text-blue-400 hover:text-blue-300">
              Open Command Center →
            </a>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex gap-2">
              <a
                href="/ig-tracker/posts"
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 px-3 py-2 rounded-lg text-sm font-medium"
              >
                📹 Posts
              </a>
              <a
                href="/ig-tracker/health"
                className="bg-gray-700 hover:bg-gray-600 px-3 py-2 rounded-lg text-sm font-medium"
              >
                🏥 Health
              </a>
              <a
                href="/ig-tracker/leaderboard"
                className="bg-gray-700 hover:bg-gray-600 px-3 py-2 rounded-lg text-sm font-medium"
              >
                🏆 Top
              </a>
              <a
                href="/ig-tracker/insights"
                className="bg-gray-700 hover:bg-gray-600 px-3 py-2 rounded-lg text-sm font-medium"
              >
                📈 Insights
              </a>
              <a
                href="/ig-tracker/trends"
                className="bg-gray-700 hover:bg-gray-600 px-3 py-2 rounded-lg text-sm font-medium"
              >
                📊 Trends
              </a>
            </div>
            <span className="text-gray-400 text-sm">
              {data?.last_updated 
                ? new Date(data.last_updated).toLocaleString() 
                : 'Never'}
            </span>
            <button
              onClick={fetchData}
              className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm"
            >
              Refresh
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        {data?.summary && (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-6">
            <div className="bg-gray-800 rounded-lg p-4">
              <p className="text-gray-400 text-xs">Accounts</p>
              <p className="text-xl font-bold">{data.summary.total_accounts}</p>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <p className="text-gray-400 text-xs">Total Followers</p>
              <p className="text-xl font-bold">{formatNumber(data.summary.total_followers)}</p>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <p className="text-gray-400 text-xs">24h Growth</p>
              <p className={`text-xl font-bold ${data.summary.growth_24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {formatGrowth(data.summary.growth_24h)}
              </p>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <p className="text-gray-400 text-xs">Avg Engagement</p>
              <p className="text-xl font-bold">{data.summary.avg_engagement}%</p>
            </div>
            {data.summary.avg_views !== undefined && (
              <div className="bg-gray-800 rounded-lg p-4">
                <p className="text-gray-400 text-xs">Avg Views</p>
                <p className="text-xl font-bold">{formatNumber(data.summary.avg_views)}</p>
              </div>
            )}
            {data.summary.posts_7d !== undefined && (
              <div className="bg-gray-800 rounded-lg p-4">
                <p className="text-gray-400 text-xs">Posts (7d)</p>
                <p className="text-xl font-bold">{data.summary.posts_7d}</p>
              </div>
            )}
          </div>
        )}

        {/* Main Tabs */}
        <div className="flex gap-1 mb-4 border-b border-gray-700 pb-2">
          <button
            onClick={() => setActiveTab('accounts')}
            className={`px-4 py-2 rounded-t text-sm font-medium ${activeTab === 'accounts' ? 'bg-gray-800 text-white border-b-2 border-blue-500' : 'text-gray-400 hover:text-white'}`}
          >
            📊 Accounts
          </button>
          <button
            onClick={() => setActiveTab('posts')}
            className={`px-4 py-2 rounded-t text-sm font-medium ${activeTab === 'posts' ? 'bg-gray-800 text-white border-b-2 border-blue-500' : 'text-gray-400 hover:text-white'}`}
          >
            📈 Post Performance
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2 rounded-t text-sm font-medium ${activeTab === 'settings' ? 'bg-gray-800 text-white border-b-2 border-blue-500' : 'text-gray-400 hover:text-white'}`}
          >
            ⚙️ Settings
          </button>
          
          {/* Quick Actions */}
          <div className="ml-auto flex items-center gap-2">
            <span className={`text-xs px-2 py-1 rounded ${isLoggedIn ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
              {isLoggedIn === null ? '...' : isLoggedIn ? '● Logged in' : '○ Not logged in'}
            </span>
            <button
              onClick={() => handleRunScrape(false)}
              disabled={actionLoading === 'scrape' || !isLoggedIn}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed px-3 py-1 rounded text-sm"
            >
              {actionLoading === 'scrape' ? 'Running...' : '▶ Run Scrape'}
            </button>
          </div>
        </div>
        
        {/* Action Message */}
        {actionMessage && (
          <div className={`mb-4 p-3 rounded ${actionMessage.type === 'success' ? 'bg-green-900/50 text-green-300' : 'bg-red-900/50 text-red-300'}`}>
            {actionMessage.text}
          </div>
        )}

        {activeTab === 'accounts' && (
        <>
        {/* Sort Controls */}
        <div className="flex flex-wrap gap-2 mb-4">
          <button
            onClick={() => setSortBy('followers')}
            className={`px-3 py-1 rounded text-sm ${sortBy === 'followers' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}
          >
            Followers
          </button>
          <button
            onClick={() => setSortBy('growth')}
            className={`px-3 py-1 rounded text-sm ${sortBy === 'growth' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}
          >
            Growth
          </button>
          <button
            onClick={() => setSortBy('engagement')}
            className={`px-3 py-1 rounded text-sm ${sortBy === 'engagement' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}
          >
            Engagement
          </button>
          <button
            onClick={() => setSortBy('views')}
            className={`px-3 py-1 rounded text-sm ${sortBy === 'views' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}
          >
            Views
          </button>
        </div>

        {/* Accounts List */}
        {sortedAccounts.length === 0 ? (
          <div className="bg-gray-800 rounded-lg p-6 text-center">
            <p className="text-gray-400">No accounts tracked yet.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {sortedAccounts.map((account) => (
              <div key={account.username} className="bg-gray-800 rounded-lg overflow-hidden">
                <div 
                  className="p-3 md:p-4 cursor-pointer hover:bg-gray-750"
                  onClick={() => setExpandedAccount(expandedAccount === account.username ? null : account.username)}
                >
                  <div className="flex flex-wrap items-center gap-3 md:gap-4">
                    {/* Username */}
                    <div className="flex-1 min-w-[120px]">
                      <a
                        href={`https://instagram.com/${account.username}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:text-blue-300 font-medium text-sm md:text-base"
                        onClick={(e) => e.stopPropagation()}
                      >
                        @{account.username}
                      </a>
                      {account.is_private && <span className="ml-1 text-yellow-400 text-xs">🔒</span>}
                    </div>

                    {/* Stats Row */}
                    <div className="flex flex-wrap items-center gap-3 md:gap-4 text-center">
                      <div className="min-w-[60px]">
                        <p className="text-base md:text-lg font-bold">{formatNumber(account.followers || 0)}</p>
                        <p className="text-[10px] text-gray-400">followers</p>
                      </div>

                      <div className="min-w-[50px]">
                        <p className={`text-base md:text-lg font-bold ${(account.growth_24h || 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {formatGrowth(account.growth_24h || 0)}
                        </p>
                        <p className="text-[10px] text-gray-400">24h</p>
                      </div>

                      <div className="min-w-[45px]">
                        <p className="text-base md:text-lg font-bold">{account.posts || 0}</p>
                        <p className="text-[10px] text-gray-400">posts</p>
                      </div>

                      {account.avg_views !== undefined && (
                        <div className="min-w-[55px]">
                          <p className="text-base md:text-lg font-bold">{formatNumber(account.avg_views || 0)}</p>
                          <p className="text-[10px] text-gray-400">avg views</p>
                        </div>
                      )}

                      <div className="min-w-[50px]">
                        <p className="text-base md:text-lg font-bold">{formatNumber(account.avg_likes || 0)}</p>
                        <p className="text-[10px] text-gray-400">avg likes</p>
                      </div>

                      <div className="min-w-[55px]">
                        <p className={`text-base md:text-lg font-bold ${(account.engagement_rate || 0) >= 3 ? 'text-green-400' : (account.engagement_rate || 0) >= 1 ? 'text-yellow-400' : 'text-gray-400'}`}>
                          {account.engagement_rate || 0}%
                        </p>
                        <p className="text-[10px] text-gray-400">eng</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Expanded Details */}
                {expandedAccount === account.username && (
                  <div className="border-t border-gray-700 p-4 bg-gray-850">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div>
                        <p className="text-gray-400 text-xs">Following</p>
                        <p className="font-bold">{account.following || 0}</p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-xs">7d Growth</p>
                        <p className={`font-bold ${(account.growth_7d || 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {formatGrowth(account.growth_7d || 0)}
                        </p>
                      </div>
                      {account.posts_24h !== undefined && (
                        <div>
                          <p className="text-gray-400 text-xs">Posts (24h)</p>
                          <p className="font-bold">{account.posts_24h}</p>
                        </div>
                      )}
                      {account.posts_7d !== undefined && (
                        <div>
                          <p className="text-gray-400 text-xs">Posts (7d)</p>
                          <p className="font-bold">{account.posts_7d}</p>
                        </div>
                      )}
                    </div>
                    
                    {account.recent_posts && account.recent_posts.length > 0 && (
                      <div>
                        <p className="text-gray-400 text-xs mb-2">Recent Posts</p>
                        <div className="space-y-2">
                          {account.recent_posts.map((post, i) => (
                            <div key={post.id || i} className="bg-gray-800 rounded p-2 text-sm">
                              <div className="flex gap-4">
                                <span>❤️ {formatNumber(post.likes)}</span>
                                <span>💬 {post.comments}</span>
                                {post.views > 0 && <span>👁 {formatNumber(post.views)}</span>}
                              </div>
                              {post.caption && (
                                <p className="text-gray-400 text-xs mt-1 truncate">{post.caption}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {account.error && (
                  <p className="text-red-400 text-sm px-4 pb-2">Error: {account.error}</p>
                )}
              </div>
            ))}
          </div>
        )}

        </>
        )}

        {/* Post Performance Tab */}
        {activeTab === 'posts' && (
          <PostPerformanceSection 
            postsHistory={data?.posts_history || {}} 
            formatNumber={formatNumber}
          />
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            {/* Cookies Section */}
            <div className="bg-gray-800 rounded-lg p-4">
              <h3 className="font-semibold mb-3">🍪 Instagram Cookies</h3>
              {isLoggedIn ? (
                <div>
                  <p className="text-green-400 mb-2">✓ Cookies set. You can run scrapes.</p>
                  <button
                    onClick={() => setIsLoggedIn(false)}
                    className="text-gray-400 hover:text-white text-xs"
                  >
                    Update cookies
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-gray-400 text-sm">
                    Export cookies from Instagram using a browser extension (e.g., EditThisCookie, Cookie-Editor).
                    Paste the JSON array below.
                  </p>
                  <textarea
                    placeholder='[{"name": "sessionid", "value": "...", "domain": ".instagram.com"}, ...]'
                    value={cookiesInput}
                    onChange={(e) => setCookiesInput(e.target.value)}
                    className="bg-gray-700 text-white px-3 py-2 rounded text-sm w-full h-24 font-mono text-xs"
                  />
                  <button
                    onClick={handleSetCookies}
                    disabled={actionLoading === 'cookies' || !cookiesInput.trim()}
                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 px-4 py-2 rounded text-sm"
                  >
                    {actionLoading === 'cookies' ? 'Saving...' : 'Save Cookies'}
                  </button>
                </div>
              )}
            </div>

            {/* Add Account Section */}
            <div className="bg-gray-800 rounded-lg p-4">
              <h3 className="font-semibold mb-3">➕ Add Account</h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="@username"
                  value={newAccount}
                  onChange={(e) => setNewAccount(e.target.value)}
                  className="bg-gray-700 text-white px-3 py-2 rounded text-sm flex-1"
                />
                <button
                  onClick={handleAddAccount}
                  disabled={actionLoading === 'add' || !newAccount}
                  className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 px-4 py-2 rounded text-sm"
                >
                  {actionLoading === 'add' ? 'Adding...' : 'Add'}
                </button>
              </div>
            </div>

            {/* Tracked Accounts List */}
            <div className="bg-gray-800 rounded-lg p-4">
              <h3 className="font-semibold mb-3">📋 Tracked Accounts ({data?.accounts?.length || 0})</h3>
              <div className="space-y-1 max-h-[300px] overflow-y-auto">
                {data?.accounts?.map((acc) => (
                  <div key={acc.username} className="flex items-center justify-between py-1 px-2 hover:bg-gray-700 rounded">
                    <a
                      href={`https://instagram.com/${acc.username}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:text-blue-300 text-sm"
                    >
                      @{acc.username}
                    </a>
                    <div className="flex items-center gap-3">
                      <span className="text-gray-400 text-xs">
                        {acc.followers ? `${formatNumber(acc.followers)} followers` : 'no data'}
                      </span>
                      <button
                        onClick={() => handleRemoveAccount(acc.username)}
                        disabled={actionLoading === `remove-${acc.username}`}
                        className="text-red-400 hover:text-red-300 text-xs"
                      >
                        {actionLoading === `remove-${acc.username}` ? '...' : '✕'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Run Controls */}
            <div className="bg-gray-800 rounded-lg p-4">
              <h3 className="font-semibold mb-3">🔄 Run Scrape</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => handleRunScrape(false)}
                  disabled={actionLoading === 'scrape' || !isLoggedIn}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 px-4 py-2 rounded text-sm flex-1"
                >
                  {actionLoading === 'scrape' ? 'Running...' : 'Full Scrape (with posts)'}
                </button>
                <button
                  onClick={() => handleRunScrape(true)}
                  disabled={actionLoading === 'scrape' || !isLoggedIn}
                  className="bg-gray-600 hover:bg-gray-500 disabled:bg-gray-700 px-4 py-2 rounded text-sm"
                >
                  Quick (followers only)
                </button>
              </div>
              {!isLoggedIn && (
                <p className="text-yellow-500 text-xs mt-2">Login required to run scrapes</p>
              )}
            </div>
          </div>
        )}

        {/* Last Updated */}
        {data?.last_updated && (
          <div className="mt-8 text-center text-gray-500 text-xs">
            Last scraped: {new Date(data.last_updated).toLocaleString()}
          </div>
        )}
      </div>
    </div>
  );
}

// Post Performance Component
function PostPerformanceSection({ 
  postsHistory, 
  formatNumber 
}: { 
  postsHistory: Record<string, PostHistory>;
  formatNumber: (n: number) => string;
}) {
  const [sortPostsBy, setSortPostsBy] = useState<'recent' | 'views' | 'growth'>('recent');
  const [filterUser, setFilterUser] = useState<string>('');
  
  // Get unique usernames
  const usernames = [...new Set(Object.values(postsHistory).map(p => p.username))].sort();
  
  // Sort and filter posts
  const sortedPosts = Object.entries(postsHistory)
    .filter(([, p]) => !filterUser || p.username === filterUser)
    .sort(([, a], [, b]) => {
      switch (sortPostsBy) {
        case 'views':
          const aViews = a.snapshots[a.snapshots.length - 1]?.views || 0;
          const bViews = b.snapshots[b.snapshots.length - 1]?.views || 0;
          return bViews - aViews;
        case 'growth':
          return (b.growth?.views || 0) - (a.growth?.views || 0);
        default:
          return new Date(b.taken_at).getTime() - new Date(a.taken_at).getTime();
      }
    })
    .slice(0, 50); // Limit to 50 posts

  if (Object.keys(postsHistory).length === 0) {
    return (
      <div className="bg-gray-800 rounded-lg p-6 text-center">
        <p className="text-gray-400 mb-2">No post tracking data yet.</p>
        <p className="text-gray-500 text-sm">Run the tracker multiple times to see view growth over time.</p>
      </div>
    );
  }

  return (
    <div>
      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        <select
          value={filterUser}
          onChange={(e) => setFilterUser(e.target.value)}
          className="bg-gray-700 text-white px-3 py-1 rounded text-sm"
        >
          <option value="">All accounts</option>
          {usernames.map(u => (
            <option key={u} value={u}>@{u}</option>
          ))}
        </select>
        
        <button
          onClick={() => setSortPostsBy('recent')}
          className={`px-3 py-1 rounded text-sm ${sortPostsBy === 'recent' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}
        >
          Recent
        </button>
        <button
          onClick={() => setSortPostsBy('views')}
          className={`px-3 py-1 rounded text-sm ${sortPostsBy === 'views' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}
        >
          Most Views
        </button>
        <button
          onClick={() => setSortPostsBy('growth')}
          className={`px-3 py-1 rounded text-sm ${sortPostsBy === 'growth' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}
        >
          Fastest Growing
        </button>
      </div>

      {/* Posts List */}
      <div className="space-y-2">
        {sortedPosts.map(([postId, post]) => {
          const latestSnapshot = post.snapshots[post.snapshots.length - 1];
          const firstSnapshot = post.snapshots[0];
          const daysSincePost = Math.floor((Date.now() - new Date(post.taken_at).getTime()) / (1000 * 60 * 60 * 24));
          
          return (
            <div key={postId} className="bg-gray-800 rounded-lg p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex-1 min-w-[150px]">
                  <div className="flex items-center gap-2 mb-1">
                    <a
                      href={`https://instagram.com/p/${postId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:text-blue-300 text-sm"
                    >
                      @{post.username}
                    </a>
                    <span className="text-gray-500 text-xs">
                      {post.type === 'video' ? '🎬' : '📷'} {daysSincePost}d ago
                    </span>
                  </div>
                  
                  {/* Mini sparkline using CSS bars */}
                  {post.snapshots.length > 1 && (
                    <div className="flex items-end gap-[2px] h-6 mt-2">
                      {post.snapshots.slice(-15).map((snap, i) => {
                        const maxViews = Math.max(...post.snapshots.map(s => s.views));
                        const height = maxViews > 0 ? (snap.views / maxViews) * 100 : 0;
                        return (
                          <div
                            key={i}
                            className="bg-blue-500 w-2 rounded-t"
                            style={{ height: `${Math.max(height, 5)}%` }}
                            title={`${formatNumber(snap.views)} views`}
                          />
                        );
                      })}
                    </div>
                  )}
                </div>
                
                <div className="flex gap-4 text-right">
                  <div>
                    <p className="text-lg font-bold">{formatNumber(latestSnapshot?.views || 0)}</p>
                    <p className="text-[10px] text-gray-400">views</p>
                  </div>
                  {post.growth && post.growth.views > 0 && (
                    <div>
                      <p className="text-lg font-bold text-green-400">+{formatNumber(post.growth.views)}</p>
                      <p className="text-[10px] text-gray-400">since tracking</p>
                    </div>
                  )}
                  <div>
                    <p className="text-lg font-bold">{formatNumber(latestSnapshot?.likes || 0)}</p>
                    <p className="text-[10px] text-gray-400">likes</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      {sortedPosts.length === 0 && (
        <div className="bg-gray-800 rounded-lg p-6 text-center">
          <p className="text-gray-400">No posts match the filter.</p>
        </div>
      )}
    </div>
  );
}
