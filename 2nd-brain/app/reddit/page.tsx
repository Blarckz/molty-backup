'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Users, TrendingUp, FileText, Award, ExternalLink } from 'lucide-react';

type Stats = {
  totalAccounts: number;
  activeAccounts: number;
  totalKarma: number;
  totalPosts: number;
  totalScore: number;
  avgScore: number;
};

type Account = {
  username: string;
  status: string;
  karma: number;
  postKarma: number;
  commentKarma: number;
  lastChecked: string;
};

type Post = {
  date: string;
  account: string;
  subreddit: string;
  redditUrl: string;
  score: number;
  status: string;
};

type SubStat = {
  name: string;
  posts: number;
  score: number;
  avg: number;
};

function num(n: number) {
  return Number.isFinite(n) ? n.toLocaleString() : '—';
}

export default function RedditPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [topSubs, setTopSubs] = useState<SubStat[]>([]);
  const [recentPosts, setRecentPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/reddit-analytics', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        setStats(d.stats);
        setAccounts(d.accounts || []);
        setTopSubs(d.topSubs || []);
        setRecentPosts(d.recentPosts || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <main className="min-h-[calc(100vh-48px)] bg-[#0d1117] p-6">
        <div className="text-[#8b949e]">Loading Reddit analytics…</div>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-48px)] bg-[#0d1117]">
      <div className="p-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl font-semibold text-[#e6edf3]">Reddit Operations</h1>
          <div className="text-sm text-[#8b949e] mt-1">Account & post analytics</div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard icon={<Users size={18} />} label="Accounts" value={stats?.activeAccounts || 0} subtitle={`${stats?.totalAccounts || 0} total`} />
          <StatCard icon={<Award size={18} />} label="Total Karma" value={stats?.totalKarma || 0} />
          <StatCard icon={<FileText size={18} />} label="Posts" value={stats?.totalPosts || 0} />
          <StatCard icon={<TrendingUp size={18} />} label="Avg Score" value={Math.round(stats?.avgScore || 0)} />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Accounts */}
          <div className="rounded-lg bg-[#161b22] border border-[#21262d] overflow-hidden">
            <div className="px-4 py-3 border-b border-[#21262d] font-semibold text-[#e6edf3]">
              Accounts
            </div>
            <div className="divide-y divide-[#21262d] max-h-80 overflow-y-auto">
              {accounts.map((a) => (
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

          {/* Top Subreddits */}
          <div className="rounded-lg bg-[#161b22] border border-[#21262d] overflow-hidden">
            <div className="px-4 py-3 border-b border-[#21262d] font-semibold text-[#e6edf3]">
              Top Subreddits
            </div>
            <div className="divide-y divide-[#21262d] max-h-80 overflow-y-auto">
              {topSubs.map((s) => (
                <div key={s.name} className="px-4 py-2 flex items-center justify-between">
                  <div>
                    <div className="text-sm text-[#e6edf3]">r/{s.name}</div>
                    <div className="text-xs text-[#6e7681]">{s.posts} posts</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-mono text-[#3fb950]">{num(s.score)}</div>
                    <div className="text-xs text-[#6e7681]">avg {s.avg.toFixed(1)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Posts */}
        <div className="mt-6 rounded-lg bg-[#161b22] border border-[#21262d] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#21262d] font-semibold text-[#e6edf3]">
            Recent Posts
          </div>
          <div className="divide-y divide-[#21262d] max-h-96 overflow-y-auto">
            {recentPosts.map((p, i) => (
              <div key={i} className="px-4 py-2 flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#6e7681]">{p.date}</span>
                    <span className="text-sm text-[#e6edf3]">u/{p.account}</span>
                    <span className="text-xs text-[#8b949e]">→ r/{p.subreddit}</span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className={`text-sm font-mono ${p.score > 0 ? 'text-[#3fb950]' : 'text-[#8b949e]'}`}>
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
      </div>
    </main>
  );
}

function StatCard({ icon, label, value, subtitle }: { icon: React.ReactNode; label: string; value: number; subtitle?: string }) {
  return (
    <div className="rounded-lg bg-[#161b22] border border-[#21262d] p-4">
      <div className="flex items-center gap-2 text-[#8b949e] mb-2">
        {icon}
        <span className="text-xs uppercase tracking-wider">{label}</span>
      </div>
      <div className="text-2xl font-semibold text-[#e6edf3]">{num(value)}</div>
      {subtitle && <div className="text-xs text-[#6e7681] mt-1">{subtitle}</div>}
    </div>
  );
}
