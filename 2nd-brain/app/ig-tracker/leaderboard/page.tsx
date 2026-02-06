'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/app/components/ui';
import { Trophy, Eye, Heart, BarChart3, RefreshCw, Crown, Flame, Film } from 'lucide-react';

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

const formatNumber = (n: number) => {
  if (!n) return '0';
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return n.toString();
};

export default function LeaderboardPage() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'views' | 'likes' | 'engagement'>('views');
  const [timeFilter, setTimeFilter] = useState<'all' | '24h' | '7d'>('all');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/ig-tracker/leaderboard');
      const json = await res.json();
      setVideos(json.videos || []);
    } catch (err) { console.error('Failed to load:', err); }
    finally { setLoading(false); }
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
      <DashboardLayout title="Leaderboard" subtitle="Loading...">
        <div className="flex items-center justify-center h-[60vh]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-gray-500">Loading leaderboard…</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Leaderboard" subtitle={`${videos.length} videos ranked`}>
      {/* Action Bar */}
      <div className="flex items-center justify-between mb-6 animate-fade-in-up">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border border-yellow-500/20 flex items-center justify-center">
            <Trophy size={18} className="text-yellow-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Content Leaderboard</h2>
            <p className="text-xs text-gray-500">Ranking your best performing content</p>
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

      {/* Top Performer Hero */}
      {topVideo && (
        <div className="glass-glow overflow-hidden mb-6 animate-fade-in-up !border-yellow-500/20" style={{ animationDelay: '80ms' }}>
          <div className="bg-gradient-to-br from-yellow-500/10 via-orange-500/5 to-transparent p-6">
            <div className="flex items-center gap-2 mb-4">
              <Crown size={18} className="text-yellow-400" />
              <span className="text-[10px] text-yellow-400 font-bold uppercase tracking-[0.15em]">Top Performer</span>
            </div>

            <div className="flex gap-6">
              <div className="w-32 h-32 rounded-xl overflow-hidden bg-[#12102a] border border-[#2a2a4e]/30 flex-shrink-0">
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
                  className="text-gray-400 hover:text-purple-300 text-sm transition-colors"
                >
                  @{topVideo.username}
                </a>

                <div className="flex gap-6 mt-2">
                  <div>
                    <p className="text-4xl font-bold text-yellow-400">{formatNumber(topVideo.views)}</p>
                    <p className="text-[10px] uppercase tracking-wider text-gray-600 mt-0.5">Views</p>
                  </div>
                  <div>
                    <p className="text-4xl font-bold text-white">{formatNumber(topVideo.likes)}</p>
                    <p className="text-[10px] uppercase tracking-wider text-gray-600 mt-0.5">Likes</p>
                  </div>
                </div>

                {topVideo.caption && (
                  <p className="text-gray-500 text-sm mt-3 line-clamp-2">{topVideo.caption}</p>
                )}

                <a
                  href={topVideo.url || `https://instagram.com/p/${topVideo.id}`}
                  target="_blank"
                  className="inline-block mt-3 text-yellow-400 hover:text-yellow-300 text-sm font-medium transition-colors"
                >
                  View on Instagram →
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats Summary */}
      <div className="grid grid-cols-3 gap-3 mb-6 animate-fade-in-up" style={{ animationDelay: '160ms' }}>
        <div className="glass p-4">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-gray-500 font-bold mb-2">
            <Film size={12} /> Total Videos
          </div>
          <p className="text-2xl font-bold text-white">{videos.length}</p>
        </div>
        <div className="glass p-4">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-gray-500 font-bold mb-2">
            <Eye size={12} /> Total Views
          </div>
          <p className="text-2xl font-bold text-purple-400">{formatNumber(totalViews)}</p>
        </div>
        <div className="glass p-4">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-gray-500 font-bold mb-2">
            <BarChart3 size={12} /> Avg Views
          </div>
          <p className="text-2xl font-bold text-white">{formatNumber(avgViews)}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6 animate-fade-in-up" style={{ animationDelay: '240ms' }}>
        <div className="flex gap-1.5">
          {[
            { key: 'views', label: '👁 Views' },
            { key: 'likes', label: '❤️ Likes' },
            { key: 'engagement', label: '📊 Engagement' },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setSortBy(key as 'views' | 'likes' | 'engagement')}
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
        <div className="flex gap-1.5">
          {[
            { key: 'all', label: 'All Time' },
            { key: '7d', label: 'Last 7 Days' },
            { key: '24h', label: 'Last 24h' },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setTimeFilter(key as 'all' | '7d' | '24h')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                timeFilter === key
                  ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                  : 'bg-[#12102a]/40 text-gray-600 border border-[#2a2a4e]/20 hover:text-gray-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Leaderboard */}
      <div className="space-y-2 stagger animate-fade-in-up" style={{ animationDelay: '320ms' }}>
        {sortedVideos.map((video, index) => {
          const isTop3 = index < 3;
          const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : null;

          return (
            <div
              key={`${video.username}-${video.id}`}
              className={`glass overflow-hidden transition-all duration-300 ${
                isTop3 ? '!border-purple-500/20' : ''
              }`}
            >
              <div className="flex items-center gap-4 p-3.5">
                {/* Rank */}
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm border ${
                  index === 0 ? 'bg-yellow-500/15 text-yellow-400 border-yellow-500/20' :
                  index === 1 ? 'bg-gray-400/15 text-gray-300 border-gray-400/20' :
                  index === 2 ? 'bg-orange-600/15 text-orange-400 border-orange-500/20' :
                  'bg-[#12102a] text-gray-600 border-[#2a2a4e]/30'
                }`}>
                  {medal || index + 1}
                </div>

                {/* Thumbnail */}
                <div className="w-14 h-14 rounded-lg overflow-hidden bg-[#12102a] border border-[#2a2a4e]/30 flex-shrink-0">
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
                    className="text-sm font-medium text-white hover:text-purple-300 transition-colors block truncate"
                  >
                    {video.caption ? video.caption.slice(0, 50) + (video.caption.length > 50 ? '...' : '') : video.id}
                  </a>
                  <p className="text-gray-600 text-xs">@{video.username}</p>
                </div>

                {/* Stats */}
                <div className="flex gap-5 text-right">
                  <div>
                    <p className={`font-bold ${sortBy === 'views' ? 'text-purple-400' : 'text-white'}`}>
                      {formatNumber(video.views)}
                    </p>
                    <p className="text-[10px] uppercase tracking-wider text-gray-600">Views</p>
                  </div>
                  <div>
                    <p className={`font-bold ${sortBy === 'likes' ? 'text-pink-400' : 'text-white'}`}>
                      {formatNumber(video.likes)}
                    </p>
                    <p className="text-[10px] uppercase tracking-wider text-gray-600">Likes</p>
                  </div>
                  <div className="hidden md:block">
                    <p className={`font-bold ${sortBy === 'engagement' ? 'text-green-400' : 'text-white'}`}>
                      {video.engagement?.toFixed(1) || 0}%
                    </p>
                    <p className="text-[10px] uppercase tracking-wider text-gray-600">Eng</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {sortedVideos.length === 0 && (
        <div className="text-center py-16 text-gray-500 animate-fade-in">
          <p className="text-4xl mb-4">📹</p>
          <p className="text-gray-400">No videos found for this filter</p>
        </div>
      )}
    </DashboardLayout>
  );
}
