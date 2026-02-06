'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from 'recharts';
import { TrendingUp, Flame, Zap, Globe, ArrowUpRight, Users, BarChart3 } from 'lucide-react';

/* ─── Mock trending data ─── */
interface TrendingSub {
  name: string;
  subscribers: string;
  growth: number; // percentage
  growthData: { day: string; subs: number }[];
  niche: string;
  hot: boolean;
}

interface TrendingTheme {
  theme: string;
  posts24h: number;
  avgScore: number;
  change: number; // percentage
  emoji: string;
}

interface RisingNiche {
  name: string;
  description: string;
  topSubs: string[];
  opportunity: 'high' | 'medium' | 'low';
  weeklyGrowth: number;
}

const trendingSubs: TrendingSub[] = [
  {
    name: 'FitandNatural',
    subscribers: '892k',
    growth: 12.5,
    growthData: [
      { day: 'Mon', subs: 780 }, { day: 'Tue', subs: 820 }, { day: 'Wed', subs: 890 },
      { day: 'Thu', subs: 850 }, { day: 'Fri', subs: 920 }, { day: 'Sat', subs: 1100 }, { day: 'Sun', subs: 1050 },
    ],
    niche: 'Fitness',
    hot: true,
  },
  {
    name: 'GoneWildSmiles',
    subscribers: '1.2M',
    growth: 8.3,
    growthData: [
      { day: 'Mon', subs: 450 }, { day: 'Tue', subs: 520 }, { day: 'Wed', subs: 580 },
      { day: 'Thu', subs: 610 }, { day: 'Fri', subs: 690 }, { day: 'Sat', subs: 750 }, { day: 'Sun', subs: 820 },
    ],
    niche: 'General',
    hot: true,
  },
  {
    name: 'WorkGoneWild',
    subscribers: '456k',
    growth: 15.2,
    growthData: [
      { day: 'Mon', subs: 320 }, { day: 'Tue', subs: 380 }, { day: 'Wed', subs: 420 },
      { day: 'Thu', subs: 490 }, { day: 'Fri', subs: 560 }, { day: 'Sat', subs: 520 }, { day: 'Sun', subs: 610 },
    ],
    niche: 'Roleplay',
    hot: true,
  },
  {
    name: 'AthleticBabes',
    subscribers: '345k',
    growth: 6.7,
    growthData: [
      { day: 'Mon', subs: 210 }, { day: 'Tue', subs: 240 }, { day: 'Wed', subs: 260 },
      { day: 'Thu', subs: 280 }, { day: 'Fri', subs: 310 }, { day: 'Sat', subs: 350 }, { day: 'Sun', subs: 330 },
    ],
    niche: 'Fitness',
    hot: false,
  },
  {
    name: 'HomemadeXXX',
    subscribers: '2.1M',
    growth: 4.2,
    growthData: [
      { day: 'Mon', subs: 680 }, { day: 'Tue', subs: 720 }, { day: 'Wed', subs: 750 },
      { day: 'Thu', subs: 710 }, { day: 'Fri', subs: 780 }, { day: 'Sat', subs: 830 }, { day: 'Sun', subs: 790 },
    ],
    niche: 'Amateur',
    hot: false,
  },
];

const trendingThemes: TrendingTheme[] = [
  { theme: 'POV Content', posts24h: 342, avgScore: 1890, change: 28, emoji: '👀' },
  { theme: 'Gym / Fitness', posts24h: 218, avgScore: 1420, change: 45, emoji: '💪' },
  { theme: 'Cosplay / Roleplay', posts24h: 156, avgScore: 2100, change: 22, emoji: '🎭' },
  { theme: 'Outdoor / Nature', posts24h: 128, avgScore: 980, change: 35, emoji: '🌿' },
  { theme: 'Couples Content', posts24h: 94, avgScore: 1650, change: 18, emoji: '💑' },
  { theme: 'Behind the Scenes', posts24h: 87, avgScore: 760, change: 52, emoji: '🎬' },
];

const risingNiches: RisingNiche[] = [
  {
    name: 'AI-Enhanced Content',
    description: 'Posts discussing or featuring AI-enhanced photos seeing massive engagement',
    topSubs: ['AIArtNSFW', 'StableDiffusionNSFW'],
    opportunity: 'high',
    weeklyGrowth: 34,
  },
  {
    name: 'Petite Fitness',
    description: 'Intersection of petite body type and fitness content — underserved niche',
    topSubs: ['FitAndPetite', 'GymGirlsNSFW', 'FitNakedGirls'],
    opportunity: 'high',
    weeklyGrowth: 22,
  },
  {
    name: 'Wholesome NSFW',
    description: 'Genuine smiles, authentic vibes, "girl next door" aesthetic trending hard',
    topSubs: ['GoneWildSmiles', 'adorableporn', 'happygirls'],
    opportunity: 'medium',
    weeklyGrowth: 15,
  },
  {
    name: 'Short-Form Video',
    description: 'TikTok-style short clips getting 3x more engagement than static images',
    topSubs: ['TikTokNSFW', 'NSFWReels'],
    opportunity: 'medium',
    weeklyGrowth: 28,
  },
];

