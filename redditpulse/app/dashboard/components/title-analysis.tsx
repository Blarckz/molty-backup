'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { Type, TrendingUp, Sparkles, Lightbulb } from 'lucide-react';

interface Post {
  title: string;
  subreddit: string;
  score: number;
  num_comments: number;
  url: string;
  [key: string]: unknown;
}

interface AccountData {
  posts: Post[];
  [key: string]: unknown;
}

interface RealData {
  accounts: Record<string, AccountData>;
}

/* Stop words to filter out */
const STOP_WORDS = new Set([
  'i', 'me', 'my', 'we', 'our', 'you', 'your', 'he', 'she', 'it', 'they', 'them',
  'this', 'that', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has',
  'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might',
  'shall', 'can', 'a', 'an', 'the', 'and', 'but', 'or', 'if', 'in', 'on', 'at',
  'to', 'for', 'of', 'with', 'by', 'from', 'as', 'into', 'through', 'about', 'up',
  'out', 'off', 'than', 'too', 'very', 'just', 'so', 'no', 'not', 'only', 'same',
  'what', 'when', 'where', 'how', 'all', 'each', 'every', 'both', 'few', 'more',
  'most', 'other', 'some', 'such', 'here', 'there', 'then', 'once', 'im', 'dont',
  'its', 'like', 'get', 'got', 'still', 'ever', 'even', 'also', 'really', 'one',
  'two', 'three', 'much', 'now', 'after', 'before', 'over', 'between', 'want',
]);

