'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
} from 'recharts';
import { Image, Film, Play, LayoutGrid, TrendingUp } from 'lucide-react';

/* ─── Helpers ─── */
function classifyContentType(url: string): string {
  if (!url) return 'Image';
  if (url.includes('redgifs.com')) return 'GIF';
  if (url.includes('v.redd.it') || url.includes('/video/')) return 'Video';
  if (url.includes('/gallery/')) return 'Gallery';
  if (url.match(/\.(gif)$/i)) return 'GIF';
  if (url.match(/\.(mp4|webm|mov)$/i)) return 'Video';
  return 'Image';
}

interface Post {
  title: string;
  subreddit: string;
  score: number;
  upvote_ratio: number;
  num_comments: number;
  url: string;
  created_utc: number;
  removed_by_category: string | null;
  over_18: boolean;
  is_crosspostable: boolean;
}

interface AccountData {
  posts: Post[];
  [key: string]: unknown;
}

interface RealData {
  accounts: Record<string, AccountData>;
}

const CONTENT_COLORS: Record<string, string> = {
  Image: '#FF4500',
  GIF: '#7C3AED',
  Video: '#10B981',
  Gallery: '#06B6D4',
};

const CONTENT_ICONS: Record<string, React.ReactNode> = {
  Image: <Image className="h-4 w-4" />,
  GIF: <Play className="h-4 w-4" />,
  Video: <Film className="h-4 w-4" />,
  Gallery: <LayoutGrid className="h-4 w-4" />,
};

