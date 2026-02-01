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
}

export default function IGTrackerPage() {
  const [data, setData] = useState<TrackerData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'followers' | 'growth' | 'engagement' | 'views'>('followers');
  const [expandedAccount, setExpandedAccount] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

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
          <h1 className="text-2xl font-bold">📊 IG Tracker</h1>
          <div className="flex items-center gap-4">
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

        {/* Quick Commands */}
        <div className="mt-8 bg-gray-800 rounded-lg p-4">
          <h3 className="font-semibold mb-2 text-sm">Quick Commands</h3>
          <div className="grid md:grid-cols-2 gap-2 text-xs font-mono">
            <div className="bg-gray-700 rounded p-2">
              <span className="text-gray-400"># Add:</span> <span className="text-green-400">python scripts/ig-tracker.py --add @user</span>
            </div>
            <div className="bg-gray-700 rounded p-2">
              <span className="text-gray-400"># Run:</span> <span className="text-green-400">python scripts/ig-tracker.py --run</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
