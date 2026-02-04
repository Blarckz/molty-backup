'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Users, TrendingUp, FileText, Award, ExternalLink, Percent, Shield } from 'lucide-react';
import KarmaChart from './KarmaChart';
import SubredditAnalysis from './SubredditAnalysis';
import PostInsights from './PostInsights';
import AccountHealth from './AccountHealth';
import KarmaHistorySheet from './KarmaHistorySheet';
import PostsTable from './PostsTable';

type Stats = {
  totalAccounts: number;
  activeAccounts: number;
  totalKarma: number;
  totalPosts: number;
  totalScore: number;
  avgScore: number;
  successRate: number;
  atRiskAccounts: number;
  bannedAccounts: number;
  avgHealth: number;
};

type Account = {
  username: string;
  status: string;
  karma: number;
  postKarma: number;
  commentKarma: number;
  lastChecked: string;
  notes?: string;
  lastPostDate?: string;
  age?: number;
  inactivityDays: number;
  shadowbanRisk: 'low' | 'medium' | 'high';
  healthScore: number;
};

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

type SubStat = {
  name: string;
  posts: number;
  score: number;
  avg: number;
  successRate: number;
  avgComments: number;
};

type TimeAnalysis = {
  hour: number;
  posts: number;
  score: number;
  avgScore: number;
};

type KarmaHistory = {
  date: string;
  username: string;
  karma: number;
};

function num(n: number) {
  return Number.isFinite(n) ? n.toLocaleString() : '—';
}