export default function ContentTypeAnalysis({ data }: { data?: RealData }) {
  // Aggregate all posts
  const allPosts: (Post & { account: string })[] = [];
  if (data?.accounts) {
    Object.entries(data.accounts).forEach(([name, acc]) => {
      acc.posts?.forEach((p) => allPosts.push({ ...p, account: name }));
    });
  }

  // If no real data, use mock
  const hasPosts = allPosts.length > 0;

  // Classify each post
  const classified = (hasPosts ? allPosts : mockPosts).map((p) => ({
    ...p,
    contentType: classifyContentType(p.url),
  }));

  // Overall pie data
  const typeStats: Record<string, { count: number; totalScore: number; totalComments: number }> = {};
  classified.forEach((p) => {
    if (!typeStats[p.contentType]) typeStats[p.contentType] = { count: 0, totalScore: 0, totalComments: 0 };
    typeStats[p.contentType].count += 1;
    typeStats[p.contentType].totalScore += p.score;
    typeStats[p.contentType].totalComments += p.num_comments;
  });

  const pieData = Object.entries(typeStats).map(([type, s]) => ({
    name: type,
    value: s.count,
    avgScore: Math.round(s.totalScore / s.count),
    avgComments: Math.round(s.totalComments / s.count),
  }));

  // Per-subreddit breakdown (top subs only)
  const subMap: Record<string, Record<string, { count: number; totalScore: number }>> = {};
  classified.forEach((p) => {
    const sub = p.subreddit;
    if (sub.startsWith('u_')) return;
    if (!subMap[sub]) subMap[sub] = {};
    if (!subMap[sub][p.contentType]) subMap[sub][p.contentType] = { count: 0, totalScore: 0 };
    subMap[sub][p.contentType].count += 1;
    subMap[sub][p.contentType].totalScore += p.score;
  });

  // Pick top subs by total posts
  const subTotals = Object.entries(subMap)
    .map(([sub, types]) => ({
      sub,
      total: Object.values(types).reduce((s, t) => s + t.count, 0),
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 8);

  const subBarData = subTotals.map(({ sub }) => {
    const row: Record<string, string | number> = { sub: sub.length > 18 ? sub.slice(0, 16) + '…' : sub };
    ['Image', 'GIF', 'Video', 'Gallery'].forEach((type) => {
      const s = subMap[sub]?.[type];
      row[type] = s ? Math.round(s.totalScore / s.count) : 0;
    });
    return row;
  });

  // Best content type
  const bestType = pieData.sort((a, b) => b.avgScore - a.avgScore)[0];

  const [activeTab, setActiveTab] = useState<'overview' | 'subreddits'>('overview');

  return (
    <Card className="border-white/10 bg-white/[0.03] backdrop-blur-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-white">
            <div className="rounded-lg bg-[#FF4500]/10 p-2">
              <Film className="h-5 w-5 text-[#FF4500]" />
            </div>
            Content Type Analysis
          </CardTitle>
          <div className="flex rounded-lg bg-white/5 p-0.5">
            {(['overview', 'subreddits'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                  activeTab === tab
                    ? 'bg-[#FF4500]/20 text-[#FF4500]'
                    : 'text-white/40 hover:text-white/60'
                }`}
              >
                {tab === 'overview' ? 'Overview' : 'By Subreddit'}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {activeTab === 'overview' ? (
          <>
            {/* Best performer callout */}
            {bestType && (
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 flex items-center gap-3">
                <TrendingUp className="h-5 w-5 text-emerald-400 flex-shrink-0" />
                <p className="text-sm text-white/70">
                  <span className="font-semibold text-emerald-400">{bestType.name}s</span> perform best
                  with an average score of{' '}
                  <span className="font-bold text-white">{bestType.avgScore.toLocaleString()}</span>
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Pie chart */}
              <div>
                <h4 className="mb-3 text-sm font-medium text-white/50">Distribution</h4>
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry) => (
                        <Cell key={entry.name} fill={CONTENT_COLORS[entry.name] || '#666'} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1a1030',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: 8,
                        color: '#fff',
                      }}
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      formatter={((value: any, name: any) => [`${value} posts`, name]) as any}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Stats grid */}
              <div className="grid grid-cols-2 gap-3">
                {pieData.map((type) => (
                  <div
                    key={type.name}
                    className="rounded-xl border border-white/5 bg-white/[0.02] p-4"
                  >
                    <div className="flex items-center gap-2 text-white/50 mb-2">
                      <div style={{ color: CONTENT_COLORS[type.name] }}>{CONTENT_ICONS[type.name]}</div>
                      <span className="text-sm">{type.name}</span>
                    </div>
                    <div className="text-2xl font-bold text-white">{type.value}</div>
                    <div className="text-xs text-white/40 mt-1">
                      Avg score: <span className="text-white/70">{type.avgScore}</span>
                    </div>
                    <div className="text-xs text-white/40">
                      Avg comments: <span className="text-white/70">{type.avgComments}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          /* Per-subreddit bar chart */
          <div>
            <h4 className="mb-3 text-sm font-medium text-white/50">
              Average Score by Content Type per Subreddit
            </h4>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={subBarData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis type="number" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
                <YAxis
                  dataKey="sub"
                  type="category"
                  width={130}
                  tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1a1030',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 8,
                    color: '#fff',
                  }}
                />
                {['Image', 'GIF', 'Video', 'Gallery'].map((type) => (
                  <Bar key={type} dataKey={type} fill={CONTENT_COLORS[type]} radius={[0, 4, 4, 0]} stackId="a" />
                ))}
                <Legend wrapperStyle={{ color: 'rgba(255,255,255,0.7)' }} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* Fallback mock data */
const mockPosts = [
  { subreddit: 'GoneWild', score: 450, num_comments: 32, url: 'https://i.redd.it/abc.jpeg', title: '', upvote_ratio: 0.95, created_utc: 0, removed_by_category: null, over_18: true, is_crosspostable: true },
  { subreddit: 'GoneWild', score: 820, num_comments: 55, url: 'https://redgifs.com/watch/test', title: '', upvote_ratio: 0.96, created_utc: 0, removed_by_category: null, over_18: true, is_crosspostable: true },
  { subreddit: 'GoneWild', score: 1200, num_comments: 78, url: 'https://v.redd.it/test', title: '', upvote_ratio: 0.97, created_utc: 0, removed_by_category: null, over_18: true, is_crosspostable: true },
  { subreddit: 'RealGirls', score: 650, num_comments: 41, url: 'https://i.redd.it/def.png', title: '', upvote_ratio: 0.94, created_utc: 0, removed_by_category: null, over_18: true, is_crosspostable: true },
  { subreddit: 'RealGirls', score: 1100, num_comments: 68, url: 'https://redgifs.com/watch/test2', title: '', upvote_ratio: 0.96, created_utc: 0, removed_by_category: null, over_18: true, is_crosspostable: true },
  { subreddit: 'RealGirls', score: 380, num_comments: 22, url: 'https://reddit.com/gallery/test', title: '', upvote_ratio: 0.92, created_utc: 0, removed_by_category: null, over_18: true, is_crosspostable: true },
  { subreddit: 'PetiteGW', score: 900, num_comments: 50, url: 'https://redgifs.com/watch/test3', title: '', upvote_ratio: 0.95, created_utc: 0, removed_by_category: null, over_18: true, is_crosspostable: true },
  { subreddit: 'PetiteGW', score: 1500, num_comments: 92, url: 'https://v.redd.it/test2', title: '', upvote_ratio: 0.98, created_utc: 0, removed_by_category: null, over_18: true, is_crosspostable: true },
];