function extractKeywords(title: string): string[] {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

/* AI-suggested title templates */
const SUGGESTED_TEMPLATES: Record<string, string[]> = {
  default: [
    'Would you [action] my [body part]?',
    'POV: [scenario]',
    'First time posting here… am I welcome?',
    'Do you like [adjective] girls?',
    '[Number] reasons to [action] 😈',
    'I need someone to [action]',
    'Rate my [body part] 1-10',
    'Can I be your [role]?',
  ],
};

export default function TitleAnalysis({ data }: { data?: RealData }) {
  const [selectedSub, setSelectedSub] = useState<string>('all');

  const allPosts = useMemo(() => {
    const posts: Post[] = [];
    if (data?.accounts) {
      Object.values(data.accounts).forEach((acc) => {
        acc.posts?.forEach((p) => posts.push(p));
      });
    }
    return posts.length > 0 ? posts : mockPosts;
  }, [data]);

  const subreddits = useMemo(() => {
    const subs = new Set<string>();
    allPosts.forEach((p) => {
      if (!p.subreddit.startsWith('u_')) subs.add(p.subreddit);
    });
    return Array.from(subs).sort();
  }, [allPosts]);

  const filteredPosts = useMemo(
    () => (selectedSub === 'all' ? allPosts : allPosts.filter((p) => p.subreddit === selectedSub)),
    [allPosts, selectedSub]
  );

  // Compute keyword stats
  const keywordStats = useMemo(() => {
    const kw: Record<string, { count: number; totalScore: number; posts: number[] }> = {};
    filteredPosts.forEach((p) => {
      const keywords = extractKeywords(p.title);
      const unique = new Set(keywords);
      unique.forEach((word) => {
        if (!kw[word]) kw[word] = { count: 0, totalScore: 0, posts: [] };
        kw[word].count += 1;
        kw[word].totalScore += p.score;
        kw[word].posts.push(p.score);
      });
    });

    const avgOverall = filteredPosts.length > 0
      ? filteredPosts.reduce((s, p) => s + p.score, 0) / filteredPosts.length
      : 1;

    return Object.entries(kw)
      .filter(([, s]) => s.count >= 2)
      .map(([word, s]) => ({
        word,
        count: s.count,
        avgScore: Math.round(s.totalScore / s.count),
        multiplier: Number((s.totalScore / s.count / Math.max(avgOverall, 1)).toFixed(1)),
      }))
      .sort((a, b) => b.avgScore - a.avgScore);
  }, [filteredPosts]);

  const topKeywords = keywordStats.slice(0, 15);
  const chartData = topKeywords.slice(0, 10).map((kw) => ({
    word: kw.word,
    avgScore: kw.avgScore,
    count: kw.count,
  }));

  return (
    <Card className="border-white/10 bg-white/[0.03] backdrop-blur-sm">
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <CardTitle className="flex items-center gap-2 text-white">
            <div className="rounded-lg bg-[#7C3AED]/10 p-2">
              <Type className="h-5 w-5 text-[#7C3AED]" />
            </div>
            Title Keyword Analysis
          </CardTitle>
          <select
            value={selectedSub}
            onChange={(e) => setSelectedSub(e.target.value)}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-white focus:border-[#7C3AED]/50 focus:outline-none"
          >
            <option value="all" className="bg-[#1a1030]">All Subreddits</option>
            {subreddits.map((sub) => (
              <option key={sub} value={sub} className="bg-[#1a1030]">
                r/{sub}
              </option>
            ))}
          </select>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Top keywords ranked list */}
        <div>
          <h4 className="mb-3 text-sm font-medium text-white/50 flex items-center gap-2">
            <TrendingUp className="h-4 w-4" /> Top Performing Keywords
          </h4>
          <div className="space-y-2">
            {topKeywords.slice(0, 8).map((kw, i) => (
              <div
                key={kw.word}
                className="flex items-center justify-between rounded-lg bg-white/[0.02] border border-white/5 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white/60">
                    {i + 1}
                  </span>
                  <span className="font-medium text-white">&quot;{kw.word}&quot;</span>
                  <span className="text-xs text-white/30">in {kw.count} posts</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-white/60">
                    avg <span className="font-bold text-white">{kw.avgScore}</span>
                  </span>
                  {kw.multiplier >= 1.3 && (
                    <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 text-xs">
                      {kw.multiplier}x
                    </Badge>
                  )}
                  {kw.multiplier < 0.7 && (
                    <Badge className="bg-red-500/20 text-red-400 border-red-500/30 text-xs">
                      {kw.multiplier}x
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bar chart */}
        {chartData.length > 0 && (
          <div>
            <h4 className="mb-3 text-sm font-medium text-white/50">
              Average Score by Keyword
            </h4>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis type="number" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
                <YAxis
                  dataKey="word"
                  type="category"
                  width={100}
                  tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1a1030',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 8,
                    color: '#fff',
                  }}
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  formatter={((value: any, name: any) => [
                    name === 'avgScore' ? `${value} avg score` : `${value} posts`,
                    name === 'avgScore' ? 'Avg Score' : 'Posts',
                  ]) as any}
                />
                <Bar dataKey="avgScore" fill="url(#kwGradient)" radius={[0, 6, 6, 0]} />
                <defs>
                  <linearGradient id="kwGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#7C3AED" />
                    <stop offset="100%" stopColor="#FF4500" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Insight callouts */}
        {topKeywords.length > 0 && (
          <div className="rounded-xl border border-purple-500/20 bg-purple-500/5 p-4">
            <h4 className="mb-2 font-semibold text-purple-400 flex items-center gap-2">
              <Sparkles className="h-4 w-4" /> Key Insights
            </h4>
            <ul className="space-y-1 text-sm text-white/70">
              {topKeywords
                .filter((kw) => kw.multiplier >= 1.5)
                .slice(0, 3)
                .map((kw) => (
                  <li key={kw.word} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-purple-400 flex-shrink-0" />
                    Posts with &quot;<span className="font-semibold text-white">{kw.word}</span>&quot; get{' '}
                    <span className="font-bold text-emerald-400">{kw.multiplier}x</span> more upvotes
                  </li>
                ))}
            </ul>
          </div>
        )}

        {/* AI-suggested templates */}
        <div>
          <h4 className="mb-3 text-sm font-medium text-white/50 flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-amber-400" /> AI-Suggested Title Templates
          </h4>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {SUGGESTED_TEMPLATES.default.map((template, i) => (
              <div
                key={i}
                className="rounded-lg border border-white/5 bg-white/[0.02] px-4 py-3 text-sm text-white/70 hover:border-amber-500/20 hover:bg-amber-500/5 transition-colors cursor-pointer"
              >
                &quot;{template}&quot;
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/* Mock data fallback */
const mockPosts: Post[] = [
  { title: 'Would you lick my perfect body?', subreddit: 'GoneWild', score: 1200, num_comments: 85, url: '' },
  { title: 'POV: I ride you all night', subreddit: 'GoneWild', score: 980, num_comments: 67, url: '' },
  { title: 'First time showing my curves here', subreddit: 'RealGirls', score: 750, num_comments: 45, url: '' },
  { title: 'Do you like petite girls?', subreddit: 'PetiteGW', score: 1500, num_comments: 102, url: '' },
  { title: 'Rate my body 1-10', subreddit: 'RealGirls', score: 620, num_comments: 55, url: '' },
  { title: 'Can I be your perfect little girl?', subreddit: 'PetiteGW', score: 1100, num_comments: 78, url: '' },
  { title: 'Spreading for the first time', subreddit: 'GoneWild', score: 880, num_comments: 62, url: '' },
  { title: 'Need someone to lick every inch', subreddit: 'GoneWild', score: 1350, num_comments: 95, url: '' },
  { title: 'My body is ready for you', subreddit: 'RealGirls', score: 560, num_comments: 38, url: '' },
  { title: 'Rate my curves, be honest', subreddit: 'curvy', score: 420, num_comments: 28, url: '' },
];