export default function RedditPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [topSubs, setTopSubs] = useState<SubStat[]>([]);
  const [recentPosts, setRecentPosts] = useState<Post[]>([]);
  const [timeAnalysis, setTimeAnalysis] = useState<TimeAnalysis[]>([]);
  const [karmaHistory, setKarmaHistory] = useState<KarmaHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'accounts' | 'posts' | 'insights'>('overview');
  const [timeframe, setTimeframe] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

  useEffect(() => {
    fetchData();
  }, []);
  
  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/reddit-analytics', { 
        cache: 'no-store',
        next: { revalidate: 0 }
      });
      
      const data = await response.json();
      
      if (data.ok) {
        setStats(data.stats);
        setAccounts(data.accounts || []);
        setTopSubs(data.topSubs || []);
        setRecentPosts(data.recentPosts || []);
        setTimeAnalysis(data.timeAnalysis || []);
        setKarmaHistory(data.karmaHistory || []);
      }
    } catch (error) {
      console.error('Failed to fetch Reddit data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-[calc(100vh-48px)] bg-[#0d1117] p-6">
        <div className="text-[#8b949e]">Loading Reddit analytics…</div>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-48px)] bg-[#0d1117]">
      <div className="p-4 md:p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-[#e6edf3]">Reddit Operations</h1>
            <div className="text-sm text-[#8b949e] mt-1">Account & post analytics</div>
          </div>
          
          <div className="mt-3 md:mt-0 flex items-center gap-3">
            <button 
              onClick={fetchData}
              className="px-3 py-1.5 text-sm bg-[#238636] text-white rounded-md hover:bg-[#2ea043] transition-colors"
            >
              Refresh Data
            </button>
            
            <div className="flex items-center text-sm bg-[#161b22] border border-[#30363d] rounded-md overflow-hidden">
              <button 
                onClick={() => setTimeframe('7d')}
                className={`px-3 py-1.5 ${timeframe === '7d' ? 'bg-[#0d1117] text-[#c9d1d9]' : 'text-[#8b949e]'}`}
              >
                7D
              </button>
              <button 
                onClick={() => setTimeframe('30d')}
                className={`px-3 py-1.5 ${timeframe === '30d' ? 'bg-[#0d1117] text-[#c9d1d9]' : 'text-[#8b949e]'}`}
              >
                30D
              </button>
              <button 
                onClick={() => setTimeframe('90d')}
                className={`px-3 py-1.5 ${timeframe === '90d' ? 'bg-[#0d1117] text-[#c9d1d9]' : 'text-[#8b949e]'}`}
              >
                90D
              </button>
              <button 
                onClick={() => setTimeframe('all')}
                className={`px-3 py-1.5 ${timeframe === 'all' ? 'bg-[#0d1117] text-[#c9d1d9]' : 'text-[#8b949e]'}`}
              >
                All
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6 border-b border-[#21262d]">
          <div className="flex overflow-x-auto">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-2 whitespace-nowrap font-medium text-sm ${
                activeTab === 'overview'
                  ? 'text-[#e6edf3] border-b-2 border-[#f78166] -mb-px'
                  : 'text-[#8b949e] hover:text-[#c9d1d9] border-b-2 border-transparent'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('accounts')}
              className={`px-4 py-2 whitespace-nowrap font-medium text-sm ${
                activeTab === 'accounts'
                  ? 'text-[#e6edf3] border-b-2 border-[#f78166] -mb-px'
                  : 'text-[#8b949e] hover:text-[#c9d1d9] border-b-2 border-transparent'
              }`}
            >
              Account Health
            </button>
            <button
              onClick={() => setActiveTab('posts')}
              className={`px-4 py-2 whitespace-nowrap font-medium text-sm ${
                activeTab === 'posts'
                  ? 'text-[#e6edf3] border-b-2 border-[#f78166] -mb-px'
                  : 'text-[#8b949e] hover:text-[#c9d1d9] border-b-2 border-transparent'
              }`}
            >
              All Posts
            </button>
            <button
              onClick={() => setActiveTab('insights')}
              className={`px-4 py-2 whitespace-nowrap font-medium text-sm ${
                activeTab === 'insights'
                  ? 'text-[#e6edf3] border-b-2 border-[#f78166] -mb-px'
                  : 'text-[#8b949e] hover:text-[#c9d1d9] border-b-2 border-transparent'
              }`}
            >
              Post Insights
            </button>
          </div>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <StatCard icon={<Users size={18} />} label="Accounts" value={stats?.activeAccounts || 0} subtitle={`${stats?.totalAccounts || 0} total`} />
              <StatCard icon={<Award size={18} />} label="Total Karma" value={stats?.totalKarma || 0} />
              <StatCard icon={<FileText size={18} />} label="Posts" value={stats?.totalPosts || 0} />
              <StatCard icon={<TrendingUp size={18} />} label="Avg Score" value={Math.round(stats?.avgScore || 0)} />
              <StatCard icon={<Percent size={18} />} label="Success Rate" value={stats?.successRate || 0} subtitle="posts with score > 0" percent />
              <StatCard icon={<Shield size={18} />} label="Avg Health" value={stats?.avgHealth || 0} subtitle={`${stats?.atRiskAccounts || 0} accounts at risk`} percent />
            </div>
            
            {/* Karma Growth Chart */}
            <div className="mb-6 bg-[#161b22] border border-[#21262d] rounded-lg p-4">
              <KarmaChart data={karmaHistory} timeframe={timeframe} />
            </div>
            
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              {/* Subreddit Analysis */}
              <SubredditAnalysis subreddits={topSubs} title="Subreddit Performance" />
              
              {/* Account List Preview */}
              <div className="bg-[#161b22] border border-[#21262d] rounded-lg overflow-hidden">
                <div className="px-4 py-3 border-b border-[#21262d] flex justify-between items-center">
                  <h3 className="font-semibold text-[#e6edf3]">Accounts</h3>
                  <button
                    onClick={() => setActiveTab('accounts')}
                    className="text-xs text-[#58a6ff] hover:text-[#79c0ff]"
                  >
                    View all
                  </button>
                </div>
                <div className="divide-y divide-[#21262d] max-h-80 overflow-y-auto">
                  {accounts.slice(0, 5).map((a) => (
                    <div key={a.username} className="px-4 py-2 flex items-center justify-between">
                      <div>
                        <div className="text-sm text-[#e6edf3]">u/{a.username}</div>
                        <div className="text-xs text-[#6e7681]">{a.status}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-mono text-[#e6edf3]">{num(a.karma)}</div>
                        <div className="text-xs text-[#6e7681]">karma</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            {/* Recent Posts Preview */}
            <div className="mb-6 bg-[#161b22] border border-[#21262d] rounded-lg overflow-hidden">
              <div className="px-4 py-3 border-b border-[#21262d] flex justify-between items-center">
                <h3 className="font-semibold text-[#e6edf3]">Recent Posts</h3>
                <button
                  onClick={() => setActiveTab('insights')}
                  className="text-xs text-[#58a6ff] hover:text-[#79c0ff]"
                >
                  View all
                </button>
              </div>
              <div className="divide-y divide-[#21262d] max-h-96 overflow-y-auto">
                {recentPosts.slice(0, 10).map((p, i) => (
                  <div key={i} className="px-4 py-2 flex items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[#6e7681]">{p.date}</span>
                        <span className="text-sm text-[#e6edf3]">u/{p.account}</span>
                        <span className="text-xs text-[#8b949e]">→ r/{p.subreddit}</span>
                      </div>
                      {p.title && (
                        <div className="text-xs text-[#8b949e] mt-1 truncate">
                          {p.title}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-4">
                      {p.commentCount !== undefined && (
                        <div className="text-xs text-[#8b949e]">
                          {p.commentCount}
                        </div>
                      )}
                      <div className={`text-sm font-mono ${p.score > 0 ? 'text-[#3fb950]' : 'text-[#f85149]'}`}>
                        {p.score > 0 ? '+' : ''}{p.score}
                      </div>
                      {p.redditUrl && (
                        <a href={p.redditUrl} target="_blank" rel="noopener noreferrer" className="text-[#58a6ff] hover:text-[#79c0ff]">
                          <ExternalLink size={14} />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
        
        {/* Account Health Tab */}
        {activeTab === 'accounts' && (
          <div className="space-y-6">
            <AccountHealth accounts={accounts} title="Account Health Dashboard" />
          </div>
        )}
        
        {/* All Posts Tab */}
        {activeTab === 'posts' && (
          <div className="space-y-6">
            <PostsTable posts={recentPosts} />
          </div>
        )}
        
        {/* Post Insights Tab */}
        {activeTab === 'insights' && (
          <div className="space-y-6">
            <PostInsights posts={recentPosts} title="Post Performance Analytics" />
            <SubredditAnalysis subreddits={topSubs} title="Subreddit Performance" />
          </div>
        )}
      </div>
      
      {/* Karma History Sheet Helper */}
      <KarmaHistorySheet />
    </main>
  );
}

function StatCard({ 
  icon, 
  label, 
  value, 
  subtitle,
  percent = false,
}: { 
  icon: React.ReactNode; 
  label: string; 
  value: number; 
  subtitle?: string;
  percent?: boolean;
}) {
  return (
    <div className="rounded-lg bg-[#161b22] border border-[#21262d] p-4">
      <div className="flex items-center gap-2 text-[#8b949e] mb-2">
        {icon}
        <span className="text-xs uppercase tracking-wider">{label}</span>
      </div>
      <div className="text-2xl font-semibold text-[#e6edf3]">
        {num(value)}{percent ? '%' : ''}
      </div>
      {subtitle && <div className="text-xs text-[#6e7681] mt-1">{subtitle}</div>}
    </div>
  );
}