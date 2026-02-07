'use client';

import { useState } from 'react';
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
} from 'lucide-react';

/* ─── Mock competitor data ─── */
interface CompetitorProfile {
  username: string;
  isYou?: boolean;
  postingFrequency: number; // posts per week
  topSubreddits: { name: string; posts: number; avgScore: number }[];
  avgScore: number;
  totalKarma: number;
  contentTypes: { type: string; pct: number }[];
  peakHours: string[];
  bestDay: string;
  accountAge: string;
  verifiedSubs: number;
  insights: string[];
}

const mockCompetitors: CompetitorProfile[] = [
  {
    username: 'YourAccount',
    isYou: true,
    postingFrequency: 12,
    topSubreddits: [
      { name: 'GoneWild', posts: 45, avgScore: 320 },
      { name: 'RealGirls', posts: 32, avgScore: 180 },
      { name: 'PetiteGoneWild', posts: 28, avgScore: 410 },
      { name: 'AsiansGoneWild', posts: 15, avgScore: 95 },
    ],
    avgScore: 251,
    totalKarma: 48200,
    contentTypes: [
      { type: 'Image', pct: 45 },
      { type: 'GIF', pct: 30 },
      { type: 'Video', pct: 15 },
      { type: 'Gallery', pct: 10 },
    ],
    peakHours: ['8 AM', '12 PM', '6 PM'],
    bestDay: 'Tuesday',
    accountAge: '8 months',
    verifiedSubs: 4,
    insights: [],
  },
  {
    username: 'SunKissedVibes',
    postingFrequency: 22,
    topSubreddits: [
      { name: 'GoneWild', posts: 120, avgScore: 890 },
      { name: 'RealGirls', posts: 95, avgScore: 650 },
      { name: 'OnOff', posts: 80, avgScore: 1200 },
      { name: 'GodPussy', posts: 55, avgScore: 1800 },
    ],
    avgScore: 1135,
    totalKarma: 892000,
    contentTypes: [
      { type: 'Image', pct: 25 },
      { type: 'GIF', pct: 40 },
      { type: 'Video', pct: 25 },
      { type: 'Gallery', pct: 10 },
    ],
    peakHours: ['6 AM', '10 AM', '8 PM'],
    bestDay: 'Monday',
    accountAge: '2 years',
    verifiedSubs: 18,
    insights: [
      'Posts 83% more frequently than you',
      'Uses GIFs 33% more — GIFs get higher engagement',
      'Active in 3x more subreddits',
      'Verified in 14 more subs — huge reach advantage',
    ],
  },
  {
    username: 'MidnightMuse_',
    postingFrequency: 18,
    topSubreddits: [
      { name: 'PetiteGoneWild', posts: 88, avgScore: 720 },
      { name: 'adorableporn', posts: 65, avgScore: 510 },
      { name: 'BustyPetite', posts: 52, avgScore: 940 },
      { name: 'collegesluts', posts: 40, avgScore: 380 },
    ],
    avgScore: 638,
    totalKarma: 412000,
    contentTypes: [
      { type: 'Image', pct: 55 },
      { type: 'GIF', pct: 20 },
      { type: 'Video', pct: 10 },
      { type: 'Gallery', pct: 15 },
    ],
    peakHours: ['10 PM', '11 PM', '7 AM'],
    bestDay: 'Thursday',
    accountAge: '14 months',
    verifiedSubs: 11,
    insights: [
      'Posts at night — less competition, higher visibility',
      'Galleries get 15% of posts but 30% of engagement',
      'Dominates PetiteGoneWild — a sub you also post in',
      'Thursday posting pattern avoids weekend flood',
    ],
  },
  {
    username: 'VelvetRose99',
    postingFrequency: 8,
    topSubreddits: [
      { name: 'OnOff', posts: 35, avgScore: 2100 },
      { name: 'GoneWild', posts: 30, avgScore: 1500 },
      { name: 'RealGirls', posts: 20, avgScore: 1100 },
    ],
    avgScore: 1567,
    totalKarma: 320000,
    contentTypes: [
      { type: 'Image', pct: 70 },
      { type: 'GIF', pct: 15 },
      { type: 'Video', pct: 10 },
      { type: 'Gallery', pct: 5 },
    ],
    peakHours: ['7 AM', '12 PM'],
    bestDay: 'Wednesday',
    accountAge: '3 years',
    verifiedSubs: 22,
    insights: [
      'Posts LESS than you but scores 6x higher per post',
      'Quality over quantity strategy — fewer, better posts',
      'Verified in 22 subs — maximum distribution',
      'Focuses on only 3 high-traffic subs',
    ],
  },
  {
    username: 'CosmicCurvesXO',
    postingFrequency: 30,
    topSubreddits: [
      { name: 'curvy', posts: 150, avgScore: 280 },
      { name: 'thick', posts: 120, avgScore: 320 },
      { name: 'GoneWildPlus', posts: 90, avgScore: 450 },
      { name: 'BBW_Chubby', posts: 75, avgScore: 190 },
    ],
    avgScore: 310,
    totalKarma: 580000,
    contentTypes: [
      { type: 'Image', pct: 30 },
      { type: 'GIF', pct: 35 },
      { type: 'Video', pct: 30 },
      { type: 'Gallery', pct: 5 },
    ],
    peakHours: ['9 AM', '1 PM', '5 PM', '9 PM'],
    bestDay: 'Friday',
    accountAge: '18 months',
    verifiedSubs: 15,
    insights: [
      'Highest posting frequency — volume strategy',
      'Spread across 4 posting windows per day',
      'Almost equal split between image/GIF/video',
      'Friday posting captures weekend browsers',
    ],
  },
];

