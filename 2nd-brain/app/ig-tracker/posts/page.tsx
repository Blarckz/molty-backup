'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/app/components/ui';
import { Eye, Heart, MessageCircle, Film, RefreshCw, X, ExternalLink, TrendingUp, Users } from 'lucide-react';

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
  return `${Math.floor(diffHours / 24)}d ago`;
};

export default function PostsGridPage() {
  const [data, setData] = useState<TrackerData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [sortBy, setSortBy] = useState<'views' | 'recent' | 'likes'>('views');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/ig-tracker/posts');
      const json = await res.json();
      setData(json);

      if (json.accounts) {
        const sorted = Object.entries(json.accounts)
          .filter(([, acc]: [string, any]) => acc.recent_posts?.length > 0)
          .sort(([, a]: [string, any], [, b]: [string, any]) =>
            (b.latest?.total_views || 0) - (a.latest?.total_views || 0)
          );
        if (sorted.length > 0) setSelectedAccount(sorted[0][0]);
      }
    } catch (err) { console.error('Failed to load:', err); }
    finally { setLoading(false); }
  };

  const totals = data?.accounts ? Object.values(data.accounts).reduce((acc, account) => {
    acc.totalViews += account.latest?.total_views || 0;
    acc.views24h += account.latest?.views_24h || 0;
    acc.totalFollowers += account.followers || 0;
    acc.totalPosts += account.recent_posts?.length || 0;
    return acc;
  }, { totalViews: 0, views24h: 0, totalFollowers: 0, totalPosts: 0 }) : { totalViews: 0, views24h: 0, totalFollowers: 0, totalPosts: 0 };

  if (loading) {
    return (
      <DashboardLayout title="Post Performance" subtitle="Loading...">
        <div className="flex items-center justify-center h-[60vh]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-gray-500">Loading posts…</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const accounts = data?.accounts ? Object.entries(data.accounts).sort(
    ([, a], [, b]) => (b.latest?.total_views || 0) - (a.latest?.total_views || 0)
  ) : [];

  const currentAccount = selectedAccount ? data?.accounts?.[selectedAccount] : null;
  const posts = currentAccount?.recent_posts || [];

  const sortedPosts = [...posts].sort((a, b) => {
    if (sortBy === 'views') return (b.views || 0) - (a.views || 0);
    if (sortBy === 'likes') return (b.likes || 0) - (a.likes || 0);
    return 0;
  });

  return (
    <DashboardLayout title="Post Performance" subtitle={data?.last_updated ? `Updated ${timeAgo(data.last_updated)}` : undefined}>
      {/* Action Bar */}
      <div className="flex items-center justify-between mb-6 animate-fade-in-up">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/20 flex items-center justify-center">
            <Film size={18} className="text-purple-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Post Performance</h2>
            <p className="text-xs text-gray-500">{totals.totalPosts} videos tracked across {accounts.length} accounts</p>
          </div>
        </div>
        <button
          onClick={fetchData}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white text-sm font-medium transition-all duration-200 shadow-lg shadow-purple-500/20"
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 stagger animate-fade-in-up" style={{ animationDelay: '80ms' }}>
        <div className="glass p-4">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-gray-500 font-bold mb-2">
            <Eye size={12} /> Total Views
          </div>
          <p className="text-2xl font-bold text-purple-400">{formatNumber(totals.totalViews)}</p>
        </div>
        <div className="glass p-4">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-gray-500 font-bold mb-2">
            <TrendingUp size={12} /> 24h Growth
          </div>
          <p className="text-2xl font-bold text-green-400">+{formatNumber(totals.views24h)}</p>
        </div>
        <div className="glass p-4">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-gray-500 font-bold mb-2">
            <Users size={12} /> Followers
          </div>
          <p className="text-2xl font-bold text-white">{formatNumber(totals.totalFollowers)}</p>
        </div>
        <div className="glass p-4">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-gray-500 font-bold mb-2">
            <Film size={12} /> Videos Tracked
          </div>
          <p className="text-2xl font-bold text-white">{totals.totalPosts}</p>
        </div>
      </div>

      {/* Account Pills */}
      <div className="mb-6 animate-fade-in-up" style={{ animationDelay: '160ms' }}>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {accounts.map(([username, acc]) => {
            const isSelected = selectedAccount === username;
            const hasGrowth = (acc.latest?.views_24h || 0) > 0;
            return (
              <button
                key={username}
                onClick={() => setSelectedAccount(username)}
                className={`flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isSelected
                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30 shadow-lg shadow-purple-500/10'
                    : 'bg-[#12102a]/60 text-gray-400 border border-[#2a2a4e]/30 hover:text-white hover:border-[#2a2a4e]/60'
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

      {/* Selected Account Header */}
      {currentAccount && (
        <div className="glass-static p-5 mb-6 animate-fade-in-up" style={{ animationDelay: '240ms' }}>
          <div className="flex items-start gap-5">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 p-0.5 flex-shrink-0">
              <div className="w-full h-full rounded-[10px] bg-[#0f0a1a] flex items-center justify-center text-xl font-bold text-white">
                {selectedAccount?.charAt(0).toUpperCase()}
              </div>
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <h2 className="text-xl font-bold text-white">@{selectedAccount}</h2>
                <a
                  href={`https://instagram.com/${selectedAccount}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-1"
                >
                  <ExternalLink size={12} /> View Profile
                </a>
              </div>

              <div className="flex flex-wrap gap-6">
                <div>
                  <span className="text-xl font-bold text-white">{currentAccount.posts || posts.length}</span>
                  <span className="text-gray-500 ml-1.5 text-sm">posts</span>
                </div>
                <div>
                  <span className="text-xl font-bold text-white">{formatNumber(currentAccount.followers || 0)}</span>
                  <span className="text-gray-500 ml-1.5 text-sm">followers</span>
                </div>
                <div>
                  <span className="text-xl font-bold text-purple-400">{formatNumber(currentAccount.latest?.total_views || 0)}</span>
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
                <p className="text-gray-600 text-xs mt-3">Updated {timeAgo(currentAccount.latest.last_browser_check)}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Sort Tabs */}
      {posts.length > 0 && (
        <div className="mb-4 animate-fade-in-up" style={{ animationDelay: '320ms' }}>
          <div className="flex gap-1.5 w-fit">
            {[
              { key: 'views', label: '👁 Views' },
              { key: 'likes', label: '❤️ Likes' },
              { key: 'recent', label: '🕐 Recent' },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setSortBy(key as 'views' | 'likes' | 'recent')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                  sortBy === key
                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                    : 'bg-[#12102a]/40 text-gray-600 border border-[#2a2a4e]/20 hover:text-gray-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Posts Grid */}
      <div className="animate-fade-in-up" style={{ animationDelay: '400ms' }}>
        {sortedPosts.length === 0 ? (
          <div className="text-center py-16 animate-fade-in">
            <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-[#12102a] border border-[#2a2a4e]/30 flex items-center justify-center">
              <Film size={32} className="text-gray-600" />
            </div>
            <p className="text-gray-400 font-medium">No videos tracked yet</p>
            <p className="text-gray-600 text-sm mt-1">Videos will appear here after the tracker runs</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-1.5 md:gap-2.5">
            {sortedPosts.map((post, index) => (
              <div
                key={post.id}
                onClick={() => setSelectedPost(post)}
                className="aspect-square relative cursor-pointer group rounded-xl overflow-hidden bg-[#12102a] border border-[#2a2a4e]/30 hover:border-purple-500/30 transition-all duration-300"
              >
                {post.thumbnail ? (
                  <img
                    src={`/api/ig-tracker/thumbnail/${encodeURIComponent(post.thumbnail.split('/').pop() || '')}`}
                    alt=""
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#12102a] to-[#1a1a2e]">
                    <span className="text-4xl opacity-50">{post.type === 'video' ? '🎬' : '📷'}</span>
                  </div>
                )}

                {sortBy === 'views' && index < 3 && (
                  <div className={`absolute top-2 left-2 w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold shadow-lg ${
                    index === 0 ? 'bg-gradient-to-br from-yellow-400 to-yellow-600 text-black' :
                    index === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-black' :
                    'bg-gradient-to-br from-amber-600 to-amber-800 text-white'
                  }`}>
                    {index + 1}
                  </div>
                )}

                {post.type === 'video' && (
                  <div className="absolute top-2 right-2">
                    <svg className="w-5 h-5 text-white drop-shadow-lg" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z"/>
                    </svg>
                  </div>
                )}

                <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-6">
                  <div className="text-center">
                    <p className="text-white font-bold text-lg">{formatNumber(post.views || 0)}</p>
                    <p className="text-gray-300 text-xs">views</p>
                  </div>
                  <div className="text-center">
                    <p className="text-white font-bold text-lg">{formatNumber(post.likes || 0)}</p>
                    <p className="text-gray-300 text-xs">likes</p>
                  </div>
                </div>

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
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setSelectedPost(null)}
        >
          <div
            className="glass-static max-w-md w-full overflow-hidden shadow-2xl shadow-purple-500/10"
            onClick={(e) => e.stopPropagation()}
          >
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

              <button
                onClick={() => setSelectedPost(null)}
                className="absolute top-4 right-4 w-8 h-8 rounded-xl bg-black/50 border border-white/10 flex items-center justify-center text-white hover:bg-black/70 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-5">
              <div className="flex gap-8 mb-5">
                <div>
                  <p className="text-3xl font-bold text-purple-400">{formatNumber(selectedPost.views || 0)}</p>
                  <p className="text-[10px] uppercase tracking-wider text-gray-600 mt-0.5">Views</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-white">{formatNumber(selectedPost.likes || 0)}</p>
                  <p className="text-[10px] uppercase tracking-wider text-gray-600 mt-0.5">Likes</p>
                </div>
                {(selectedPost.comments || 0) > 0 && (
                  <div>
                    <p className="text-3xl font-bold text-white">{selectedPost.comments}</p>
                    <p className="text-[10px] uppercase tracking-wider text-gray-600 mt-0.5">Comments</p>
                  </div>
                )}
              </div>

              {selectedPost.caption && (
                <p className="text-gray-300 text-sm mb-4 line-clamp-3">{selectedPost.caption}</p>
              )}

              {selectedPost.posted_at && (
                <p className="text-gray-600 text-xs mb-5">Posted {formatDate(selectedPost.posted_at)}</p>
              )}

              <a
                href={selectedPost.url || `https://instagram.com/p/${selectedPost.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white text-center py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg shadow-purple-500/20"
              >
                View on Instagram
              </a>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
