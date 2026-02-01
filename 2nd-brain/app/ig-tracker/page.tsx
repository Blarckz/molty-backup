'use client';

import { useEffect, useState } from 'react';

interface Account {
  username: string;
  followers: number;
  following: number;
  posts: number;
  avg_likes: number;
  avg_comments: number;
  engagement_rate: number;
  growth_24h: number;
  growth_7d: number;
  is_private?: boolean;
  is_verified?: boolean;
  error?: string;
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
}

interface TrackerData {
  status: string;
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
  const [sortBy, setSortBy] = useState<'followers' | 'growth' | 'engagement'>('followers');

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
            <p className="text-gray-300 mb-4">IG Tracker needs to be configured with a login.</p>
            <div className="bg-gray-800 rounded p-4 font-mono text-sm">
              <p className="text-gray-400"># 1. Install instagrapi</p>
              <p className="text-green-400">pip install instagrapi</p>
              <br />
              <p className="text-gray-400"># 2. Login with burner account</p>
              <p className="text-green-400">python scripts/ig-tracker.py --login</p>
              <br />
              <p className="text-gray-400"># 3. Add accounts to track</p>
              <p className="text-green-400">python scripts/ig-tracker.py --add @username</p>
              <br />
              <p className="text-gray-400"># 4. Run tracking</p>
              <p className="text-green-400">python scripts/ig-tracker.py --run</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">📊 IG Tracker</h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-400 text-sm">
              Last updated: {data?.last_updated 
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
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-gray-800 rounded-lg p-4">
              <p className="text-gray-400 text-sm">Total Accounts</p>
              <p className="text-2xl font-bold">{data.summary.total_accounts}</p>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <p className="text-gray-400 text-sm">Total Followers</p>
              <p className="text-2xl font-bold">{formatNumber(data.summary.total_followers)}</p>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <p className="text-gray-400 text-sm">24h Growth</p>
              <p className={`text-2xl font-bold ${data.summary.growth_24h >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {formatGrowth(data.summary.growth_24h)}
              </p>
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <p className="text-gray-400 text-sm">Avg Engagement</p>
              <p className="text-2xl font-bold">{data.summary.avg_engagement}%</p>
            </div>
          </div>
        )}

        {/* Sort Controls */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setSortBy('followers')}
            className={`px-3 py-1 rounded text-sm ${sortBy === 'followers' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}
          >
            By Followers
          </button>
          <button
            onClick={() => setSortBy('growth')}
            className={`px-3 py-1 rounded text-sm ${sortBy === 'growth' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}
          >
            By Growth
          </button>
          <button
            onClick={() => setSortBy('engagement')}
            className={`px-3 py-1 rounded text-sm ${sortBy === 'engagement' ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}
          >
            By Engagement
          </button>
        </div>

        {/* Accounts List */}
        {sortedAccounts.length === 0 ? (
          <div className="bg-gray-800 rounded-lg p-6 text-center">
            <p className="text-gray-400">No accounts being tracked yet.</p>
            <p className="text-sm text-gray-500 mt-2">
              Run: <code className="bg-gray-700 px-2 py-1 rounded">python scripts/ig-tracker.py --add @username</code>
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {sortedAccounts.map((account) => (
              <div
                key={account.username}
                className="bg-gray-800 rounded-lg p-4 hover:bg-gray-750 transition-colors"
              >
                <div className="flex flex-wrap items-center gap-4">
                  {/* Username */}
                  <div className="flex-1 min-w-[150px]">
                    <a
                      href={`https://instagram.com/${account.username}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:text-blue-300 font-medium"
                    >
                      @{account.username}
                    </a>
                    {account.is_verified && <span className="ml-1 text-blue-400">✓</span>}
                    {account.is_private && <span className="ml-1 text-yellow-400">🔒</span>}
                  </div>

                  {/* Followers */}
                  <div className="text-center min-w-[80px]">
                    <p className="text-lg font-bold">{formatNumber(account.followers || 0)}</p>
                    <p className="text-xs text-gray-400">followers</p>
                  </div>

                  {/* 24h Growth */}
                  <div className="text-center min-w-[70px]">
                    <p className={`text-lg font-bold ${(account.growth_24h || 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {formatGrowth(account.growth_24h || 0)}
                    </p>
                    <p className="text-xs text-gray-400">24h</p>
                  </div>

                  {/* 7d Growth */}
                  <div className="text-center min-w-[70px]">
                    <p className={`text-lg font-bold ${(account.growth_7d || 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {formatGrowth(account.growth_7d || 0)}
                    </p>
                    <p className="text-xs text-gray-400">7d</p>
                  </div>

                  {/* Posts */}
                  <div className="text-center min-w-[60px]">
                    <p className="text-lg font-bold">{account.posts || 0}</p>
                    <p className="text-xs text-gray-400">posts</p>
                  </div>

                  {/* Avg Likes */}
                  <div className="text-center min-w-[70px]">
                    <p className="text-lg font-bold">{formatNumber(account.avg_likes || 0)}</p>
                    <p className="text-xs text-gray-400">avg likes</p>
                  </div>

                  {/* Engagement */}
                  <div className="text-center min-w-[80px]">
                    <p className={`text-lg font-bold ${(account.engagement_rate || 0) >= 3 ? 'text-green-400' : (account.engagement_rate || 0) >= 1 ? 'text-yellow-400' : 'text-red-400'}`}>
                      {account.engagement_rate || 0}%
                    </p>
                    <p className="text-xs text-gray-400">engagement</p>
                  </div>
                </div>

                {/* Error state */}
                {account.error && (
                  <p className="text-red-400 text-sm mt-2">Error: {account.error}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Setup Instructions */}
        <div className="mt-8 bg-gray-800 rounded-lg p-4">
          <h3 className="font-semibold mb-2">Quick Commands</h3>
          <div className="grid md:grid-cols-2 gap-2 text-sm font-mono">
            <div className="bg-gray-700 rounded p-2">
              <span className="text-gray-400"># Add account:</span><br />
              <span className="text-green-400">python scripts/ig-tracker.py --add @username</span>
            </div>
            <div className="bg-gray-700 rounded p-2">
              <span className="text-gray-400"># Run tracking:</span><br />
              <span className="text-green-400">python scripts/ig-tracker.py --run</span>
            </div>
            <div className="bg-gray-700 rounded p-2">
              <span className="text-gray-400"># List accounts:</span><br />
              <span className="text-green-400">python scripts/ig-tracker.py --list</span>
            </div>
            <div className="bg-gray-700 rounded p-2">
              <span className="text-gray-400"># Export CSV:</span><br />
              <span className="text-green-400">python scripts/ig-tracker.py --export</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
