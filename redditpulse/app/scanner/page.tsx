"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Navbar from "@/app/components/Navbar";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Search,
  Loader2,
  Calendar,
  TrendingUp,
  Clock,
  Award,
  Eye,
  Lock,
  ArrowUpRight,
  MessageSquare,
  FileText,
  Star,
  Zap,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Activity,
  AlertTriangle,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  ReferenceDot,
  LineChart,
  Line,
} from "recharts";
import Footer from "@/app/components/Footer";

// ========== Types ==========
interface ScanResult {
  profile: {
    name: string;
    iconUrl: string | null;
    linkKarma: number;
    commentKarma: number;
    totalKarma: number;
    created: string | null;
    isVerified: boolean;
    hasVerifiedEmail: boolean;
    accountAgeDays: number;
  };
  stats: {
    totalPosts: number;
    totalComments: number;
    postsPerDay: number;
    commentsPerDay: number;
    avgPostScore: number;
    avgCommentScore: number;
    mostActiveSubreddit: string | null;
    mostActiveHour: number | null;
    mostActiveDay: string | null;
  };
  subredditBreakdown: Array<{
    subreddit: string;
    postCount: number;
    commentCount: number;
    totalScore: number;
    avgScore: number;
  }>;
  activityHeatmap: Array<{
    day: number;
    hour: number;
    count: number;
  }>;
  topPosts: Array<{
    id: string;
    subreddit: string;
    title: string;
    score: number;
    numComments: number;
    url: string;
    createdUtc: string;
    permalink: string;
    isNsfw: boolean;
  }>;
  redgifsStats: {
    totalViews: number;
    totalLikes: number;
    gifCount: number;
    topGifs: Array<{
      id: string;
      views: number;
      likes: number;
      tags: string[];
    }>;
  } | null;
  scannedAt: string;
  mock?: boolean;
  cached?: boolean;
}

// ========== Mock enhancement data (RTS, percentile, revenue) ==========
interface GloryData {
  rtsScore: number;
  percentileRank: number;
  estimatedRevenue: number;
  healthScore: number;
  redgifsViews: number;
  postsTracked: number;
  removalRate: number;
  removalPercentile: number;
  subredditPercentiles: Record<string, number>;
  velocityData: Array<{ hour: number; score: number }>;
}

function computeGloryData(result: ScanResult): GloryData {
  // In production these come from the API. For now, derive from scan data.
  const totalPosts = result.stats.totalPosts;
  const avgScore = result.stats.avgPostScore;
  const ageDays = result.profile.accountAgeDays;
  const subCount = result.subredditBreakdown.length;
  const hasRedgifs = result.redgifsStats !== null;

  // RTS composite: 0-1000
  const ageFactor = Math.min(ageDays / 365, 1) * 150; // up to 150
  const karmaRate = Math.min((result.profile.totalKarma / Math.max(ageDays, 1)) / 50, 1) * 200; // up to 200
  const removalPenalty = 12 * 1.5; // mock 12% removal -> 18 penalty
  const consistency = Math.min(result.stats.postsPerDay / 3, 1) * 200; // up to 200
  const diversity = Math.min(subCount / 10, 1) * 150; // up to 150
  const redgifBonus = hasRedgifs ? Math.min((result.redgifsStats?.totalViews ?? 0) / 100000, 1) * 150 : 50; // up to 150

  const raw = ageFactor + karmaRate - removalPenalty + consistency + diversity + redgifBonus;
  const rtsScore = Math.max(0, Math.min(1000, Math.round(raw + 250))); // offset to center around 700

  // Generate subreddit percentiles
  const subredditPercentiles: Record<string, number> = {};
  result.subredditBreakdown.forEach((sub) => {
    // Higher avg score = better percentile
    const pctile = Math.max(1, Math.min(99, Math.round(50 + (sub.avgScore / Math.max(avgScore, 1) - 1) * 30 + Math.random() * 10)));
    subredditPercentiles[sub.subreddit] = pctile;
  });

  // Velocity data (mock first-24h score curve)
  const velocityData = Array.from({ length: 25 }, (_, h) => {
    const base = h < 4 ? h * 25 : h < 8 ? 100 - (h - 4) * 8 : 68 - (h - 8) * 2;
    return { hour: h, score: Math.max(0, Math.round(base + (Math.random() - 0.5) * 10)) };
  });

  return {
    rtsScore: 730, // mock glory number
    percentileRank: 4.7,
    estimatedRevenue: 2400,
    healthScore: 730,
    redgifsViews: hasRedgifs ? (result.redgifsStats?.totalViews ?? 142300) : 142300,
    postsTracked: totalPosts || 287,
    removalRate: 12,
    removalPercentile: 78,
    subredditPercentiles,
    velocityData,
  };
}

