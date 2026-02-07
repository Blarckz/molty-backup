'use client';

import { useState, useCallback, FormEvent } from 'react';
import Link from 'next/link';
import Navbar from '@/app/components/Navbar';
import Footer from '@/app/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend,
} from 'recharts';
import {
  Search, Users, TrendingUp, Clock, Target, ArrowLeft,
  BarChart3, Zap, Calendar, Award, ChevronDown, ChevronUp,
  Loader2, X, AlertCircle, UserPlus,
} from 'lucide-react';

/* ─── Types matching API response ─── */
interface ScanProfile {
  name: string;
  iconUrl: string | null;
  linkKarma: number;
  commentKarma: number;
  totalKarma: number;
  created: string | null;
  isVerified: boolean;
  hasVerifiedEmail: boolean;
  accountAgeDays: number;
}

interface ScanStats {
  totalPosts: number;
  totalComments: number;
  postsPerDay: number;
  commentsPerDay: number;
  avgPostScore: number;
  avgCommentScore: number;
  mostActiveSubreddit: string | null;
  mostActiveHour: number | null;
  mostActiveDay: string | null;
}

interface SubredditBreakdown {
  subreddit: string;
  postCount: number;
  commentCount: number;
  totalScore: number;
  avgScore: number;
}

interface TopPost {
  id: string;
  subreddit: string;
  title: string;
  score: number;
  numComments: number;
  url: string;
  createdUtc: string;
  permalink: string;
  isNsfw: boolean;
}

interface RedgifsStats {
  totalViews: number;
  totalLikes: number;
  gifCount: number;
  topGifs: Array<{
    id: string;
    views: number;
    likes: number;
    tags: string[];
  }>;
}

interface ScanResult {
  profile: ScanProfile;
  stats: ScanStats;
  subredditBreakdown: SubredditBreakdown[];
  topPosts: TopPost[];
  redgifsStats: RedgifsStats | null;
  activityHeatmap: Array<{ day: number; hour: number; count: number }>;
  rtsScore: number;
  percentileRank: number;
  redgifsViews: number;
  removalRate: number;
  scannedAt: string;
}

/* ─── Competitor wrapper used in UI ─── */
interface Competitor {
  username: string;
  isYou?: boolean;
  scan: ScanResult;
  loading?: false;
}

interface CompetitorLoading {
  username: string;
  loading: true;
}

type CompetitorEntry = Competitor | CompetitorLoading;

/* ─── Helper: format account age ─── */
function formatAge(days: number): string {
  if (days >= 365) {
    const years = Math.floor(days / 365);
    const months = Math.floor((days % 365) / 30);
    return months > 0 ? `${years}y ${months}mo` : `${years}y`;
  }
  if (days >= 30) {
    const months = Math.floor(days / 30);
    return `${months} month${months !== 1 ? 's' : ''}`;
  }
  return `${days} day${days !== 1 ? 's' : ''}`;
}

