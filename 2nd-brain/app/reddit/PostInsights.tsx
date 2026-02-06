'use client';

import { useState } from 'react';
import { Clock, TrendingUp, MessageCircle, Award, ThumbsUp } from 'lucide-react';

type Post = {
  date: string;
  account: string;
  subreddit: string;
  redditUrl: string;
  score: number;
  status: string;
  title?: string;
  commentCount?: number;
  category?: string;
};

export default function PostInsights({ 
  posts,
  title = 'Post Performance',
}: { 
  posts: Post[];
  title?: string;
}) {
  const [filter, setFilter] = useState<'all' | 'high' | 'low'>('all');
  const [sortBy, setSortBy] = useState<'date' | 'score' | 'comments'>('score');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  
  // Calculate best posting times
  const postsByHour: Record<number, { count: number; avgScore: number; totalScore: number }> = {};
  
  posts.forEach(post => {
    try {
      const date = new Date(post.date);
      const hour = date.getHours();
      
      if (!postsByHour[hour]) {
        postsByHour[hour] = { count: 0, avgScore: 0, totalScore: 0 };
      }
      
      postsByHour[hour].count++;
      postsByHour[hour].totalScore += post.score;
      postsByHour[hour].avgScore = postsByHour[hour].totalScore / postsByHour[hour].count;
    } catch (err) {
      // Skip invalid dates
    }
  });
  
  // Find best posting times (top 3 by avg score, min 2 posts)
  const bestTimes = Object.entries(postsByHour)
    .filter(([_, data]) => data.count >= 2)
    .sort((a, b) => b[1].avgScore - a[1].avgScore)
    .slice(0, 3)
    .map(([hour, data]) => ({
      hour: Number(hour),
      avgScore: data.avgScore,
      count: data.count,
    }));
    
  // Find best subreddits (top 3 by avg score, min 2 posts)
  const subStats: Record<string, { count: number; avgScore: number; totalScore: number }> = {};
  
  posts.forEach(post => {
    const sub = post.subreddit;
    
    if (!subStats[sub]) {
      subStats[sub] = { count: 0, avgScore: 0, totalScore: 0 };
    }
    
    subStats[sub].count++;
    subStats[sub].totalScore += post.score;
    subStats[sub].avgScore = subStats[sub].totalScore / subStats[sub].count;
  });
  
  const bestSubs = Object.entries(subStats)
    .filter(([_, data]) => data.count >= 2)
    .sort((a, b) => b[1].avgScore - a[1].avgScore)
    .slice(0, 3)
    .map(([sub, data]) => ({
      sub,
      avgScore: data.avgScore,
      count: data.count,
    }));
  
  // Filter posts
  const filteredPosts = posts.filter(post => {
    if (filter === 'all') return true;
    if (filter === 'high' && post.score >= 10) return true;
    if (filter === 'low' && post.score < 0) return true;
    return false;
  });
  
  // Sort posts
  const sortedPosts = filteredPosts.sort((a, b) => {
    if (sortBy === 'date') {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return sortDir === 'asc' ? dateA - dateB : dateB - dateA;
    } else if (sortBy === 'comments') {
      const commentsA = a.commentCount || 0;
      const commentsB = b.commentCount || 0;
      return sortDir === 'asc' ? commentsA - commentsB : commentsB - commentsA;
    } else {
      return sortDir === 'asc' ? a.score - b.score : b.score - a.score;
    }
  });
  
  // Format hour for display (12-hour format)
  const formatHour = (hour: number) => {
    const h = hour % 12 || 12;
    const ampm = hour < 12 ? 'AM' : 'PM';
    return `${h} ${ampm}`;
  };

  return (
    <div className="glass-card overflow-hidden">
      <div className="px-5 py-4 border-b border-[#2a2a4e]/30">
        <h3 className="font-semibold text-white mb-3">{title}</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Best Posting Times */}
          <div className="bg-white/[0.03] rounded-xl border border-[#2a2a4e]/40 p-4">
            <div className="flex items-center gap-2 mb-3 text-gray-500">
              <Clock size={16} />
              <span className="text-[10px] font-bold uppercase tracking-[0.12em]">Best Posting Times</span>
            </div>
            
            {bestTimes.length > 0 ? (
              <div className="grid gap-2.5">
                {bestTimes.map((time, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="text-[13px] text-gray-300">{formatHour(time.hour)}</div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-gray-500">{time.count} posts</span>
                      <span className="text-[13px] font-mono text-green-400">
                        +{time.avgScore.toFixed(1)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-[13px] text-gray-500">Not enough data</div>
            )}
          </div>
          
          {/* Best Subreddits */}
          <div className="bg-white/[0.03] rounded-xl border border-[#2a2a4e]/40 p-4">
            <div className="flex items-center gap-2 mb-3 text-gray-500">
              <TrendingUp size={16} />
              <span className="text-[10px] font-bold uppercase tracking-[0.12em]">Best Subreddits</span>
            </div>
            
            {bestSubs.length > 0 ? (
              <div className="grid gap-2.5">
                {bestSubs.map((sub, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="text-[13px] text-gray-300 truncate">r/{sub.sub}</div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-gray-500">{sub.count} posts</span>
                      <span className="text-[13px] font-mono text-green-400">
                        +{sub.avgScore.toFixed(1)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-[13px] text-gray-500">Not enough data</div>
            )}
          </div>
        </div>
      </div>
      
      <div className="px-5 py-3 border-b border-[#2a2a4e]/30 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#0a0716]/60 border border-[#2a2a4e]/40 backdrop-blur-sm">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 text-[12px] font-medium rounded-lg transition-all duration-200 ${
              filter === 'all'
                ? 'bg-white/[0.08] text-white'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            All Posts
          </button>
          <button
            onClick={() => setFilter('high')}
            className={`px-3 py-1.5 text-[12px] font-medium rounded-lg flex items-center gap-1 transition-all duration-200 ${
              filter === 'high'
                ? 'bg-white/[0.08] text-white'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <ThumbsUp size={12} />
            High Performers
          </button>
          <button
            onClick={() => setFilter('low')}
            className={`px-3 py-1.5 text-[12px] font-medium rounded-lg flex items-center gap-1 transition-all duration-200 ${
              filter === 'low'
                ? 'bg-white/[0.08] text-white'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <ThumbsUp size={12} className="rotate-180" />
            Downvoted
          </button>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-gray-500">Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-white/[0.03] text-gray-300 border border-[#2a2a4e]/60 rounded-lg px-3 py-1.5 text-[12px] focus:outline-none focus:border-purple-500/50"
          >
            <option value="score">Score</option>
            <option value="date">Date</option>
            <option value="comments">Comments</option>
          </select>
          
          <button
            onClick={() => setSortDir(sortDir === 'asc' ? 'desc' : 'asc')}
            className="bg-white/[0.03] text-gray-300 border border-[#2a2a4e]/60 rounded-lg px-3 py-1.5 text-[12px] hover:bg-white/[0.05] transition-colors"
          >
            {sortDir === 'desc' ? '↓' : '↑'}
          </button>
        </div>
      </div>
      
      <div className="divide-y divide-[#2a2a4e]/20 max-h-96 overflow-y-auto">
        {sortedPosts.map((post, i) => (
          <div key={i} className="px-5 py-3 hover:bg-white/[0.02] transition-colors group">
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] text-gray-600 font-mono">{post.date}</span>
                <span className="text-[13px] text-white font-medium">u/{post.account}</span>
                <span className="text-[10px] text-gray-500">→</span>
                <span className="text-[11px] text-purple-400/80 font-medium">r/{post.subreddit}</span>
              </div>
              <div className="flex items-center gap-3">
                {post.commentCount !== undefined && (
                  <div className="flex items-center gap-1 text-[11px] text-gray-500">
                    <MessageCircle size={12} />
                    {post.commentCount}
                  </div>
                )}
                <div className={`text-[13px] font-mono font-semibold ${post.score > 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {post.score > 0 ? '+' : ''}{post.score}
                </div>
                {post.redditUrl && (
                  <a 
                    href={post.redditUrl} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-purple-400 hover:text-purple-300 transition-colors"
                  >
                    <Award size={14} />
                  </a>
                )}
              </div>
            </div>
            {post.title && (
              <div className="text-[12px] text-gray-500 ml-4 mt-1 truncate group-hover:text-gray-400 transition-colors">
                {post.title}
              </div>
            )}
          </div>
        ))}
        
        {sortedPosts.length === 0 && (
          <div className="px-5 py-8 text-center text-gray-500">
            No posts match the current filters
          </div>
        )}
      </div>
    </div>
  );
}
