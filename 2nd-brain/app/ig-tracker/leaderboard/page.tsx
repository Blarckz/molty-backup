'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Video {
  id: string;
  username: string;
  views: number;
  likes: number;
  comments: number;
  caption?: string;
  url?: string;
  thumbnail?: string;
  posted_at?: string;
  engagement: number;
}

export default function LeaderboardPage() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'views' | 'likes' | 'engagement'>('views');
  const [timeFilter, setTimeFilter] = useState<'all' | '24h' | '7d'>('all');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/ig-tracker/leaderboard');
      const json = await res.json();
      setVideos(json.videos || []);
    } catch (err) {
      console.error('Failed to load:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (n: number) => {
    if (!n) return '0';
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
    return n.toString();
  };

  const sortedVideos = [...videos]
    .filter(v => {
      if (timeFilter === 'all') return true;
      if (!v.posted_at) return false;
      const posted = new Date(v.posted_at);
      const now = new Date();
      const diffHours = (now.getTime() - posted.getTime()) / (1000 * 60 * 60);
      if (timeFilter === '24h') return diffHours <= 24;
      if (timeFilter === '7d') return diffHours <= 168;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'views') return (b.views || 0) - (a.views || 0);
      if (sortBy === 'likes') return (b.likes || 0) - (a.likes || 0);
      if (sortBy === 'engagement') return (b.engagement || 0) - (a.engagement || 0);
      return 0;
    });

  const topVideo = sortedVideos[0];
  const totalViews = videos.reduce((sum, v) => sum + (v.views || 0), 0);
  const avgViews = videos.length > 0 ? Math.round(totalViews / videos.length) : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white p-6">
        <div className="max-w-4xl mx-auto animate-pulse space-y-4">
          <div className="h-8 bg-gray-800 rounded w-48"></div>
          <div className="h-64 bg-gray-800 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-[#0a0a0a]/95 backdrop-blur border-b border-gray-800/50">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/ig-tracker" className="text-gray-400 hover:text-white">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <h1 className="text-lg font-semibold">🏆 Content Leaderboard</h1>
          </div>
          <button onClick={fetchData} className="text-gray-400 hover:text-white text-sm">
            Refresh
          </button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Top Performer Hero */}
        {topVideo && (
          <div className="bg-gradient-to-br from-yellow-500/20 via-orange-500/10 to-red-500/20 border border-yellow-500/30 rounded-2xl p-6 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">👑</span>
              <span className="text-yellow-400 font-semibold">TOP PERFORMER</span>
            </div>
            
            <div className="flex gap-6">
              {/* Thumbnail */}
              <div className="w-32 h-32 rounded-xl overflow-hidden bg-gray-800 flex-shrink-0">
                {topVideo.thumbnail ? (
                  <img
                    src={`/api/ig-tracker/thumbnail/${encodeURIComponent(topVideo.thumbnail.split('/').pop() || '')}`}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-4xl">🎬</div>
                )}
              </div>
              
              <div className="flex-1">
                <a
                  href={`https://instagram.com/${topVideo.username}`}
                  target="_blank"
                  className="text-gray-400 hover:text-white text-sm"
                >
                  @{topVideo.username}
                </a>
                
                <div className="flex gap-6 mt-2">
                  <div>
                    <p className="text-4xl font-bold text-yellow-400">{formatNumber(topVideo.views)}</p>
                    <p className="text-gray-400 text-sm">views</p>
                  </div>
                  <div>
                    <p className="text-4xl font-bold">{formatNumber(topVideo.likes)}</p>
                    <p className="text-gray-400 text-sm">likes</p>
                  </div>
                </div>
                
                {topVideo.caption && (
                  <p className="text-gray-400 text-sm mt-3 line-clamp-2">{topVideo.caption}</p>
                )}
                
                <a
                  href={topVideo.url || `https://instagram.com/p/${topVideo.id}`}
                  target="_blank"
                  className="inline-block mt-3 text-yellow-400 hover:text-yellow-300 text-sm font-medium"
                >
                  View on Instagram →
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Stats Summary */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-gray-800/30 rounded-xl p-4 border border-gray-700/30">
            <p className="text-gray-500 text-xs uppercase">Total Videos</p>
            <p className="text-2xl font-bold">{videos.length}</p>
          </div>
          <div className="bg-gray-800/30 rounded-xl p-4 border border-gray-700/30">
            <p className="text-gray-500 text-xs uppercase">Total Views</p>
            <p className="text-2xl font-bold">{formatNumber(totalViews)}</p>
          </div>
          <div className="bg-gray-800/30 rounded-xl p-4 border border-gray-700/30">
            <p className="text-gray-500 text-xs uppercase">Avg Views</p>
            <p className="text-2xl font-bold">{formatNumber(avgViews)}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex gap-1 bg-gray-800/30 rounded-lg p-1">
            {[
              { key: 'views', label: '👁 Views' },
              { key: 'likes', label: '❤️ Likes' },
              { key: 'engagement', label: '📊 Engagement' },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setSortBy(key as any)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                  sortBy === key ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex gap-1 bg-gray-800/30 rounded-lg p-1">
            {[
              { key: 'all', label: 'All Time' },
              { key: '7d', label: 'Last 7 Days' },
              { key: '24h', label: 'Last 24h' },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setTimeFilter(key as any)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                  timeFilter === key ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Leaderboard */}
        <div className="space-y-2">
          {sortedVideos.map((video, index) => {
            const isTop3 = index < 3;
            const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : null;
            
            return (
              <div
                key={`${video.username}-${video.id}`}
                className={`flex items-center gap-4 p-3 rounded-xl transition-colors ${
                  isTop3 ? 'bg-gray-800/50' : 'bg-gray-800/20 hover:bg-gray-800/40'
                }`}
              >
                {/* Rank */}
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                  index === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                  index === 1 ? 'bg-gray-400/20 text-gray-300' :
                  index === 2 ? 'bg-orange-600/20 text-orange-400' :
                  'bg-gray-800 text-gray-500'
                }`}>
                  {medal || index + 1}
                </div>

                {/* Thumbnail */}
                <div className="w-14 h-14 rounded-lg overflow-hidden bg-gray-800 flex-shrink-0">
                  {video.thumbnail ? (
                    <img
                      src={`/api/ig-tracker/thumbnail/${encodeURIComponent(video.thumbnail.split('/').pop() || '')}`}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl opacity-50">🎬</div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <a
                    href={video.url || `https://instagram.com/p/${video.id}`}
                    target="_blank"
                    className="text-sm font-medium hover:underline block truncate"
                  >
                    {video.caption ? video.caption.slice(0, 50) + (video.caption.length > 50 ? '...' : '') : video.id}
                  </a>
                  <p className="text-gray-500 text-xs">@{video.username}</p>
                </div>

                {/* Stats */}
                <div className="flex gap-4 text-right">
                  <div>
                    <p className={`font-bold ${sortBy === 'views' ? 'text-blue-400' : ''}`}>
                      {formatNumber(video.views)}
                    </p>
                    <p className="text-gray-500 text-xs">views</p>
                  </div>
                  <div>
                    <p className={`font-bold ${sortBy === 'likes' ? 'text-pink-400' : ''}`}>
                      {formatNumber(video.likes)}
                    </p>
                    <p className="text-gray-500 text-xs">likes</p>
                  </div>
                  <div className="hidden md:block">
                    <p className={`font-bold ${sortBy === 'engagement' ? 'text-green-400' : ''}`}>
                      {video.engagement?.toFixed(1) || 0}%
                    </p>
                    <p className="text-gray-500 text-xs">eng</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {sortedVideos.length === 0 && (
          <div className="text-center py-16 text-gray-500">
            <p className="text-4xl mb-4">📹</p>
            <p>No videos found for this filter</p>
          </div>
        )}
      </div>
    </div>
  );
}
