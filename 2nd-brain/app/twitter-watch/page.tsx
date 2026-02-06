'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { RefreshCw, ExternalLink, MessageCircle, Repeat2, Heart, AlertTriangle } from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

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

const WATCHLIST = ['@AnthropicAI', '@steipete', '@mattprd', '@alexalbert__'];

const formatNumber = (n: number) => {
  if (!n) return '0';
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return n.toString();
};

const timeAgo = (dateStr: string) => {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diffMs / 60000);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
};

export default function TwitterWatchPage() {
  const [data, setData] = useState<WatchlistData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try { const res = await fetch('/api/twitter-watch'); setData(await res.json()); }
    catch (err) { console.error('Failed to load:', err); }
    finally { setLoading(false); setRefreshing(false); }
  };

  const refresh = async () => {
    setRefreshing(true);
    await fetch('/api/twitter-watch', { method: 'POST' });
    await fetchData();
  };

  return (
    <DashboardLayout title="Twitter Watchlist" subtitle={data?.lastFetched ? `Updated ${timeAgo(data.lastFetched)} ago` : 'Not yet fetched'}>
      {/* Top bar */}
      <div className="flex items-center justify-between mb-5 animate-fade-in-up">
        <div className="flex flex-wrap gap-2">
          {WATCHLIST.map(handle => (
            <a key={handle} href={`https://x.com/${handle.replace('@', '')}`} target="_blank"
              className="flex items-center gap-1 px-3 py-1 rounded-lg text-xs text-blue-400 glass hover:text-blue-300 transition-colors">
              {handle} <ExternalLink size={10} />
            </a>
          ))}
        </div>
        <button onClick={refresh} disabled={refreshing}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-500 hover:to-blue-600 transition-all ${refreshing ? 'opacity-50' : ''}`}>
          <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
          {refreshing ? 'Fetching...' : 'Refresh'}
        </button>
      </div>

      {/* Errors */}
      {data?.errors && data.errors.length > 0 && (
        <div className="glass p-4 mb-5 border border-red-500/20 animate-fade-in-up">
          <div className="flex items-center gap-2 text-red-400 text-sm">
            <AlertTriangle size={16} />
            <span>Some accounts failed to fetch</span>
          </div>
          <p className="text-[10px] text-red-400/70 mt-1">{data.errors.join(', ')}</p>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Empty */}
      {!loading && (!data?.tweets || data.tweets.length === 0) && (
        <div className="glass-static p-12 text-center animate-fade-in">
          <span className="text-4xl mb-4 block">🐦</span>
          <p className="text-gray-400">No tweets cached yet</p>
          <p className="text-xs text-gray-600 mt-2">Click Refresh to fetch latest tweets</p>
          <p className="text-[10px] text-gray-700 mt-4">Requires bird CLI with valid X auth cookies</p>
        </div>
      )}

      {/* Tweets */}
      {data?.tweets && data.tweets.length > 0 && (
        <div className="space-y-3 stagger">
          {data.tweets.map(tweet => (
            <a key={tweet.id} href={tweet.url} target="_blank"
              className="glass p-4 block animate-fade-in-up group">
              {/* Author */}
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm font-semibold text-white group-hover:text-purple-200 transition-colors">{tweet.authorName}</span>
                <span className="text-xs text-gray-600">@{tweet.author}</span>
                <span className="text-gray-700">·</span>
                <span className="text-xs text-gray-600">{timeAgo(tweet.timestamp)}</span>
              </div>

              {/* Content */}
              <p className="text-sm text-gray-300 whitespace-pre-wrap mb-3 leading-relaxed">{tweet.text}</p>

              {/* Engagement */}
              <div className="flex gap-5 text-xs text-gray-600">
                <span className="flex items-center gap-1"><MessageCircle size={12} /> {formatNumber(tweet.replies)}</span>
                <span className="flex items-center gap-1"><Repeat2 size={12} /> {formatNumber(tweet.retweets)}</span>
                <span className="flex items-center gap-1"><Heart size={12} /> {formatNumber(tweet.likes)}</span>
              </div>
            </a>
          ))}
        </div>
      )}

      {/* Setup Guide */}
      <div className="glass-static p-5 mt-6 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
        <h3 className="text-sm font-semibold text-white mb-3">📚 Setup</h3>
        <ul className="space-y-1.5 text-xs text-gray-500">
          <li>1. Install bird CLI: <code className="text-[10px] bg-[var(--bg-base)] px-1.5 py-0.5 rounded text-purple-400 font-mono">npm i -g @steipete/bird</code></li>
          <li>2. Set auth cookies: AUTH_TOKEN and CT0 env vars</li>
          <li>3. Test: <code className="text-[10px] bg-[var(--bg-base)] px-1.5 py-0.5 rounded text-purple-400 font-mono">bird whoami</code></li>
          <li>4. Click Refresh above to fetch latest tweets</li>
        </ul>
      </div>
    </DashboardLayout>
  );
}
