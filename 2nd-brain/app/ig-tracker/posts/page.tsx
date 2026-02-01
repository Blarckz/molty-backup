'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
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

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Load directly from data file via API
      const res = await fetch('/api/ig-tracker/posts');
      const json = await res.json();
      setData(json);
      
      // Auto-select first account with posts
      if (json.accounts) {
        const firstWithPosts = Object.entries(json.accounts).find(
          ([, acc]: [string, Account]) => acc.recent_posts && acc.recent_posts.length > 0
        );
        if (firstWithPosts) {
          setSelectedAccount(firstWithPosts[0]);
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
    return n.toString();
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white p-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-xl font-bold mb-4">📊 Post Performance</h1>
          <div className="animate-pulse">Loading...</div>
        </div>
      </div>
    );
  }

  const accounts = data?.accounts ? Object.entries(data.accounts) : [];
  const currentAccount = selectedAccount && data?.accounts?.[selectedAccount];
  const posts = currentAccount?.recent_posts || [];

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="sticky top-0 bg-black/95 backdrop-blur border-b border-gray-800 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <Link href="/ig-tracker" className="text-gray-400 hover:text-white">
              ← Back
            </Link>
            <h1 className="text-lg font-semibold">Post Performance</h1>
            <button onClick={fetchData} className="text-blue-400 text-sm">
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Account Selector - Horizontal scroll */}
      <div className="border-b border-gray-800">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {accounts.map(([username, acc]) => (
              <button
                key={username}
                onClick={() => setSelectedAccount(username)}
                className={`flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-full text-sm transition-colors ${
                  selectedAccount === username
                    ? 'bg-white text-black'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                <span className="font-medium">@{username}</span>
                <span className="text-xs opacity-70">
                  {acc.recent_posts?.length || 0} posts
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Account Header (like IG profile) */}
      {currentAccount && (
        <div className="max-w-4xl mx-auto px-4 py-6 border-b border-gray-800">
          <div className="flex items-center gap-6">
            {/* Avatar placeholder */}
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-2xl font-bold">
              {selectedAccount?.charAt(0).toUpperCase()}
            </div>
            
            <div className="flex-1">
              <h2 className="text-xl font-semibold mb-2">@{selectedAccount}</h2>
              <div className="flex gap-6 text-sm">
                <div>
                  <span className="font-bold">{currentAccount.posts || 0}</span>
                  <span className="text-gray-400 ml-1">posts</span>
                </div>
                <div>
                  <span className="font-bold">{formatNumber(currentAccount.followers || 0)}</span>
                  <span className="text-gray-400 ml-1">followers</span>
                </div>
                <div>
                  <span className="font-bold">{formatNumber(currentAccount.latest?.total_views || posts.reduce((sum, p) => sum + (p.views || 0), 0))}</span>
                  <span className="text-gray-400 ml-1">total views</span>
                </div>
                {(currentAccount.latest?.views_24h || 0) > 0 && (
                  <div>
                    <span className="font-bold text-green-400">+{formatNumber(currentAccount.latest?.views_24h || 0)}</span>
                    <span className="text-gray-400 ml-1">24h</span>
                  </div>
                )}
              </div>
            </div>
            
            <a
              href={`https://instagram.com/${selectedAccount}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded-lg text-sm font-medium"
            >
              View on IG
            </a>
          </div>
        </div>
      )}

      {/* Posts Grid - 3 columns */}
      <div className="max-w-4xl mx-auto px-1">
        {posts.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p className="text-4xl mb-4">📷</p>
            <p>No posts tracked yet</p>
            <p className="text-sm mt-2">Run the tracker to capture post data</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-1">
            {posts.map((post) => (
              <div
                key={post.id}
                onClick={() => setSelectedPost(post)}
                className="aspect-square bg-gray-900 relative cursor-pointer group overflow-hidden"
              >
                {/* Thumbnail or placeholder */}
                {post.thumbnail ? (
                  <img
                    src={`/api/ig-tracker/thumbnail/${encodeURIComponent(post.thumbnail.split('/').pop() || '')}`}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900">
                    <span className="text-4xl">{post.type === 'video' ? '🎬' : '📷'}</span>
                  </div>
                )}
                
                {/* Video indicator */}
                {post.type === 'video' && (
                  <div className="absolute top-2 right-2">
                    <svg className="w-6 h-6 text-white drop-shadow-lg" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z"/>
                    </svg>
                  </div>
                )}
                
                {/* Hover overlay with stats */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-6">
                  <div className="text-center">
                    <div className="flex items-center gap-1">
                      <span className="text-white font-bold">{formatNumber(post.views || 0)}</span>
                    </div>
                    <div className="text-xs text-gray-300">👁 views</div>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center gap-1">
                      <span className="text-white font-bold">{formatNumber(post.likes || 0)}</span>
                    </div>
                    <div className="text-xs text-gray-300">❤️ likes</div>
                  </div>
                </div>
                
                {/* Views badge (always visible) */}
                <div className="absolute bottom-2 left-2 bg-black/70 px-2 py-1 rounded text-xs font-medium">
                  👁 {formatNumber(post.views || 0)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Post Detail Modal */}
      {selectedPost && (
        <div 
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedPost(null)}
        >
          <div 
            className="bg-gray-900 rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Post image/video placeholder */}
            <div className="aspect-square bg-gray-800 relative">
              {selectedPost.thumbnail ? (
                <img
                  src={`/api/ig-tracker/thumbnail/${encodeURIComponent(selectedPost.thumbnail.split('/').pop() || '')}`}
                  alt=""
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-6xl">{selectedPost.type === 'video' ? '🎬' : '📷'}</span>
                </div>
              )}
            </div>
            
            {/* Stats */}
            <div className="p-4">
              <div className="flex gap-6 mb-4">
                <div>
                  <p className="text-2xl font-bold">{formatNumber(selectedPost.views || 0)}</p>
                  <p className="text-gray-400 text-sm">views</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{formatNumber(selectedPost.likes || 0)}</p>
                  <p className="text-gray-400 text-sm">likes</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{selectedPost.comments || 0}</p>
                  <p className="text-gray-400 text-sm">comments</p>
                </div>
              </div>
              
              {/* Caption */}
              {selectedPost.caption && (
                <p className="text-gray-300 text-sm mb-4">{selectedPost.caption}</p>
              )}
              
              {/* Posted date */}
              {selectedPost.posted_at && (
                <p className="text-gray-500 text-xs mb-4">
                  Posted {formatDate(selectedPost.posted_at)}
                </p>
              )}
              
              {/* Actions */}
              <div className="flex gap-3">
                {selectedPost.url && (
                  <a
                    href={selectedPost.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-blue-500 hover:bg-blue-600 text-center py-2 rounded-lg font-medium"
                  >
                    View on Instagram
                  </a>
                )}
                <button
                  onClick={() => setSelectedPost(null)}
                  className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      {data?.last_updated && (
        <div className="max-w-4xl mx-auto px-4 py-6 text-center text-gray-500 text-xs">
          Last updated: {new Date(data.last_updated).toLocaleString()}
        </div>
      )}
    </div>
  );
}