function getRadarData(selected: CompetitorProfile[]) {
  const you = selected.find((c) => c.isYou);
  if (!you || selected.length < 2) return [];

  const metrics = [
    { metric: 'Post Frequency', key: 'postingFrequency', max: 35 },
    { metric: 'Avg Score', key: 'avgScore', max: 2000 },
    { metric: 'Verified Subs', key: 'verifiedSubs', max: 25 },
    { metric: 'Sub Count', key: 'topSubreddits', max: 5 },
    { metric: 'Content Variety', key: 'contentTypes', max: 4 },
  ];

  return metrics.map((m) => {
    const row: Record<string, string | number> = { metric: m.metric };
    selected.forEach((c) => {
      let val: number;
      if (m.key === 'topSubreddits') val = (c.topSubreddits.length / m.max) * 100;
      else if (m.key === 'contentTypes') {
        const nonZero = c.contentTypes.filter((t) => t.pct > 10).length;
        val = (nonZero / m.max) * 100;
      } else {
        val = (((c as unknown as Record<string, number>)[m.key] as number) / m.max) * 100;
      }
      row[c.username] = Math.min(Math.round(val), 100);
    });
    return row;
  });
}

const COLORS = ['#FF4500', '#7C3AED', '#10B981', '#06B6D4', '#F59E0B'];