/* ─── Helper: format hour ─── */
function formatHour(h: number | null): string {
  if (h === null) return '—';
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hr = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${hr} ${ampm}`;
}

/* ─── Derive radar data from real scans ─── */
function getRadarData(competitors: Competitor[]) {
  if (competitors.length < 2) return [];

  const metrics: Array<{
    metric: string;
    getValue: (c: Competitor) => number;
    max: number;
  }> = [
    {
      metric: 'Post Frequency',
      getValue: (c) => c.scan.stats.postsPerDay * 7, // posts per week
      max: 35,
    },
    {
      metric: 'Avg Score',
      getValue: (c) => c.scan.stats.avgPostScore,
      max: 2000,
    },
    {
      metric: 'Subreddits',
      getValue: (c) => c.scan.subredditBreakdown.length,
      max: 15,
    },
    {
      metric: 'Total Karma',
      getValue: (c) => c.scan.profile.totalKarma,
      max: 1000000,
    },
    {
      metric: 'RTS Score',
      getValue: (c) => c.scan.rtsScore,
      max: 1000,
    },
  ];

  return metrics.map((m) => {
    const row: Record<string, string | number> = { metric: m.metric };
    competitors.forEach((c) => {
      const raw = m.getValue(c);
      row[c.username] = Math.min(Math.round((raw / m.max) * 100), 100);
    });
    return row;
  });
}

/* ─── Generate comparison insights ─── */
function generateInsights(you: Competitor, them: Competitor): string[] {
  const insights: string[] = [];
  const youStats = you.scan.stats;
  const themStats = them.scan.stats;

  // Posting frequency comparison
  const youFreq = youStats.postsPerDay * 7;
  const themFreq = themStats.postsPerDay * 7;
  if (themFreq > 0 && youFreq > 0) {
    const freqDiff = Math.round(((themFreq - youFreq) / youFreq) * 100);
    if (freqDiff > 20) {
      insights.push(`Posts ${freqDiff}% more frequently than you (${themFreq.toFixed(1)} vs ${youFreq.toFixed(1)} posts/week)`);
    } else if (freqDiff < -20) {
      insights.push(`Posts ${Math.abs(freqDiff)}% LESS frequently — quality over quantity strategy`);
    }
  }

  // Average score comparison
  if (youStats.avgPostScore > 0 && themStats.avgPostScore > 0) {
    const scoreDiff = Math.round(((themStats.avgPostScore - youStats.avgPostScore) / youStats.avgPostScore) * 100);
    if (scoreDiff > 30) {
      insights.push(`Gets ${scoreDiff}% higher avg score per post (${themStats.avgPostScore} vs ${youStats.avgPostScore})`);
    } else if (scoreDiff < -30) {
      insights.push(`Your avg score is ${Math.abs(scoreDiff)}% higher — your content engages more per post`);
    }
  }

  // Subreddit overlap & diversity
  const youSubs = new Set(you.scan.subredditBreakdown.map((s) => s.subreddit));
  const themSubs = new Set(them.scan.subredditBreakdown.map((s) => s.subreddit));
  const overlap = [...youSubs].filter((s) => themSubs.has(s));
  const themOnly = [...themSubs].filter((s) => !youSubs.has(s));

  if (overlap.length > 0) {
    insights.push(`Competes in ${overlap.length} same sub${overlap.length > 1 ? 's' : ''}: r/${overlap.slice(0, 3).join(', r/')}`);
  }
  if (themOnly.length > 2) {
    insights.push(`Active in ${themOnly.length} subs you're not in — consider: r/${themOnly.slice(0, 3).join(', r/')}`);
  }

  // Karma comparison
  if (you.scan.profile.totalKarma > 0) {
    const karmaRatio = them.scan.profile.totalKarma / you.scan.profile.totalKarma;
    if (karmaRatio > 3) {
      insights.push(`Has ${karmaRatio.toFixed(0)}x your total karma — established authority advantage`);
    }
  }

  // Posting schedule
  if (themStats.mostActiveDay && youStats.mostActiveDay && themStats.mostActiveDay !== youStats.mostActiveDay) {
    insights.push(`Posts on ${themStats.mostActiveDay}s — different from your ${youStats.mostActiveDay} pattern`);
  }
  if (themStats.mostActiveHour !== null) {
    insights.push(`Peak posting time: ${formatHour(themStats.mostActiveHour)} UTC`);
  }

  // RedGIFs comparison
  if (them.scan.redgifsViews > 0 && you.scan.redgifsViews === 0) {
    insights.push(`Gets ${them.scan.redgifsViews.toLocaleString()} RedGIFs views — you're not using RedGIFs yet`);
  } else if (them.scan.redgifsViews > 0 && you.scan.redgifsViews > 0) {
    const vDiff = Math.round(((them.scan.redgifsViews - you.scan.redgifsViews) / you.scan.redgifsViews) * 100);
    if (vDiff > 50) {
      insights.push(`Gets ${vDiff}% more RedGIFs views than you`);
    }
  }

  // RTS score
  if (them.scan.rtsScore > you.scan.rtsScore + 100) {
    insights.push(`Higher trust score (${them.scan.rtsScore} vs ${you.scan.rtsScore}) — more established with Reddit`);
  }

  // Removal rate
  if (them.scan.removalRate < you.scan.removalRate && you.scan.removalRate > 5) {
    insights.push(`Lower removal rate (${them.scan.removalRate}% vs ${you.scan.removalRate}%) — better rule compliance`);
  }

  return insights.slice(0, 6); // cap at 6 insights
}

