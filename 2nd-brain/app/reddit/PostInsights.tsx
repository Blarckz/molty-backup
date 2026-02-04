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
    <div className="bg-[#161b22] border border-[#21262d] rounded-lg overflow-hidden">
      <div className="px-4 py-3 border-b border-[#21262d]">
        <h3 className="font-semibold text-[#e6edf3] mb-2">{title}</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Best Posting Times */}
          <div className="bg-[#0d1117] rounded-lg border border-[#30363d] p-3">
            <div className="flex items-center gap-2 mb-2 text-[#8b949e]">
              <Clock size={16} />
              <span className="text-xs uppercase tracking-wider">Best Posting Times</span>
            </div>
            
            {bestTimes.length > 0 ? (
              <div className="grid gap-2">
                {bestTimes.map((time, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="text-[#c9d1d9]">{formatHour(time.hour)}</div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#8b949e]">{time.count} posts</span>
                      <span className="text-sm font-mono text-[#3fb950]">
                        +{time.avgScore.toFixed(1)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-[#8b949e]">Not enough data</div>
            )}
          </div>
          
          {/* Best Subreddits */}
          <div className="bg-[#0d1117] rounded-lg border border-[#30363d] p-3">
            <div className="flex items-center gap-2 mb-2 text-[#8b949e]">
              <TrendingUp size={16} />
              <span className="text-xs uppercase tracking-wider">Best Subreddits</span>
            </div>
            
            {bestSubs.length > 0 ? (
              <div className="grid gap-2">
                {bestSubs.map((sub, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="text-[#c9d1d9] truncate">r/{sub.sub}</div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-[#8b949e]">{sub.count} posts</span>
                      <span className="text-sm font-mono text-[#3fb950]">
                        +{sub.avgScore.toFixed(1)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-[#8b949e]">Not enough data</div>
            )}
          </div>
        </div>
      </div>
      
      <div className="px-4 py-3 border-b border-[#21262d] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-2 py-1 text-xs rounded-md ${filter === 'all' ? 'bg-[#0d1117] border border-[#30363d] text-[#c9d1d9]' : 'text-[#8b949e]'}`}
          >
            All Posts
          </button>
          <button
            onClick={() => setFilter('high')}
            className={`px-2 py-1 text-xs rounded-md flex items-center gap-1 ${filter === 'high' ? 'bg-[#0d1117] border border-[#30363d] text-[#c9d1d9]' : 'text-[#8b949e]'}`}
          >
            <ThumbsUp size={12} />
            High Performers
          </button>
          <button
            onClick={() => setFilter('low')}
            className={`px-2 py-1 text-xs rounded-md flex items-center gap-1 ${filter === 'low' ? 'bg-[#0d1117] border border-[#30363d] text-[#c9d1d9]' : 'text-[#8b949e]'}`}
          >
            <ThumbsUp size={12} className="rotate-180" />
            Downvoted
          </button>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#8b949e]">Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-[#0d1117] text-[#c9d1d9] border border-[#30363d] rounded px-2 py-1 text-xs"
          >
            <option value="score">Score</option>
            <option value="date">Date</option>
            <option value="comments">Comments</option>
          </select>
          
          <button
            onClick={() => setSortDir(sortDir === 'asc' ? 'desc' : 'asc')}
            className="bg-[#0d1117] text-[#c9d1d9] border border-[#30363d] rounded px-2 py-1 text-xs"
          >
            {sortDir === 'desc' ? '↓' : '↑'}
          </button>
        </div>
      </div>
      
      <div className="divide-y divide-[#21262d] max-h-96 overflow-y-auto">
        {sortedPosts.map((post, i) => (
          <div key={i} className="px-4 py-2 hover:bg-[#1c2129] transition-colors">
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#6e7681]">{post.date}</span>
                <span className="text-sm text-[#e6edf3]">u/{post.account}</span>
                <span className="text-xs text-[#8b949e]">→ r/{post.subreddit}</span>
              </div>
              <div className="flex items-center gap-3">
                {post.commentCount !== undefined && (
                  <div className="flex items-center gap-1 text-xs text-[#8b949e]">
                    <MessageCircle size={12} />
                    {post.commentCount}
                  </div>
                )}
                <div className={`text-sm font-mono ${post.score > 0 ? 'text-[#3fb950]' : 'text-[#f85149]'}`}>
                  {post.score > 0 ? '+' : ''}{post.score}
                </div>
                {post.redditUrl && (
                  <a 
                    href={post.redditUrl} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-[#58a6ff] hover:text-[#79c0ff]"
                  >
                    <Award size={14} />
                  </a>
                )}
              </div>
            </div>
            {post.title && (
              <div className="text-sm text-[#c9d1d9] ml-4 mt-1 truncate">
                {post.title}
              </div>
            )}
          </div>
        ))}
        
        {sortedPosts.length === 0 && (
          <div className="px-4 py-6 text-center text-[#8b949e]">
            No posts match the current filters
          </div>
        )}
      </div>
    </div>
  );
}