export default function CompetitorsPage() {
  const [searchInput, setSearchInput] = useState('');
  const [selectedUsernames, setSelectedUsernames] = useState<string[]>([
    'YourAccount',
    'SunKissedVibes',
  ]);
  const [expandedCard, setExpandedCard] = useState<string | null>(null);

  const selected = mockCompetitors.filter((c) => selectedUsernames.includes(c.username));
  const radarData = getRadarData(selected);

  const toggleCompetitor = (username: string) => {
    setSelectedUsernames((prev) =>
      prev.includes(username) ? prev.filter((u) => u !== username) : [...prev, username]
    );
  };

  const barData = selected.map((c) => ({
    name: c.username,
    avgScore: c.avgScore,
    frequency: c.postingFrequency,
    verified: c.verifiedSubs,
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
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <Input
                  placeholder="Enter Reddit username..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="w-64 border-white/10 bg-white/5 pl-10 text-white placeholder:text-white/30 focus:border-[#FF4500]/50 focus:ring-[#FF4500]/20"
                />
              </div>
              <Button className="bg-[#FF4500] hover:bg-[#FF5722] text-white">
                <Search className="mr-2 h-4 w-4" /> Analyze
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {/* Selector pills */}
        <div className="flex flex-wrap gap-2">
          {mockCompetitors.map((c, i) => (
            <button
              key={c.username}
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
          ))}
        </div>

        {/* Overview comparison cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Avg Score', icon: TrendingUp, key: 'avgScore' as const, fmt: (v: number) => v.toLocaleString() },
            { label: 'Posts/Week', icon: Calendar, key: 'postingFrequency' as const, fmt: (v: number) => String(v) },
            { label: 'Verified Subs', icon: Award, key: 'verifiedSubs' as const, fmt: (v: number) => String(v) },
            { label: 'Total Karma', icon: Zap, key: 'totalKarma' as const, fmt: (v: number) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v) },
          ].map((stat) => (
            <Card key={stat.label} className="border-white/10 bg-white/[0.03] backdrop-blur-sm">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 text-white/50 mb-3">
                  <stat.icon className="h-4 w-4" />
                  <span className="text-sm">{stat.label}</span>
                </div>
                <div className="space-y-2">
                  {selected.map((c, i) => (
                    <div key={c.username} className="flex items-center justify-between">
                      <span className="text-sm text-white/60 truncate" style={{ color: COLORS[mockCompetitors.findIndex((m) => m.username === c.username) % COLORS.length] }}>
                        u/{c.username}
                      </span>
                      <span className="text-lg font-bold text-white">{stat.fmt(c[stat.key] as number)}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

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
                  {selected.map((c, i) => (
                    <Radar
                      key={c.username}
                      name={c.username}
                      dataKey={c.username}
                      stroke={COLORS[mockCompetitors.findIndex((m) => m.username === c.username) % COLORS.length]}
                      fill={COLORS[mockCompetitors.findIndex((m) => m.username === c.username) % COLORS.length]}
                      fillOpacity={0.15}
                      strokeWidth={2}
                    />
                  ))}
                  <Legend wrapperStyle={{ color: 'rgba(255,255,255,0.7)' }} />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Bar chart - Avg Score comparison */}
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
                <Bar dataKey="frequency" name="Posts/Week" fill="#7C3AED" radius={[4, 4, 0, 0]} />
                <Bar dataKey="verified" name="Verified Subs" fill="#10B981" radius={[4, 4, 0, 0]} />
                <Legend wrapperStyle={{ color: 'rgba(255,255,255,0.7)' }} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Detailed competitor cards */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Users className="h-5 w-5 text-[#7C3AED]" /> Detailed Profiles
          </h2>
          {selected
            .filter((c) => !c.isYou)
            .map((comp, idx) => {
              const colorIdx = mockCompetitors.findIndex((m) => m.username === comp.username);
              const color = COLORS[colorIdx % COLORS.length];
              const isExpanded = expandedCard === comp.username;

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
                          {comp.username[0]}
                        </div>
                        <div>
                          <CardTitle className="text-white">u/{comp.username}</CardTitle>
                          <p className="text-sm text-white/40">{comp.accountAge} old · {comp.totalKarma >= 1000 ? `${(comp.totalKarma / 1000).toFixed(0)}k` : comp.totalKarma} karma</p>
                        </div>
                      </div>
                      {isExpanded ? <ChevronUp className="h-5 w-5 text-white/40" /> : <ChevronDown className="h-5 w-5 text-white/40" />}
                    </CardHeader>
                  </button>

                  {isExpanded && (
                    <CardContent className="border-t border-white/5 pt-4 space-y-6">
                      {/* Insights */}
                      {comp.insights.length > 0 && (
                        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                          <h4 className="mb-2 font-semibold text-amber-400 flex items-center gap-2">
                            <Zap className="h-4 w-4" /> What they&apos;re doing that you&apos;re not
                          </h4>
                          <ul className="space-y-1">
                            {comp.insights.map((insight, i) => (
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
                            {comp.topSubreddits.map((sub) => (
                              <div key={sub.name} className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2">
                                <span className="text-sm text-white/80">r/{sub.name}</span>
                                <div className="flex items-center gap-3 text-xs">
                                  <span className="text-white/40">{sub.posts} posts</span>
                                  <Badge variant="secondary" className="bg-white/10 text-white/70">
                                    avg {sub.avgScore}
                                  </Badge>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Content types + schedule */}
                        <div className="space-y-4">
                          <div>
                            <h4 className="mb-3 text-sm font-medium text-white/60">Content Mix</h4>
                            <div className="flex flex-wrap gap-2">
                              {comp.contentTypes.map((ct) => (
                                <div key={ct.type} className="rounded-lg bg-white/5 px-3 py-2 text-center">
                                  <div className="text-lg font-bold text-white">{ct.pct}%</div>
                                  <div className="text-xs text-white/40">{ct.type}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                          <div>
                            <h4 className="mb-2 text-sm font-medium text-white/60">Schedule</h4>
                            <div className="flex items-center gap-2 text-sm">
                              <Clock className="h-4 w-4 text-white/40" />
                              <span className="text-white/70">
                                Peak: {comp.peakHours.join(', ')} · Best day: {comp.bestDay}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  )}
                </Card>
              );
            })}
        </div>
      </div>
      <Footer />
    </div>
  );
}
