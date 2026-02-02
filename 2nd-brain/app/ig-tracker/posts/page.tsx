'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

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
  posts: number;
  recent_posts?: Post[];
  latest?: {
    last_browser_check?: string;
    total_views?: number;
    views_24h?: number;
    avg_views?: number;
  };
}

interface TrackerData {
  accounts: Record<string, Account>;
  last_updated: string;
}

export default function PostsGridPage() {
  const [data, setData] = useState<TrackerData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [sortBy, setSortBy] = useState<'views' | 'recent' | 'likes'>('views');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/ig-tracker/posts');
      const json = await res.json();
      setData(json);
      
      // Auto-select account with most views
      if (json.accounts) {
        const sorted = Object.entries(json.accounts)
          .filter(([, acc]: [string, any]) => acc.recent_posts?.length > 0)
          .sort(([, a]: [string, any], [, b]: [string, any]) => 
            (b.latest?.total_views || 0) - (a.latest?.total_views || 0)
          );
        if (sorted.length > 0) {
          setSelectedAccount(sorted[0][0]);
        }
      }
    } catch (err) {
      console.error('Failed to load:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (n: number) => {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
    return n?.toString() || '0';
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const timeAgo = (dateStr?: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  // Calculate totals across all accounts
  const totals = data?.accounts ? Object.values(data.accounts).reduce((acc, account) => {
    acc.totalViews += account.latest?.total_views || 0;
    acc.views24h += account.latest?.views_24h || 0;
    acc.totalFollowers += account.followers || 0;
    acc.totalPosts += account.recent_posts?.length || 0;
    return acc;
  }, { totalViews: 0, views24h: 0, totalFollowers: 0, totalPosts: 0 }) : { totalViews: 0, views24h: 0, totalFollowers: 0, totalPosts: 0 };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white">
        <div className="max-w-5xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-800 rounded w-48"></div>
            <div className="grid grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-24 bg-gray-800 rounded-xl"></div>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-1">
              {[...Array(9)].map((_, i) => (
                <div key={i} className="aspect-square bg-gray-800 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const accounts = data?.accounts ? Object.entries(data.accounts).sort(
    ([, a], [, b]) => (b.latest?.total_views || 0) - (a.latest?.total_views || 0)
  ) : [];
  
  const currentAccount = selectedAccount ? data?.accounts?.[selectedAccount] : null;
  const posts = currentAccount?.recent_posts || [];
  
  // Sort posts
  const sortedPosts = [...posts].sort((a, b) => {
    if (sortBy === 'views') return (b.views || 0) - (a.views || 0);
    if (sortBy === 'likes') return (b.likes || 0) - (a.likes || 0);
    return 0; // recent - keep original order
  });

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Top Nav */}
      <nav className="sticky top-0 z-50 bg-[#0a0a0a]/95 backdrop-blur border-b border-gray-800/50">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/ig-tracker" className="text-gray-400 hover:text-white transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <h1 className="text-lg font-semibold">Post Performance</h1>
          </div>
          <button 
            onClick={fetchData}
            className="text-sm text-gray-400 hover:text-white transition-colors flex items-center gap-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>
      </nav>

      {/* Summary Stats */}
      <div className="border-b border-gray-800/50 bg-gradient-to-b from-gray-900/50 to-transparent">
        <div className="max-w-5xl mx-auto px-4 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gray-800/30 rounded-2xl p-4 border border-gray-700/30">
              <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">Total Views</p>
              <p className="text-2xl font-bold mt-1">{formatNumber(totals.totalViews)}</p>
            </div>
            <div className="bg-gray-800/30 rounded-2xl p-4 border border-gray-700/30">
              <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">24h Growth</p>
              <p className="text-2xl font-bold mt-1 text-green-400">+{formatNumber(totals.views24h)}</p>
            </div>
            <div className="bg-gray-800/30 rounded-2xl p-4 border border-gray-700/30">
              <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">Followers</p>
              <p className="text-2xl font-bold mt-1">{formatNumber(totals.totalFollowers)}</p>
            </div>
            <div className="bg-gray-800/30 rounded-2xl p-4 border border-gray-700/30">
              <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">Videos Tracked</p>
              <p className="text-2xl font-bold mt-1">{totals.totalPosts}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Account Pills */}
      <div className="border-b border-gray-800/50">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {accounts.map(([username, acc]) => {
              const isSelected = selectedAccount === username;
              const hasGrowth = (acc.latest?.views_24h || 0) > 0;
              return (
                <button
                  key={username}
                  onClick={() => setSelectedAccount(username)}
                  className={`flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium transition-all ${
                    isSelected
                      ? 'bg-white text-black shadow-lg shadow-white/10'
                      : 'bg-gray-800/50 text-gray-300 hover:bg-gray-700/50 border border-gray-700/50'
                  }`}
                >
                  <span>@{username}</span>
                  {hasGrowth && !isSelected && (
                    <span className="text-green-400 text-xs">+{formatNumber(acc.latest?.views_24h || 0)}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected Account Header */}
      {currentAccount && (
        <div className="max-w-5xl mx-auto px-4 py-6">
          <div className="flex items-start gap-5">
            {/* Avatar */}
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 p-0.5">
              <div className="w-full h-full rounded-full bg-[#0a0a0a] flex items-center justify-center text-2xl font-bold">
                {selectedAccount?.charAt(0).toUpperCase()}
              </div>
            </div>
            
            {/* Info */}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <h2 className="text-xl font-semibold">@{selectedAccount}</h2>
                <a
                  href={`https://instagram.com/${selectedAccount}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
                >
                  View Profile →
                </a>
              </div>
              
              <div className="flex flex-wrap gap-6">
                <div>
                  <span className="text-xl font-bold">{currentAccount.posts || posts.length}</span>
                  <span className="text-gray-500 ml-1.5 text-sm">posts</span>
                </div>
                <div>
                  <span className="text-xl font-bold">{formatNumber(currentAccount.followers || 0)}</span>
                  <span className="text-gray-500 ml-1.5 text-sm">followers</span>
                </div>
                <div>
                  <span className="text-xl font-bold">{formatNumber(currentAccount.latest?.total_views || 0)}</span>
                  <span className="text-gray-500 ml-1.5 text-sm">views</span>
                </div>
                {(currentAccount.latest?.views_24h || 0) > 0 && (
                  <div>
                    <span className="text-xl font-bold text-green-400">+{formatNumber(currentAccount.latest?.views_24h || 0)}</span>
                    <span className="text-gray-500 ml-1.5 text-sm">24h</span>
                  </div>
                )}
              </div>
              
              {currentAccount.latest?.last_browser_check && (
                <p className="text-gray-600 text-xs mt-3">
                  Updated {timeAgo(currentAccount.latest.last_browser_check)}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Sort Tabs */}
      {posts.length > 0 && (
        <div className="max-w-5xl mx-auto px-4 mb-4">
          <div className="flex gap-1 bg-gray-800/30 rounded-lg p-1 w-fit">
            {[
              { key: 'views', label: '👁 Views' },
              { key: 'likes', label: '❤️ Likes' },
              { key: 'recent', label: '🕐 Recent' },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setSortBy(key as any)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                  sortBy === key
                    ? 'bg-gray-700 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Posts Grid */}
      <div className="max-w-5xl mx-auto px-4 pb-8">
        {sortedPosts.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-800/50 flex items-center justify-center">
              <svg className="w-10 h-10 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="text-gray-400 font-medium">No videos tracked yet</p>
            <p className="text-gray-600 text-sm mt-1">Videos will appear here after the tracker runs</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-1 md:gap-2">
            {sortedPosts.map((post, index) => (
              <div
                key={post.id}
                onClick={() => setSelectedPost(post)}
                className="aspect-square relative cursor-pointer group rounded-lg overflow-hidden bg-gray-900"
              >
                {/* Thumbnail */}
                {post.thumbnail ? (
                  <img
                    src={`/api/ig-tracker/thumbnail/${encodeURIComponent(post.thumbnail.split('/').pop() || '')}`}
                    alt=""
                    className="w-full h-full object-cover transition-transform group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900">
                    <span className="text-4xl opacity-50">{post.type === 'video' ? '🎬' : '📷'}</span>
                  </div>
                )}
                
                {/* Rank badge for top 3 */}
                {sortBy === 'views' && index < 3 && (
                  <div className={`absolute top-2 left-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    index === 0 ? 'bg-yellow-500 text-black' :
                    index === 1 ? 'bg-gray-300 text-black' :
                    'bg-amber-700 text-white'
                  }`}>
                    {index + 1}
                  </div>
                )}
                
                {/* Video indicator */}
                {post.type === 'video' && (
                  <div className="absolute top-2 right-2">
                    <svg className="w-5 h-5 text-white drop-shadow-lg" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z"/>
                    </svg>
                  </div>
                )}
                
                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-6">
                  <div className="text-center">
                    <p className="text-white font-bold text-lg">{formatNumber(post.views || 0)}</p>
                    <p className="text-gray-300 text-xs">views</p>
                  </div>
                  <div className="text-center">
                    <p className="text-white font-bold text-lg">{formatNumber(post.likes || 0)}</p>
                    <p className="text-gray-300 text-xs">likes</p>
                  </div>
                </div>
                
                {/* Bottom stats bar */}
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-2 pt-6">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-white font-medium">👁 {formatNumber(post.views || 0)}</span>
                    <span className="text-gray-400">{post.posted_at ? formatDate(post.posted_at) : `❤️ ${formatNumber(post.likes || 0)}`}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Post Detail Modal */}
      {selectedPost && (
        <div 
          className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedPost(null)}
        >
          <div 
            className="bg-[#1a1a1a] rounded-2xl max-w-md w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Post media */}
            <div className="aspect-square relative bg-black">
              {selectedPost.thumbnail ? (
                <img
                  src={`/api/ig-tracker/thumbnail/${encodeURIComponent(selectedPost.thumbnail.split('/').pop() || '')}`}
                  alt=""
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-6xl">{selectedPost.type === 'video' ? '🎬' : '📷'}</span>
                </div>
              )}
              
              {/* Close button */}
              <button
                onClick={() => setSelectedPost(null)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center text-white hover:bg-black/70 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            {/* Stats */}
            <div className="p-5">
              <div className="flex gap-8 mb-5">
                <div>
                  <p className="text-3xl font-bold">{formatNumber(selectedPost.views || 0)}</p>
                  <p className="text-gray-500 text-sm">views</p>
                </div>
                <div>
                  <p className="text-3xl font-bold">{formatNumber(selectedPost.likes || 0)}</p>
                  <p className="text-gray-500 text-sm">likes</p>
                </div>
                {(selectedPost.comments || 0) > 0 && (
                  <div>
                    <p className="text-3xl font-bold">{selectedPost.comments}</p>
                    <p className="text-gray-500 text-sm">comments</p>
                  </div>
                )}
              </div>
              
              {/* Caption */}
              {selectedPost.caption && (
                <p className="text-gray-300 text-sm mb-4 line-clamp-3">{selectedPost.caption}</p>
              )}
              
              {/* Posted date */}
              {selectedPost.posted_at && (
                <p className="text-gray-600 text-xs mb-5">
                  Posted {formatDate(selectedPost.posted_at)}
                </p>
              )}
              
              {/* Action button */}
              <a
                href={selectedPost.url || `https://instagram.com/p/${selectedPost.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white text-center py-3 rounded-xl font-semibold hover:opacity-90 transition-opacity"
              >
                View on Instagram
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      {data?.last_updated && (
        <div className="max-w-5xl mx-auto px-4 py-4 text-center border-t border-gray-800/50">
          <p className="text-gray-600 text-xs">
            Last synced {timeAgo(data.last_updated)}
          </p>
        </div>
      )}
    </div>
  );
}
