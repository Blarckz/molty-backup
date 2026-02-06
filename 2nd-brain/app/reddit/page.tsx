'use client';

import { useEffect, useState } from 'react';
import {
  Users,
  TrendingUp,
  FileText,
  Award,
  ExternalLink,
  Percent,
  Shield,
  RefreshCw,
  MessageSquare,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
} from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';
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

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'accounts', label: 'Account Health' },
  { id: 'posts', label: 'All Posts' },
  { id: 'insights', label: 'Post Insights' },
] as const;

type TabId = (typeof tabs)[number]['id'];

export default function RedditPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [topSubs, setTopSubs] = useState<SubStat[]>([]);
  const [recentPosts, setRecentPosts] = useState<Post[]>([]);
  const [timeAnalysis, setTimeAnalysis] = useState<TimeAnalysis[]>([]);
  const [karmaHistory, setKarmaHistory] = useState<KarmaHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [timeframe, setTimeframe] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      if (!loading) setRefreshing(true);
      setLoading(true);
      const response = await fetch('/api/reddit-analytics', {
        cache: 'no-store',
        next: { revalidate: 0 },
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
      setRefreshing(false);
    }
  };

  if (loading && !refreshing) {
    return (
      <DashboardLayout title="Reddit Ops" subtitle="Account & post analytics">
        <div className="flex items-center justify-center h-[60vh]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-gray-500">Loading Reddit analytics…</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Reddit Ops" subtitle="Account & post analytics">
      {/* ── Controls: Timeframe + Refresh ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6 animate-fade-in-up">
        {/* Tabs */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0a0716]/60 border border-[#2a2a4e]/40 backdrop-blur-sm">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                px-4 py-2 rounded-lg text-[13px] font-medium transition-all duration-200
                ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-orange-600/25 to-orange-500/10 text-orange-300 shadow-lg shadow-orange-500/10'
                    : 'text-gray-500 hover:text-gray-300 hover:bg-white/[0.03]'
                }
              `}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {/* Timeframe selector */}
          <div className="flex items-center gap-0.5 p-1 rounded-xl bg-[#0a0716]/60 border border-[#2a2a4e]/40 backdrop-blur-sm">
            {(['7d', '30d', '90d', 'all'] as const).map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`
                  px-3 py-1.5 rounded-lg text-[12px] font-semibold uppercase tracking-wide transition-all duration-200
                  ${
                    timeframe === tf
                      ? 'bg-white/[0.08] text-white'
                      : 'text-gray-600 hover:text-gray-400'
                  }
                `}
              >
                {tf === 'all' ? 'All' : tf.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Refresh button */}
          <button
            onClick={fetchData}
            disabled={refreshing}
            className="
              flex items-center gap-2 px-4 py-2 rounded-xl
              bg-gradient-to-r from-orange-600/20 to-red-600/10
              border border-orange-500/30 text-orange-300
              hover:border-orange-400/50 hover:shadow-lg hover:shadow-orange-500/10
              disabled:opacity-50 transition-all duration-200 text-[13px] font-medium
            "
          >
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          OVERVIEW TAB
          ══════════════════════════════════════════ */}
      {activeTab === 'overview' && (
        <>
          {/* ── Stat Cards ── */}
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 mb-6 stagger-children">
            <StatCard
              icon={<Users size={16} />}
              label="Accounts"
              value={stats?.activeAccounts || 0}
              subtitle={`${stats?.totalAccounts || 0} total`}
              color="blue"
            />
            <StatCard
              icon={<Award size={16} />}
              label="Total Karma"
              value={stats?.totalKarma || 0}
              color="green"
            />
            <StatCard
              icon={<FileText size={16} />}
              label="Posts"
              value={stats?.totalPosts || 0}
              color="purple"
            />
            <StatCard
              icon={<TrendingUp size={16} />}
              label="Avg Score"
              value={Math.round(stats?.avgScore || 0)}
              color="orange"
            />
            <StatCard
              icon={<Percent size={16} />}
              label="Success Rate"
              value={stats?.successRate || 0}
              subtitle="score > 0"
              percent
              color="emerald"
            />
            <StatCard
              icon={<Shield size={16} />}
              label="Avg Health"
              value={stats?.avgHealth || 0}
              subtitle={`${stats?.atRiskAccounts || 0} at risk`}
              percent
              color={
                (stats?.avgHealth || 0) >= 70
                  ? 'green'
                  : (stats?.avgHealth || 0) >= 40
                  ? 'orange'
                  : 'red'
              }
            />
          </div>

          {/* ── Karma Growth Chart ── */}
          <div className="glass-card p-5 mb-6 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
            <KarmaChart data={karmaHistory} timeframe={timeframe} />
          </div>

          {/* ── Two-Column: Subreddit + Accounts ── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
            {/* Subreddit Analysis */}
            <div className="animate-fade-in-up" style={{ animationDelay: '280ms' }}>
              <SubredditAnalysis subreddits={topSubs} title="Subreddit Performance" />
            </div>

            {/* Accounts Preview */}
            <div className="glass-card overflow-hidden animate-fade-in-up" style={{ animationDelay: '340ms' }}>
              <div className="px-5 py-4 border-b border-[#2a2a4e]/30 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-blue-500/15 flex items-center justify-center">
                    <Users size={14} className="text-blue-400" />
                  </div>
                  <h3 className="text-sm font-semibold text-white">Accounts</h3>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400 font-medium">
                    {accounts.length}
                  </span>
                </div>
                <button
                  onClick={() => setActiveTab('accounts')}
                  className="flex items-center gap-1 text-[11px] text-gray-500 hover:text-orange-400 transition-colors font-medium"
                >
                  View all <ArrowUpRight size={11} />
                </button>
              </div>
              <div className="divide-y divide-[#2a2a4e]/20 max-h-[340px] overflow-y-auto">
                {accounts.slice(0, 6).map((a) => (
                  <div
                    key={a.username}
                    className="px-5 py-3 flex items-center justify-between hover:bg-white/[0.02] transition-colors group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          a.healthScore >= 70
                            ? 'bg-green-500'
                            : a.healthScore >= 40
                            ? 'bg-orange-500'
                            : 'bg-red-500'
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="text-[13px] text-white font-medium group-hover:text-orange-200 transition-colors truncate">
                          u/{a.username}
                        </div>
                        <div className="text-[10px] text-gray-600">{a.status}</div>
                      </div>
                    </div>
                    <div className="text-right shrink-0 ml-3">
                      <div className="text-[13px] font-mono text-white font-semibold">
                        {num(a.karma)}
                      </div>
                      <div className="text-[10px] text-gray-600">karma</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Recent Posts ── */}
          <div className="glass-card overflow-hidden animate-fade-in-up mb-6" style={{ animationDelay: '400ms' }}>
            <div className="px-5 py-4 border-b border-[#2a2a4e]/30 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-orange-500/15 flex items-center justify-center">
                  <Activity size={14} className="text-orange-400" />
                </div>
                <h3 className="text-sm font-semibold text-white">Recent Posts</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-400 font-medium">
                  {recentPosts.length}
                </span>
              </div>
              <button
                onClick={() => setActiveTab('insights')}
                className="flex items-center gap-1 text-[11px] text-gray-500 hover:text-orange-400 transition-colors font-medium"
              >
                View all <ArrowUpRight size={11} />
              </button>
            </div>
            <div className="divide-y divide-[#2a2a4e]/20 max-h-[420px] overflow-y-auto">
              {recentPosts.slice(0, 10).map((p, i) => (
                <div
                  key={i}
                  className="px-5 py-3 flex items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors group"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] text-gray-600 font-mono">{p.date}</span>
                      <span className="text-[12px] text-white font-medium">u/{p.account}</span>
                      <span className="text-[10px] text-gray-500">→</span>
                      <span className="text-[11px] text-blue-400/80 font-medium">r/{p.subreddit}</span>
                    </div>
                    {p.title && (
                      <div className="text-[11px] text-gray-500 mt-1 truncate leading-relaxed group-hover:text-gray-400 transition-colors">
                        {p.title}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {p.commentCount !== undefined && (
                      <div className="flex items-center gap-1 text-[11px] text-gray-600">
                        <MessageSquare size={11} />
                        {p.commentCount}
                      </div>
                    )}
                    <div
                      className={`
                        flex items-center gap-0.5 text-[13px] font-mono font-semibold px-2 py-0.5 rounded-md
                        ${
                          p.score > 0
                            ? 'text-green-400 bg-green-500/10'
                            : p.score < 0
                            ? 'text-red-400 bg-red-500/10'
                            : 'text-gray-500 bg-white/[0.04]'
                        }
                      `}
                    >
                      {p.score > 0 ? (
                        <ArrowUpRight size={12} />
                      ) : p.score < 0 ? (
                        <ArrowDownRight size={12} />
                      ) : null}
                      {p.score > 0 ? '+' : ''}
                      {p.score}
                    </div>
                    {p.redditUrl && (
                      <a
                        href={p.redditUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-600 hover:text-orange-400 transition-colors"
                      >
                        <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* ══════════════════════════════════════════
          ACCOUNT HEALTH TAB
          ══════════════════════════════════════════ */}
      {activeTab === 'accounts' && (
        <div className="space-y-6 animate-fade-in-up">
          <AccountHealth accounts={accounts} title="Account Health Dashboard" />
        </div>
      )}

      {/* ══════════════════════════════════════════
          ALL POSTS TAB
          ══════════════════════════════════════════ */}
      {activeTab === 'posts' && (
        <div className="space-y-6 animate-fade-in-up">
          <PostsTable posts={recentPosts} />
        </div>
      )}

      {/* ══════════════════════════════════════════
          POST INSIGHTS TAB
          ══════════════════════════════════════════ */}
      {activeTab === 'insights' && (
        <div className="space-y-6 animate-fade-in-up">
          <PostInsights posts={recentPosts} title="Post Performance Analytics" />
          <SubredditAnalysis subreddits={topSubs} title="Subreddit Performance" />
        </div>
      )}

      {/* Karma History Sheet Helper */}
      <KarmaHistorySheet />
    </DashboardLayout>
  );
}

/* ═══════════════════════════════════════════════════
   STAT CARD — glass morphism style
   ═══════════════════════════════════════════════════ */
const colorMap: Record<string, { bg: string; text: string; glow: string }> = {
  blue: { bg: 'bg-blue-500/15', text: 'text-blue-400', glow: 'shadow-blue-500/10' },
  green: { bg: 'bg-green-500/15', text: 'text-green-400', glow: 'shadow-green-500/10' },
  purple: { bg: 'bg-purple-500/15', text: 'text-purple-400', glow: 'shadow-purple-500/10' },
  orange: { bg: 'bg-orange-500/15', text: 'text-orange-400', glow: 'shadow-orange-500/10' },
  emerald: { bg: 'bg-emerald-500/15', text: 'text-emerald-400', glow: 'shadow-emerald-500/10' },
  red: { bg: 'bg-red-500/15', text: 'text-red-400', glow: 'shadow-red-500/10' },
};

function StatCard({
  icon,
  label,
  value,
  subtitle,
  percent = false,
  color = 'blue',
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  subtitle?: string;
  percent?: boolean;
  color?: string;
}) {
  const c = colorMap[color] || colorMap.blue;

  return (
    <div className="glass-card p-4 animate-fade-in-up group">
      <div className="flex items-center gap-2.5 mb-3">
        <div
          className={`w-8 h-8 rounded-xl ${c.bg} flex items-center justify-center shadow-lg ${c.glow} transition-transform duration-300 group-hover:scale-110`}
        >
          <span className={c.text}>{icon}</span>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-gray-500">
          {label}
        </span>
      </div>
      <div className="text-2xl font-bold text-white tracking-tight">
        {num(value)}
        {percent ? (
          <span className="text-base font-semibold text-gray-500 ml-0.5">%</span>
        ) : null}
      </div>
      {subtitle && (
        <div className="text-[10px] text-gray-600 mt-1 font-medium">{subtitle}</div>
      )}
    </div>
  );
}
