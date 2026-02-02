'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Tweet {
  id: string;
  text: string;
  author: string;
  authorName: string;
  timestamp: string;
  likes: number;
  retweets: number;
  replies: number;
  url: string;
}

interface WatchlistData {
  accounts: string[];
  tweets: Tweet[];
  lastFetched: string;
  errors: string[];
}

const WATCHLIST = [
  '@AnthropicAI',
  '@steipete',
  '@mattprd',
  '@alexalbert__',
];

export default function TwitterWatchPage() {
  const [data, setData] = useState<WatchlistData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/twitter-watch');
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error('Failed to load:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const refresh = async () => {
    setRefreshing(true);
    await fetch('/api/twitter-watch', { method: 'POST' });
    await fetchData();
  };

  const formatNumber = (n: number) => {
    if (!n) return '0';
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
    return n.toString();
  };

  const timeAgo = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    if (diffMins < 60) return `${diffMins}m`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white p-6">
        <div className="max-w-2xl mx-auto animate-pulse space-y-4">
          <div className="h-8 bg-gray-800 rounded w-48"></div>
          <div className="h-64 bg-gray-800 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#0a0a0a]/95 backdrop-blur border-b border-gray-800/50">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🐦</span>
            <div>
              <h1 className="text-lg font-bold">Twitter Watchlist</h1>
              <p className="text-xs text-gray-500">
                {data?.lastFetched ? `Updated ${timeAgo(data.lastFetched)} ago` : 'Not yet fetched'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Link href="/home" className="text-gray-400 hover:text-white text-sm">
              ← Home
            </Link>
            <button 
              onClick={refresh}
              disabled={refreshing}
              className={`px-3 py-1.5 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium ${refreshing ? 'opacity-50' : ''}`}
            >
              {refreshing ? '...' : '🔄 Refresh'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        {/* Watching */}
        <div className="flex flex-wrap gap-2 mb-4">
          {WATCHLIST.map(handle => (
            <a
              key={handle}
              href={`https://x.com/${handle.replace('@', '')}`}
              target="_blank"
              className="bg-gray-800/50 hover:bg-gray-800 px-3 py-1 rounded-full text-sm text-blue-400"
            >
              {handle}
            </a>
          ))}
        </div>

        {/* Errors */}
        {data?.errors && data.errors.length > 0 && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
            <p className="text-red-400 text-sm">⚠️ Some accounts failed to fetch</p>
            <p className="text-xs text-red-400/70 mt-1">{data.errors.join(', ')}</p>
          </div>
        )}

        {/* No Data */}
        {(!data?.tweets || data.tweets.length === 0) && (
          <div className="text-center py-16 bg-gray-800/20 rounded-2xl">
            <p className="text-4xl mb-4">🐦</p>
            <p className="text-gray-400">No tweets cached yet</p>
            <p className="text-sm text-gray-600 mt-2">Click Refresh to fetch latest tweets</p>
            <p className="text-xs text-gray-600 mt-4">
              Note: Requires bird CLI with valid X auth cookies
            </p>
          </div>
        )}

        {/* Tweets */}
        {data?.tweets && data.tweets.length > 0 && (
          <div className="space-y-3">
            {data.tweets.map(tweet => (
              <a
                key={tweet.id}
                href={tweet.url}
                target="_blank"
                className="block bg-gray-800/30 hover:bg-gray-800/50 rounded-2xl p-4 border border-gray-700/30 transition-all"
              >
                {/* Author */}
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-semibold">{tweet.authorName}</span>
                  <span className="text-gray-500">@{tweet.author}</span>
                  <span className="text-gray-600">·</span>
                  <span className="text-gray-500">{timeAgo(tweet.timestamp)}</span>
                </div>

                {/* Content */}
                <p className="text-gray-200 whitespace-pre-wrap mb-3">{tweet.text}</p>

                {/* Engagement */}
                <div className="flex gap-6 text-sm text-gray-500">
                  <span>💬 {formatNumber(tweet.replies)}</span>
                  <span>🔁 {formatNumber(tweet.retweets)}</span>
                  <span>❤️ {formatNumber(tweet.likes)}</span>
                </div>
              </a>
            ))}
          </div>
        )}

        {/* Instructions */}
        <div className="bg-gray-800/20 rounded-2xl p-5 border border-gray-700/30 mt-8">
          <h3 className="font-semibold mb-3">📚 Setup</h3>
          <ul className="space-y-2 text-sm text-gray-400">
            <li>1. Install bird CLI: <code className="text-xs bg-gray-800 px-1 rounded">npm i -g @steipete/bird</code></li>
            <li>2. Set auth cookies: AUTH_TOKEN and CT0 env vars</li>
            <li>3. Test: <code className="text-xs bg-gray-800 px-1 rounded">bird whoami</code></li>
            <li>4. Click Refresh above to fetch latest tweets</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