const COLORS = ['#FF4500', '#7C3AED', '#10B981', '#06B6D4', '#F59E0B', '#EC4899', '#8B5CF6', '#14B8A6'];

export default function CompetitorsPage() {
  const [searchInput, setSearchInput] = useState('');
  const [competitors, setCompetitors] = useState<CompetitorEntry[]>([]);
  const [selectedUsernames, setSelectedUsernames] = useState<string[]>([]);
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  /* ─── Scan a username via the API ─── */
  const scanUser = useCallback(async (username: string, isYou: boolean = false) => {
    const clean = username.trim().replace(/^u\//, '').replace(/^\/u\//, '');
    if (!clean) return;

    // Don't scan duplicates
    if (competitors.some((c) => c.username.toLowerCase() === clean.toLowerCase())) {
      setError(`u/${clean} is already added`);
      return;
    }

    setError(null);

    // Add loading placeholder
    setCompetitors((prev) => [...prev, { username: clean, loading: true }]);
    setSelectedUsernames((prev) => [...prev, clean]);

    try {
      const res = await fetch(`/api/reddit/scan?username=${encodeURIComponent(clean)}`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({ error: 'Scan failed' }));
        throw new Error(data.error || `Scan failed (${res.status})`);
      }
      const scan: ScanResult = await res.json();

      setCompetitors((prev) =>
        prev.map((c) =>
          c.username.toLowerCase() === clean.toLowerCase()
            ? { username: scan.profile.name || clean, isYou, scan, loading: false as const }
            : c
        )
      );
      // Update username in selection in case API returned canonical name
      if (scan.profile.name && scan.profile.name !== clean) {
        setSelectedUsernames((prev) =>
          prev.map((u) => (u.toLowerCase() === clean.toLowerCase() ? scan.profile.name : u))
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Scan failed');
      // Remove failed entry
      setCompetitors((prev) => prev.filter((c) => c.username.toLowerCase() !== clean.toLowerCase()));
      setSelectedUsernames((prev) => prev.filter((u) => u.toLowerCase() !== clean.toLowerCase()));
    }
  }, [competitors]);

  /* ─── Remove a competitor ─── */
  const removeCompetitor = useCallback((username: string) => {
    setCompetitors((prev) => prev.filter((c) => c.username !== username));
    setSelectedUsernames((prev) => prev.filter((u) => u !== username));
  }, []);

  /* ─── Handle search form submit ─── */
  const handleSearch = useCallback((e: FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) return;

    // If no competitors yet, first one is "you"
    const isFirst = competitors.length === 0;
    scanUser(searchInput, isFirst);
    setSearchInput('');
  }, [searchInput, competitors.length, scanUser]);

  /* ─── Derived data ─── */
  const loadedCompetitors = competitors.filter((c): c is Competitor => !c.loading);
  const selected = loadedCompetitors.filter((c) => selectedUsernames.includes(c.username));
  const youAccount = selected.find((c) => c.isYou);
  const radarData = getRadarData(selected);

  const toggleCompetitor = (username: string) => {
    setSelectedUsernames((prev) =>
      prev.includes(username) ? prev.filter((u) => u !== username) : [...prev, username]
    );
  };

  const barData = selected.map((c) => ({
    name: c.username.length > 14 ? c.username.slice(0, 12) + '…' : c.username,
    avgScore: c.scan.stats.avgPostScore,
    'Posts/Week': +(c.scan.stats.postsPerDay * 7).toFixed(1),
    'RTS Score': c.scan.rtsScore,
  }));

  return (
    <div className="min-h-screen bg-[#060411] text-white">
      <Navbar />

      {/* Header */}
      <div className="bg-[#060411]/80 backdrop-blur-xl pt-20">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Link href="/dashboard" className="mb-4 inline-flex items-center gap-2 text-sm text-white/50 hover:text-white transition-colors">
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Link>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold">
                <span className="bg-gradient-to-r from-[#FF4500] to-[#7C3AED] bg-clip-text text-transparent">
                  Competitor
                </span>{' '}
                Tracking
              </h1>
              <p className="mt-1 text-white/50">
                See what top creators are doing — and what you&apos;re missing
              </p>
            </div>
            <form onSubmit={handleSearch} className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <Input
                  placeholder={competitors.length === 0 ? 'Your Reddit username first...' : 'Add competitor username...'}
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="w-64 border-white/10 bg-white/5 pl-10 text-white placeholder:text-white/30 focus:border-[#FF4500]/50 focus:ring-[#FF4500]/20"
                />
              </div>
              <Button type="submit" className="bg-[#FF4500] hover:bg-[#FF5722] text-white" disabled={!searchInput.trim()}>
                {competitors.length === 0 ? (
                  <><UserPlus className="mr-2 h-4 w-4" /> Set as You</>
                ) : (
                  <><Search className="mr-2 h-4 w-4" /> Analyze</>
                )}
              </Button>
            </form>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {/* Error banner */}
        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3">
            <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0" />
            <span className="text-sm text-red-300">{error}</span>
            <button onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-red-300">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Empty state */}
        {competitors.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#FF4500]/10 border border-[#FF4500]/20">
              <Users className="h-10 w-10 text-[#FF4500]" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Start by scanning your account</h2>
            <p className="text-white/50 max-w-md mb-6">
              Enter your Reddit username above to set a baseline, then add competitor usernames to compare against.
            </p>
            <div className="flex flex-wrap gap-2 text-sm text-white/30">
              <span className="rounded-full border border-white/10 px-3 py-1">1. Add your username</span>
              <span className="text-white/20">→</span>
              <span className="rounded-full border border-white/10 px-3 py-1">2. Add competitors</span>
              <span className="text-white/20">→</span>
              <span className="rounded-full border border-white/10 px-3 py-1">3. Compare &amp; learn</span>
            </div>
          </div>
        )}

        {/* Loading indicators for scanning users */}
        {competitors.some((c) => c.loading) && (
          <div className="space-y-3">
            {competitors.filter((c) => c.loading).map((c) => (
              <div key={c.username} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] backdrop-blur-sm px-4 py-3">
                <Loader2 className="h-5 w-5 animate-spin text-[#FF4500]" />
                <span className="text-white/70">Scanning u/{c.username}...</span>
                <span className="text-xs text-white/30">This may take 10-20 seconds</span>
              </div>
            ))}
          </div>
        )}

        {/* Selector pills */}
        {loadedCompetitors.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {loadedCompetitors.map((c, i) => (
              <div key={c.username} className="flex items-center gap-1">
                <button
                  onClick={() => toggleCompetitor(c.username)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
                    selectedUsernames.includes(c.username)
                      ? 'text-white shadow-lg'
                      : 'border border-white/10 bg-white/5 text-white/50 hover:border-white/20'
                  }`}
                  style={
                    selectedUsernames.includes(c.username)
                      ? { backgroundColor: COLORS[i % COLORS.length] + '30', borderColor: COLORS[i % COLORS.length], border: '1px solid' }
                      : {}
                  }
                >
                  {c.isYou ? '⭐ ' : ''}
                  u/{c.username}
                </button>
                <button
                  onClick={() => removeCompetitor(c.username)}
                  className="rounded-full p-1 text-white/20 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                  title="Remove"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Overview comparison cards */}
        {selected.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Avg Score', icon: TrendingUp, getValue: (c: Competitor) => c.scan.stats.avgPostScore, fmt: (v: number) => v.toLocaleString() },
              { label: 'Posts/Week', icon: Calendar, getValue: (c: Competitor) => +(c.scan.stats.postsPerDay * 7).toFixed(1), fmt: (v: number) => String(v) },
              { label: 'RTS Score', icon: Award, getValue: (c: Competitor) => c.scan.rtsScore, fmt: (v: number) => `${v}/1000` },
              { label: 'Total Karma', icon: Zap, getValue: (c: Competitor) => c.scan.profile.totalKarma, fmt: (v: number) => v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v) },
            ].map((stat) => (
              <Card key={stat.label} className="border-white/10 bg-white/[0.03] backdrop-blur-sm">
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 text-white/50 mb-3">
                    <stat.icon className="h-4 w-4" />
                    <span className="text-sm">{stat.label}</span>
                  </div>
                  <div className="space-y-2">
                    {selected.map((c) => {
                      const idx = loadedCompetitors.findIndex((lc) => lc.username === c.username);
                      return (
                        <div key={c.username} className="flex items-center justify-between">
                          <span className="text-sm truncate" style={{ color: COLORS[idx % COLORS.length] }}>
                            {c.isYou ? '⭐ ' : ''}u/{c.username}
                          </span>
                          <span className="text-lg font-bold text-white">{stat.fmt(stat.getValue(c))}</span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Radar chart comparison */}
        {radarData.length > 0 && (
          <Card className="border-white/10 bg-white/[0.03] backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <Target className="h-5 w-5 text-[#7C3AED]" /> Head-to-Head Comparison
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
                  <PolarGrid stroke="rgba(255,255,255,0.1)" />
                  <PolarAngleAxis dataKey="metric" tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 12 }} />
                  <PolarRadiusAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} domain={[0, 100]} />
                  {selected.map((c) => {
                    const idx = loadedCompetitors.findIndex((lc) => lc.username === c.username);
                    return (
                      <Radar
                        key={c.username}
                        name={c.isYou ? `⭐ ${c.username}` : c.username}
                        dataKey={c.username}
                        stroke={COLORS[idx % COLORS.length]}
                        fill={COLORS[idx % COLORS.length]}
                        fillOpacity={0.15}
                        strokeWidth={2}
                      />
                    );
                  })}
                  <Legend wrapperStyle={{ color: 'rgba(255,255,255,0.7)' }} />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Bar chart */}
        {barData.length > 0 && (
          <Card className="border-white/10 bg-white/[0.03] backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <BarChart3 className="h-5 w-5 text-[#FF4500]" /> Score &amp; Activity Comparison
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 12 }} />
                  <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1a1030', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#fff' }}
                  />
                  <Bar dataKey="avgScore" name="Avg Score" fill="#FF4500" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Posts/Week" name="Posts/Week" fill="#7C3AED" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="RTS Score" name="RTS Score" fill="#10B981" radius={[4, 4, 0, 0]} />
                  <Legend wrapperStyle={{ color: 'rgba(255,255,255,0.7)' }} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Detailed competitor cards */}
        {selected.filter((c) => !c.isYou).length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Users className="h-5 w-5 text-[#7C3AED]" /> Detailed Profiles
            </h2>
            {selected
              .filter((c) => !c.isYou)
              .map((comp) => {
                const idx = loadedCompetitors.findIndex((lc) => lc.username === comp.username);
                const color = COLORS[idx % COLORS.length];
                const isExpanded = expandedCard === comp.username;
                const insights = youAccount ? generateInsights(youAccount, comp) : [];
                const postsPerWeek = +(comp.scan.stats.postsPerDay * 7).toFixed(1);

                return (
                  <Card key={comp.username} className="border-white/10 bg-white/[0.03] backdrop-blur-sm overflow-hidden">
                    <button
                      className="w-full text-left"
                      onClick={() => setExpandedCard(isExpanded ? null : comp.username)}
                    >
                      <CardHeader className="flex flex-row items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div
                            className="flex h-10 w-10 items-center justify-center rounded-full text-white font-bold"
                            style={{ backgroundColor: color + '30', border: `2px solid ${color}` }}
                          >
                            {comp.scan.profile.iconUrl ? (
                              <img
                                src={comp.scan.profile.iconUrl}
                                alt={comp.username}
                                className="h-full w-full rounded-full object-cover"
                              />
                            ) : (
                              comp.username[0].toUpperCase()
                            )}
                          </div>
                          <div>
                            <CardTitle className="text-white">u/{comp.username}</CardTitle>
                            <p className="text-sm text-white/40">
                              {formatAge(comp.scan.profile.accountAgeDays)} old · {comp.scan.profile.totalKarma >= 1000 ? `${(comp.scan.profile.totalKarma / 1000).toFixed(0)}k` : comp.scan.profile.totalKarma} karma · {postsPerWeek} posts/week
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant="secondary" className="bg-white/10 text-white/70">
                            RTS {comp.scan.rtsScore}
                          </Badge>
                          <Badge variant="secondary" className="bg-white/10 text-white/70">
                            Top {100 - comp.scan.percentileRank}%
                          </Badge>
                          {isExpanded ? <ChevronUp className="h-5 w-5 text-white/40" /> : <ChevronDown className="h-5 w-5 text-white/40" />}
                        </div>
                      </CardHeader>
                    </button>

                    {isExpanded && (
                      <CardContent className="border-t border-white/5 pt-4 space-y-6">
                        {/* Insights (only when "you" is set) */}
                        {insights.length > 0 && (
                          <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                            <h4 className="mb-2 font-semibold text-amber-400 flex items-center gap-2">
                              <Zap className="h-4 w-4" /> What they&apos;re doing that you&apos;re not
                            </h4>
                            <ul className="space-y-1">
                              {insights.map((insight, i) => (
                                <li key={i} className="text-sm text-white/70 flex items-start gap-2">
                                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-amber-400 flex-shrink-0" />
                                  {insight}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                          {/* Top subreddits */}
                          <div>
                            <h4 className="mb-3 text-sm font-medium text-white/60">Top Subreddits</h4>
                            <div className="space-y-2">
                              {comp.scan.subredditBreakdown.slice(0, 8).map((sub) => (
                                <div key={sub.subreddit} className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2">
                                  <span className="text-sm text-white/80">r/{sub.subreddit}</span>
                                  <div className="flex items-center gap-3 text-xs">
                                    <span className="text-white/40">{sub.postCount} posts</span>
                                    <Badge variant="secondary" className="bg-white/10 text-white/70">
                                      avg {sub.avgScore}
                                    </Badge>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Stats + schedule */}
                          <div className="space-y-4">
                            {/* Top posts */}
                            {comp.scan.topPosts.length > 0 && (
                              <div>
                                <h4 className="mb-3 text-sm font-medium text-white/60">Top Posts</h4>
                                <div className="space-y-2">
                                  {comp.scan.topPosts.slice(0, 3).map((post) => (
                                    <a
                                      key={post.id}
                                      href={`https://reddit.com${post.permalink}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="block rounded-lg bg-white/5 px-3 py-2 hover:bg-white/10 transition-colors"
                                    >
                                      <div className="text-sm text-white/80 truncate">{post.title}</div>
                                      <div className="flex items-center gap-3 text-xs text-white/40 mt-1">
                                        <span>r/{post.subreddit}</span>
                                        <span>⬆ {post.score.toLocaleString()}</span>
                                        <span>💬 {post.numComments}</span>
                                      </div>
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* RedGIFs stats */}
                            {comp.scan.redgifsStats && (
                              <div>
                                <h4 className="mb-3 text-sm font-medium text-white/60">RedGIFs Performance</h4>
                                <div className="flex flex-wrap gap-2">
                                  <div className="rounded-lg bg-white/5 px-3 py-2 text-center">
                                    <div className="text-lg font-bold text-white">{comp.scan.redgifsStats.totalViews.toLocaleString()}</div>
                                    <div className="text-xs text-white/40">Views</div>
                                  </div>
                                  <div className="rounded-lg bg-white/5 px-3 py-2 text-center">
                                    <div className="text-lg font-bold text-white">{comp.scan.redgifsStats.totalLikes.toLocaleString()}</div>
                                    <div className="text-xs text-white/40">Likes</div>
                                  </div>
                                  <div className="rounded-lg bg-white/5 px-3 py-2 text-center">
                                    <div className="text-lg font-bold text-white">{comp.scan.redgifsStats.gifCount}</div>
                                    <div className="text-xs text-white/40">GIFs</div>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Schedule */}
                            <div>
                              <h4 className="mb-2 text-sm font-medium text-white/60">Schedule</h4>
                              <div className="flex items-center gap-2 text-sm">
                                <Clock className="h-4 w-4 text-white/40" />
                                <span className="text-white/70">
                                  Peak: {formatHour(comp.scan.stats.mostActiveHour)} UTC · Best day: {comp.scan.stats.mostActiveDay || '—'}
                                </span>
                              </div>
                              {comp.scan.removalRate > 0 && (
                                <div className="flex items-center gap-2 text-sm mt-2">
                                  <AlertCircle className="h-4 w-4 text-white/40" />
                                  <span className="text-white/70">
                                    Removal rate: <span className={comp.scan.removalRate > 10 ? 'text-red-400' : 'text-green-400'}>{comp.scan.removalRate}%</span>
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    )}
                  </Card>
                );
              })}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