const OPPORTUNITY_STYLES = {
  high: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', text: 'text-emerald-400' },
  medium: { bg: 'bg-amber-500/10', border: 'border-amber-500/30', text: 'text-amber-400' },
  low: { bg: 'bg-white/5', border: 'border-white/10', text: 'text-white/50' },
};

export default function TrendingSection() {
  return (
    <Card className="border-white/10 bg-white/[0.03] backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-white">
          <div className="rounded-lg bg-[#FF4500]/10 p-2">
            <Flame className="h-5 w-5 text-[#FF4500]" />
          </div>
          Trending &amp; Hot Right Now
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-8">
        {/* ─── Trending Subreddits ─── */}
        <div>
          <h3 className="mb-4 text-sm font-semibold text-white/60 uppercase tracking-wider flex items-center gap-2">
            <TrendingUp className="h-4 w-4" /> Trending Subreddits
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {trendingSubs.slice(0, 6).map((sub) => (
              <div
                key={sub.name}
                className="rounded-xl border border-white/5 bg-white/[0.02] p-4 hover:border-white/10 transition-all group"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-white text-sm">r/{sub.name}</span>
                      {sub.hot && (
                        <Badge className="bg-[#FF4500]/20 text-[#FF4500] text-[10px] border-[#FF4500]/30">
                          🔥 HOT
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-white/40">
                      <Users className="h-3 w-3" /> {sub.subscribers}
                      <span className="text-emerald-400 flex items-center gap-0.5">
                        <ArrowUpRight className="h-3 w-3" /> +{sub.growth}%
                      </span>
                    </div>
                  </div>
                  <Badge variant="outline" className="border-white/10 text-white/40 text-[10px]">
                    {sub.niche}
                  </Badge>
                </div>
                <div className="h-12">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={sub.growthData}>
                      <Line
                        type="monotone"
                        dataKey="subs"
                        stroke={sub.hot ? '#FF4500' : '#7C3AED'}
                        strokeWidth={2}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ─── Trending Themes ─── */}
        <div>
          <h3 className="mb-4 text-sm font-semibold text-white/60 uppercase tracking-wider flex items-center gap-2">
            <Zap className="h-4 w-4" /> Trending Content Themes
          </h3>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {trendingThemes.map((theme) => (
              <div
                key={theme.theme}
                className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-4"
              >
                <span className="text-2xl">{theme.emoji}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-white text-sm">{theme.theme}</div>
                  <div className="flex items-center gap-2 text-xs text-white/40 mt-0.5">
                    <span>{theme.posts24h} posts/24h</span>
                    <span>·</span>
                    <span>avg {theme.avgScore}</span>
                  </div>
                </div>
                <span className="text-emerald-400 text-sm font-bold flex items-center gap-0.5">
                  <ArrowUpRight className="h-3 w-3" />
                  {theme.change}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ─── Rising Niches ─── */}
        <div>
          <h3 className="mb-4 text-sm font-semibold text-white/60 uppercase tracking-wider flex items-center gap-2">
            <Globe className="h-4 w-4" /> Rising Niches — Opportunities
          </h3>
          <div className="space-y-3">
            {risingNiches.map((niche) => {
              const s = OPPORTUNITY_STYLES[niche.opportunity];
              return (
                <div
                  key={niche.name}
                  className={`rounded-xl border ${s.border} ${s.bg} p-4`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-white text-sm">{niche.name}</h4>
                        <Badge className={`${s.text} bg-white/5 text-[10px]`}>
                          {niche.opportunity.toUpperCase()} opportunity
                        </Badge>
                      </div>
                      <p className="text-xs text-white/50 mt-1">{niche.description}</p>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {niche.topSubs.map((sub) => (
                          <Badge
                            key={sub}
                            variant="outline"
                            className="border-white/10 text-white/50 text-[10px]"
                          >
                            r/{sub}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="flex items-center gap-1 text-emerald-400">
                        <BarChart3 className="h-4 w-4" />
                        <span className="font-bold text-lg">+{niche.weeklyGrowth}%</span>
                      </div>
                      <div className="text-[10px] text-white/30">weekly growth</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