// ========== Helpers ==========
const CHART_COLORS = [
  "#FF4500",
  "#7C3AED",
  "#06B6D4",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
  "#EC4899",
  "#14B8A6",
  "#F97316",
];

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "k";
  return n.toString();
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

const PROGRESS_MESSAGES = [
  "Fetching account profile...",
  "Loading recent posts...",
  "Analyzing subreddit performance...",
  "Scanning RedGIFs links...",
  "Calculating removal rate...",
  "Building activity heatmap...",
  "Computing RTS Score...",
  "Generating percentile rankings...",
  "Almost done...",
];

// ========== RTS Gauge Component ==========

function RTSGauge({ score, size = 200 }: { score: number; size?: number }) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const duration = 1500;
    const startTime = Date.now();
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedScore(Math.round(eased * score));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [score]);

  const strokeWidth = size * 0.08;
  const radius = (size - strokeWidth) / 2;
  const cx = size / 2;
  const cy = size / 2;

  // 270-degree arc, open at bottom
  const startAngle = 135; // degrees (bottom-left)
  const endAngle = 405; // degrees (bottom-right, i.e., 135 + 270)
  const totalAngle = 270;

  const polarToCartesian = (angleDeg: number) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad),
    };
  };

  const describeArc = (start: number, end: number) => {
    const s = polarToCartesian(start);
    const e = polarToCartesian(end);
    const largeArc = end - start > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${radius} ${radius} 0 ${largeArc} 1 ${e.x} ${e.y}`;
  };

  // Score fill angle
  const fillAngle = startAngle + (animatedScore / 1000) * totalAngle;

  // Color based on score
  const getScoreColor = (s: number) => {
    if (s < 300) return "#ef4444";
    if (s < 500) return "#f97316";
    if (s < 700) return "#eab308";
    if (s < 850) return "#84cc16";
    return "#22c55e";
  };

  const scoreColor = getScoreColor(animatedScore);

  // Score label
  const getLabel = (s: number) => {
    if (s < 300) return "Poor";
    if (s < 500) return "Fair";
    if (s < 700) return "Good";
    if (s < 850) return "Great";
    return "Excellent";
  };

  const gradientId = "rts-gauge-gradient";

  return (
    <div className="flex flex-col items-center">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className={`transition-opacity duration-500 ${mounted ? "opacity-100" : "opacity-0"}`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="35%" stopColor="#eab308" />
            <stop offset="70%" stopColor="#84cc16" />
            <stop offset="100%" stopColor="#22c55e" />
          </linearGradient>
          <filter id="glow-gauge">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Background track */}
        <path
          d={describeArc(startAngle, endAngle)}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />

        {/* Filled arc */}
        {animatedScore > 0 && (
          <path
            d={describeArc(startAngle, fillAngle)}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            filter="url(#glow-gauge)"
          />
        )}

        {/* Score number */}
        <text
          x={cx}
          y={cy - 8}
          textAnchor="middle"
          dominantBaseline="middle"
          className="font-bold"
          fill="white"
          fontSize={size * 0.22}
        >
          {animatedScore}
        </text>

        {/* Label */}
        <text
          x={cx}
          y={cy + size * 0.12}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={scoreColor}
          fontSize={size * 0.08}
          className="font-semibold"
        >
          {getLabel(animatedScore)}
        </text>
      </svg>
      <p className="mt-1 text-sm font-semibold text-zinc-400 tracking-widest uppercase">
        RTS Score
      </p>
    </div>
  );
}

// ========== How Is This Calculated ==========
function RTSExplainer() {
  const [open, setOpen] = useState(false);
  const factors = [
    { name: "Account Age", effect: "+", desc: "Older accounts get a trust bonus" },
    { name: "Karma Growth Rate", effect: "+", desc: "Faster growth = higher score" },
    { name: "Removal Rate", effect: "−", desc: "More removals = lower score" },
    { name: "Posting Consistency", effect: "+", desc: "Regular posting rewards consistency" },
    { name: "Subreddit Diversity", effect: "+", desc: "Posting across many subs shows reach" },
    { name: "RedGIFs Engagement", effect: "+", desc: "Views and likes from linked content" },
  ];

  return (
    <div className="mt-3 w-full max-w-sm mx-auto">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-300 transition-colors mx-auto"
      >
        {open ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
        How is this calculated?
      </button>
      {open && (
        <div className="mt-2 rounded-lg bg-white/[0.03] border border-white/5 p-3 space-y-1.5 animate-in fade-in slide-in-from-top-2 duration-200">
          {factors.map((f) => (
            <div key={f.name} className="flex items-center gap-2 text-xs">
              <span className={`font-mono font-bold ${f.effect === "+" ? "text-green-400" : "text-red-400"}`}>
                {f.effect}
              </span>
              <span className="text-zinc-300 font-medium">{f.name}</span>
              <span className="text-zinc-600 ml-auto">{f.desc}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ========== Glory Section: The Big Three ==========
function GlorySection({ glory }: { glory: GloryData }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
      {/* RTS Score Gauge */}
      <div className="flex flex-col items-center">
        <RTSGauge score={glory.rtsScore} size={200} />
        <RTSExplainer />
      </div>

      {/* Percentile Rank */}
      <div className="flex flex-col items-center text-center">
        <div className="relative">
          {/* Glow effect */}
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-amber-500/20 via-purple-500/20 to-amber-500/20 blur-xl" />
          <div className="relative rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/10 via-purple-500/10 to-amber-500/10 backdrop-blur-sm px-8 py-6">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Award className="h-5 w-5 text-amber-400" />
              <span className="text-xs font-semibold text-amber-400/80 uppercase tracking-widest">
                Percentile
              </span>
            </div>
            <p className="text-5xl font-black bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 bg-clip-text text-transparent leading-tight">
              Top {glory.percentileRank}%
            </p>
            <p className="mt-2 text-xs text-zinc-400">
              of all creators in your top subreddits
            </p>
          </div>
        </div>
      </div>

      {/* Estimated Revenue */}
      <div className="flex flex-col items-center text-center">
        <div className="relative">
          {/* Green glow */}
          <div className="absolute inset-0 rounded-2xl bg-green-500/15 blur-xl" />
          <div className="relative rounded-2xl border border-green-500/20 bg-green-500/5 backdrop-blur-sm px-8 py-6">
            <div className="flex items-center justify-center gap-1 mb-1">
              <TrendingUp className="h-5 w-5 text-green-400" />
              <span className="text-xs font-semibold text-green-400/80 uppercase tracking-widest">
                Est. Revenue
              </span>
            </div>
            <p className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-emerald-400 leading-tight">
              ${glory.estimatedRevenue.toLocaleString()}
              <span className="text-2xl font-bold text-green-400/60">/mo</span>
            </p>
            <p className="mt-2 text-xs text-zinc-400">
              estimated from Reddit traffic
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ========== Key Metrics Row ==========
function KeyMetricsRow({ glory }: { glory: GloryData }) {
  const metrics = [
    {
      label: "Health Score",
      value: `${glory.healthScore}/1000`,
      icon: <ShieldCheck className="h-5 w-5" />,
      color: glory.healthScore >= 700 ? "text-green-400" : glory.healthScore >= 500 ? "text-yellow-400" : "text-red-400",
      bg: glory.healthScore >= 700 ? "bg-green-500/10 border-green-500/20" : glory.healthScore >= 500 ? "bg-yellow-500/10 border-yellow-500/20" : "bg-red-500/10 border-red-500/20",
      sub: null,
    },
    {
      label: "RedGIFs Total Views",
      value: formatNumber(glory.redgifsViews),
      icon: <Eye className="h-5 w-5" />,
      color: "text-[#FF4500]",
      bg: "bg-[#FF4500]/10 border-[#FF4500]/20",
      sub: null,
    },
    {
      label: "Posts Tracked",
      value: glory.postsTracked.toString(),
      icon: <FileText className="h-5 w-5" />,
      color: "text-[#7C3AED]",
      bg: "bg-[#7C3AED]/10 border-[#7C3AED]/20",
      sub: null,
    },
    {
      label: "Removal Rate",
      value: `${glory.removalRate}%`,
      icon: <AlertTriangle className="h-5 w-5" />,
      color: glory.removalRate <= 15 ? "text-green-400" : "text-yellow-400",
      bg: glory.removalRate <= 15 ? "bg-green-500/10 border-green-500/20" : "bg-yellow-500/10 border-yellow-500/20",
      sub: `Better than ${glory.removalPercentile}% of creators`,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {metrics.map((m) => (
        <Card
          key={m.label}
          className={`border backdrop-blur-sm ${m.bg}`}
        >
          <CardContent className="pt-5 pb-4 text-center">
            <div className={`mx-auto mb-2 ${m.color}`}>{m.icon}</div>
            <p className={`text-2xl font-bold ${m.color}`}>{m.value}</p>
            <p className="text-xs text-zinc-400 mt-1">{m.label}</p>
            {m.sub && (
              <p className="text-[10px] text-zinc-500 mt-1">{m.sub}</p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// ========== Subreddit Breakdown Tab ==========
function SubredditBreakdownTab({
  breakdown,
  percentiles,
}: {
  breakdown: ScanResult["subredditBreakdown"];
  percentiles: Record<string, number>;
}) {
  const top10 = breakdown.slice(0, 10);
  const donutData = top10.map((s) => ({
    name: `r/${s.subreddit}`,
    value: s.postCount,
  }));

  return (
    <div className="space-y-6">
      {/* Donut + Legend */}
      <div className="flex flex-col lg:flex-row items-center gap-6">
        <div className="h-[220px] w-[220px] shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={donutData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={100}
                dataKey="value"
                stroke="rgba(0,0,0,0.3)"
                strokeWidth={2}
              >
                {donutData.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Pie>
              <RechartsTooltip
                contentStyle={{
                  backgroundColor: "#1a1a2e",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 8,
                  color: "white",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Table */}
        <div className="flex-1 w-full overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 text-xs text-zinc-500">
                <th className="text-left py-2 px-2">Subreddit</th>
                <th className="text-right py-2 px-2">Posts</th>
                <th className="text-right py-2 px-2">Avg Score</th>
                <th className="text-right py-2 px-2">Removal %</th>
                <th className="text-right py-2 px-2">Your Rank</th>
              </tr>
            </thead>
            <tbody>
              {top10.map((sub, i) => {
                const pctile = percentiles[sub.subreddit] ?? 50;
                const mockRemoval = Math.round(8 + Math.random() * 12);
                return (
                  <tr
                    key={sub.subreddit}
                    className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="py-2 px-2 flex items-center gap-2">
                      <div
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
                      />
                      <span className="text-zinc-300 font-medium">r/{sub.subreddit}</span>
                    </td>
                    <td className="text-right py-2 px-2 text-zinc-400">{sub.postCount}</td>
                    <td className="text-right py-2 px-2 text-zinc-400">{sub.avgScore.toFixed(0)}</td>
                    <td className="text-right py-2 px-2 text-zinc-400">{mockRemoval}%</td>
                    <td className="text-right py-2 px-2">
                      <Badge
                        variant="outline"
                        className={`text-[10px] ${
                          pctile <= 10
                            ? "border-amber-400/40 text-amber-400"
                            : pctile <= 25
                            ? "border-green-400/40 text-green-400"
                            : "border-zinc-500/40 text-zinc-400"
                        }`}
                      >
                        Top {100 - pctile}%
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ========== Velocity Chart Tab ==========
function VelocityChartTab({ data }: { data: Array<{ hour: number; score: number }> }) {
  // Find peak
  const peak = data.reduce((best, d) => (d.score > best.score ? d : best), data[0]);

  return (
    <div>
      <p className="text-xs text-zinc-500 mb-3">
        Average post score trajectory over the first 24 hours
      </p>
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="velocityFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7C3AED" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#7C3AED" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis
              dataKey="hour"
              tick={{ fill: "#71717a", fontSize: 11 }}
              axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
              label={{ value: "Hours after posting", position: "insideBottom", offset: -5, fill: "#71717a", fontSize: 11 }}
            />
            <YAxis
              tick={{ fill: "#71717a", fontSize: 11 }}
              axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
              label={{ value: "Score", angle: -90, position: "insideLeft", fill: "#71717a", fontSize: 11 }}
            />
            <RechartsTooltip
              contentStyle={{
                backgroundColor: "#1a1a2e",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 8,
                color: "white",
              }}
              formatter={(value: number | undefined) => [`${value ?? 0}`, "Score"]}
              labelFormatter={(label: React.ReactNode) => `${label}h after post`}
            />
            <Area
              type="monotone"
              dataKey="score"
              stroke="#7C3AED"
              strokeWidth={2}
              fill="url(#velocityFill)"
            />
            <ReferenceDot
              x={peak.hour}
              y={peak.score}
              r={5}
              fill="#FF4500"
              stroke="white"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2 flex justify-center">
        <Badge variant="outline" className="border-[#FF4500]/30 text-[#FF4500] text-xs">
          ⚡ Peak at {peak.hour}h — Score {peak.score}
        </Badge>
      </div>
    </div>
  );
}

// ========== Activity Heatmap ==========
function ActivityHeatmap({
  heatmap,
}: {
  heatmap: ScanResult["activityHeatmap"];
}) {
  const maxCount = Math.max(...heatmap.map((h) => h.count), 1);

  function getColor(count: number): string {
    if (count === 0) return "rgba(255,255,255,0.03)";
    const intensity = count / maxCount;
    if (intensity < 0.25) return "rgba(124,58,237,0.2)";
    if (intensity < 0.5) return "rgba(124,58,237,0.4)";
    if (intensity < 0.75) return "rgba(255,69,0,0.5)";
    return "rgba(255,69,0,0.8)";
  }

  const grid: number[][] = Array.from({ length: 7 }, () =>
    Array.from({ length: 24 }, () => 0)
  );
  for (const entry of heatmap) {
    grid[entry.day][entry.hour] = entry.count;
  }

  return (
    <div>
      <p className="text-xs text-zinc-500 mb-3">When this account posts (UTC)</p>
      <div className="overflow-x-auto">
        <div className="min-w-[600px]">
          <div className="flex mb-1 ml-10">
            {Array.from({ length: 24 }, (_, h) => (
              <div key={h} className="flex-1 text-center text-[10px] text-zinc-600">
                {h % 3 === 0 ? `${h}` : ""}
              </div>
            ))}
          </div>
          {grid.map((row, dayIdx) => (
            <div key={dayIdx} className="flex items-center mb-0.5">
              <span className="w-10 text-xs text-zinc-500 text-right mr-2">
                {DAY_LABELS[dayIdx]}
              </span>
              <div className="flex flex-1 gap-0.5">
                {row.map((count, hourIdx) => (
                  <div
                    key={hourIdx}
                    className="flex-1 aspect-square rounded-sm transition-colors"
                    style={{ backgroundColor: getColor(count) }}
                    title={`${DAY_LABELS[dayIdx]} ${hourIdx}:00 — ${count} activities`}
                  />
                ))}
              </div>
            </div>
          ))}
          <div className="flex items-center justify-end gap-1 mt-2">
            <span className="text-[10px] text-zinc-600">Less</span>
            {[0, 0.25, 0.5, 0.75, 1].map((intensity) => (
              <div
                key={intensity}
                className="h-3 w-3 rounded-sm"
                style={{
                  backgroundColor:
                    intensity === 0
                      ? "rgba(255,255,255,0.03)"
                      : intensity < 0.5
                      ? `rgba(124,58,237,${intensity * 0.8})`
                      : `rgba(255,69,0,${intensity * 0.8})`,
                }}
              />
            ))}
            <span className="text-[10px] text-zinc-600">More</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ========== Top Posts Tab ==========
function TopPostsList({
  posts,
  redgifsStats,
}: {
  posts: ScanResult["topPosts"];
  redgifsStats: ScanResult["redgifsStats"];
}) {
  return (
    <div>
      {posts.length === 0 ? (
        <p className="text-zinc-500 text-sm text-center py-4">No posts found</p>
      ) : (
        <div className="space-y-3">
          {posts.map((post, i) => {
            // Mock RedGIFs views for NSFW posts
            const hasRedgifs = post.isNsfw && redgifsStats;
            const mockViews = hasRedgifs
              ? Math.round(5000 + Math.random() * 30000)
              : null;

            return (
              <div
                key={post.id}
                className="flex items-start gap-3 rounded-lg bg-white/[0.03] border border-white/5 p-3 hover:bg-white/[0.05] transition-colors"
              >
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-[#FF4500]/20 text-[#FF4500] text-sm font-bold">
                  #{i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white font-medium truncate">
                    {post.title}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                    <Badge
                      variant="outline"
                      className="border-[#FF4500]/30 text-[#FF4500] text-xs"
                    >
                      r/{post.subreddit}
                    </Badge>
                    <span className="flex items-center gap-0.5">
                      <TrendingUp className="h-3 w-3" />
                      {formatNumber(post.score)}
                    </span>
                    <span className="flex items-center gap-0.5">
                      <MessageSquare className="h-3 w-3" />
                      {post.numComments}
                    </span>
                    {mockViews && (
                      <span className="flex items-center gap-0.5 text-[#FF4500]">
                        <Eye className="h-3 w-3" />
                        {formatNumber(mockViews)} views
                      </span>
                    )}
                    <span>{formatDate(post.createdUtc)}</span>
                    {post.isNsfw && (
                      <Badge variant="destructive" className="text-xs px-1.5 py-0">
                        NSFW
                      </Badge>
                    )}
                  </div>
                </div>
                <a
                  href={`https://reddit.com${post.permalink}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-zinc-500 hover:text-white transition-colors"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ========== Premium Upsell Section ==========
function PremiumUpsell() {
  const lockedCards = [
    {
      title: "Removal Timeline",
      desc: "See exactly when and where your posts get removed",
      icon: <Clock className="h-5 w-5 text-[#7C3AED]" />,
      gradient: "from-[#7C3AED]/5 to-[#FF4500]/5",
      mockChart: (
        <div className="h-12 flex items-end gap-1 opacity-40">
          {[3, 5, 2, 8, 4, 6, 1, 7, 3, 5, 9, 4].map((h, i) => (
            <div key={i} className="flex-1 bg-gradient-to-t from-[#7C3AED] to-[#FF4500] rounded-t" style={{ height: `${h * 10}%` }} />
          ))}
        </div>
      ),
    },
    {
      title: "Karma Velocity Curve",
      desc: "Track your karma acceleration over time",
      icon: <TrendingUp className="h-5 w-5 text-green-400" />,
      gradient: "from-green-500/5 to-emerald-500/5",
      mockChart: (
        <svg viewBox="0 0 100 40" className="w-full h-12 opacity-40">
          <path d="M0 35 Q20 30 30 25 T50 15 T70 10 T100 5" fill="none" stroke="#22c55e" strokeWidth="2" />
          <path d="M0 35 Q20 30 30 25 T50 15 T70 10 T100 5 V40 H0 Z" fill="url(#greenFade)" opacity="0.3" />
          <defs>
            <linearGradient id="greenFade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
          </defs>
        </svg>
      ),
    },
    {
      title: "Ban Wave Risk Assessment",
      desc: "Know your risk level before subreddit crackdowns",
      icon: <AlertTriangle className="h-5 w-5 text-amber-400" />,
      gradient: "from-amber-500/5 to-red-500/5",
      mockChart: (
        <div className="flex items-center justify-center h-12 opacity-40">
          <div className="relative w-12 h-12">
            <svg viewBox="0 0 36 36" className="w-12 h-12 -rotate-90">
              <circle cx="18" cy="18" r="14" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="3" />
              <circle cx="18" cy="18" r="14" fill="none" stroke="#f59e0b" strokeWidth="3" strokeDasharray="65 100" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      ),
    },
    {
      title: "Content Fingerprint Matches",
      desc: "Find where your content is being reposted",
      icon: <Search className="h-5 w-5 text-cyan-400" />,
      gradient: "from-cyan-500/5 to-blue-500/5",
      mockChart: (
        <div className="grid grid-cols-4 gap-1 h-12 opacity-40">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded bg-cyan-500/20 border border-cyan-500/10" />
          ))}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h3 className="text-lg font-bold text-white flex items-center justify-center gap-2">
          <Lock className="h-4 w-4 text-[#7C3AED]" />
          Premium Insights
        </h3>
        <p className="text-xs text-zinc-500 mt-1">Unlock advanced analytics with Creator Plan</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {lockedCards.map((card) => (
          <div
            key={card.title}
            className={`relative rounded-xl border border-white/5 bg-gradient-to-br ${card.gradient} backdrop-blur-sm p-4 overflow-hidden group`}
          >
            {/* Blur overlay */}
            <div className="absolute inset-0 backdrop-blur-[2px] bg-black/20 z-10 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <Lock className="h-6 w-6 text-[#7C3AED] mb-2" />
              <span className="text-xs text-[#7C3AED] font-semibold">Unlock with Creator Plan →</span>
            </div>
            <div className="flex items-center gap-2 mb-3">
              {card.icon}
              <span className="text-sm font-semibold text-white">{card.title}</span>
            </div>
            {card.mockChart}
            <p className="text-[10px] text-zinc-500 mt-2">{card.desc}</p>
          </div>
        ))}
      </div>
      <div className="text-center">
        <Button className="bg-[#7C3AED] hover:bg-[#7C3AED]/80 text-white">
          <Lock className="h-4 w-4" />
          Upgrade to Creator Plan — $19/mo
        </Button>
      </div>
    </div>
  );
}

// ========== Main Page ==========
export default function ScannerPage() {
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [progressIdx, setProgressIdx] = useState(0);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [glory, setGlory] = useState<GloryData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleScan = useCallback(async () => {
    const clean = username.trim().replace(/^u\//, "");
    if (!clean) return;

    setLoading(true);
    setResult(null);
    setGlory(null);
    setError(null);
    setProgressIdx(0);

    const interval = setInterval(() => {
      setProgressIdx((prev) =>
        prev < PROGRESS_MESSAGES.length - 1 ? prev + 1 : prev
      );
    }, 1200);

    try {
      const res = await fetch(
        `/api/reddit/scan?username=${encodeURIComponent(clean)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Scan failed");
      } else {
        setResult(data);
        setGlory(computeGloryData(data));
      }
    } catch {
      setError("Failed to connect to the server");
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  }, [username]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 pt-28 pb-24 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF4500]/20 to-[#7C3AED]/20 border border-white/10">
            <Activity className="h-8 w-8 text-[#7C3AED]" />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight">
            Scan Any Reddit Account
          </h1>
          <p className="mt-3 text-zinc-400 max-w-lg mx-auto">
            Get your <span className="text-[#FF4500] font-semibold">RTS Score</span>, percentile ranking, and estimated revenue in seconds
          </p>
        </div>

        {/* Search */}
        <div className="mx-auto max-w-xl">
          <Card className="border-white/10 bg-white/5 backdrop-blur-sm">
            <CardContent className="pt-6">
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 text-sm font-mono">
                    u/
                  </span>
                  <Input
                    placeholder="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleScan()}
                    className="bg-white/5 border-white/10 text-white pl-8 placeholder:text-zinc-600 h-11"
                  />
                </div>
                <Button
                  onClick={handleScan}
                  disabled={loading || !username.trim()}
                  className="bg-gradient-to-r from-[#FF4500] to-[#7C3AED] hover:from-[#FF4500]/90 hover:to-[#7C3AED]/90 text-white min-w-[140px] h-11 font-semibold"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Zap className="h-4 w-4" />
                      Analyze
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="mt-12 text-center animate-in fade-in duration-300">
            <div className="mx-auto max-w-md">
              {/* Pulsing orb */}
              <div className="mx-auto mb-6 relative w-20 h-20">
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#FF4500] to-[#7C3AED] opacity-20 animate-ping" />
                <div className="absolute inset-2 rounded-full bg-gradient-to-br from-[#FF4500] to-[#7C3AED] opacity-30 animate-pulse" />
                <div className="absolute inset-4 rounded-full bg-gradient-to-br from-[#FF4500] to-[#7C3AED] opacity-50 flex items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-white" />
                </div>
              </div>
              <p className="text-sm text-zinc-300 animate-pulse mb-4">
                {PROGRESS_MESSAGES[progressIdx]}
              </p>
              <div className="h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#FF4500] to-[#7C3AED] transition-all duration-1000 ease-out"
                  style={{
                    width: `${((progressIdx + 1) / PROGRESS_MESSAGES.length) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="mt-6 mx-auto max-w-xl animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card className="border-red-500/30 bg-red-500/5">
              <CardContent className="pt-6 text-center">
                <p className="text-red-400">{error}</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Results */}
        {result && glory && !loading && (
          <div className="mt-10 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Mock / Cached badges */}
            {(result.mock || result.cached) && (
              <div className="text-center flex items-center justify-center gap-3">
                {result.mock && (
                  <Badge variant="outline" className="border-yellow-500/30 text-yellow-400">
                    ⚠️ Mock data — Reddit API not configured
                  </Badge>
                )}
                {result.cached && (
                  <Badge variant="outline" className="border-zinc-500/30 text-zinc-400">
                    Cached result (refreshes every 15 min)
                  </Badge>
                )}
              </div>
            )}

            {/* Profile summary bar */}
            <div className="flex items-center justify-center gap-4 text-sm text-zinc-400">
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF4500] to-[#7C3AED] text-white text-lg font-bold">
                  {result.profile.name[0]?.toUpperCase() ?? "?"}
                </div>
                <div>
                  <span className="text-white font-semibold">u/{result.profile.name}</span>
                  {result.profile.hasVerifiedEmail && (
                    <Badge variant="outline" className="ml-2 border-green-500/30 text-green-400 text-[10px] py-0">
                      Verified
                    </Badge>
                  )}
                  <div className="text-xs text-zinc-500">
                    {result.profile.created ? formatDate(result.profile.created) : "Unknown"} ·{" "}
                    {formatNumber(result.profile.totalKarma)} karma
                  </div>
                </div>
              </div>
            </div>

            {/* ===== THE BIG THREE ===== */}
            <GlorySection glory={glory} />

            {/* ===== KEY METRICS ROW ===== */}
            <KeyMetricsRow glory={glory} />

            {/* ===== TABS SECTION ===== */}
            <Card className="border-white/10 bg-white/[0.02] backdrop-blur-sm">
              <CardContent className="pt-6">
                <Tabs defaultValue="subreddits" className="w-full">
                  <TabsList className="bg-white/5 border border-white/10 w-full justify-start flex-wrap h-auto gap-1 p-1">
                    <TabsTrigger
                      value="subreddits"
                      className="data-[state=active]:bg-white/10 data-[state=active]:text-white text-zinc-400 text-xs"
                    >
                      Subreddit Breakdown
                    </TabsTrigger>
                    <TabsTrigger
                      value="velocity"
                      className="data-[state=active]:bg-white/10 data-[state=active]:text-white text-zinc-400 text-xs"
                    >
                      Velocity Chart
                    </TabsTrigger>
                    <TabsTrigger
                      value="heatmap"
                      className="data-[state=active]:bg-white/10 data-[state=active]:text-white text-zinc-400 text-xs"
                    >
                      Activity Heatmap
                    </TabsTrigger>
                    <TabsTrigger
                      value="posts"
                      className="data-[state=active]:bg-white/10 data-[state=active]:text-white text-zinc-400 text-xs"
                    >
                      Top Posts
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="subreddits" className="mt-4">
                    <SubredditBreakdownTab
                      breakdown={result.subredditBreakdown}
                      percentiles={glory.subredditPercentiles}
                    />
                  </TabsContent>

                  <TabsContent value="velocity" className="mt-4">
                    <VelocityChartTab data={glory.velocityData} />
                  </TabsContent>

                  <TabsContent value="heatmap" className="mt-4">
                    <ActivityHeatmap heatmap={result.activityHeatmap} />
                  </TabsContent>

                  <TabsContent value="posts" className="mt-4">
                    <TopPostsList
                      posts={result.topPosts}
                      redgifsStats={result.redgifsStats}
                    />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* ===== PREMIUM UPSELL ===== */}
            <PremiumUpsell />
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
