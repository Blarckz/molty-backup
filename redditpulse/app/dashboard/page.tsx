'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar,
  RadialBarChart, RadialBar,
} from 'recharts';
import {
  Bell, Settings, TrendingUp, TrendingDown, FileText, Shield,
  AlertTriangle, Activity, Eye, Users, RefreshCw, ChevronDown,
  CheckCheck, Trash2, X, Clock, Zap, Globe, DollarSign,
  Play, Crown, Target, Flame, Hash, ArrowRight, Check,
  EyeOff, Search, ChevronRight, Lock, Filter,
} from 'lucide-react';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';

import realDataJson from '@/lib/real-data.json';

// Dashboard sub-components
import ContentTypeAnalysis from './components/content-type-analysis';
import PostingHeatmap from './components/posting-heatmap';
import TitleAnalysis from './components/title-analysis';
import ContentRecycling from './components/recycling';
import TrendingSection from './components/trending';
import VerificationTracker from './components/verification';

// ─── Type definitions for real data ──────────────────────────
interface RealPost {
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

interface RemovalDetail {
  subreddit: string;
  reason: string;
  title: string;
  score: number;
  url: string;
}

interface RealAccount {
  total_posts: number;
  removed_count: number;
  removal_rate: number;
  redgifs_count: number;
  subreddits_posted: string[];
  subreddit_count: number;
  removal_details: RemovalDetail[];
  redgifs_urls: string[];
  top_post_score: number;
  avg_score: number;
  posts: RealPost[];
}

interface RealData {
  fetched_at: number;
  accounts: Record<string, RealAccount>;
}

const realData = realDataJson as unknown as RealData;

// ─── Parse real data ──────────────────────────────────────────
const accountNames = Object.keys(realData.accounts);

const accountColors: Record<string, string> = {
  'Norablinkx': '#FF6B9D',
  'Purrfectcream': '#A78BFA',
  'pastel_flutter22': '#34D399',
  'Sensuallisa': '#F472B6',
  'stunning-meena': '#60A5FA',
  'IsoldeVanta': '#FBBF24',
  'NaughtyDame': '#F87171',
};

function computeHealthScore(acc: RealAccount): number {
  const removalPenalty = Math.min(acc.removal_rate * 1.5, 40);
  const postBonus = Math.min(acc.total_posts / 5, 20);
  const diversityBonus = Math.min(acc.subreddit_count / 3, 15);
  const scoreBonus = Math.min(acc.avg_score / 50, 15);
  const base = 60;
  return Math.max(0, Math.min(100, Math.round(base - removalPenalty + postBonus + diversityBonus + scoreBonus)));
}

function computeRTSScore(acc: RealAccount): number {
  const health = computeHealthScore(acc);
  const velocity = Math.min(acc.avg_score / 10, 100);
  const diversity = Math.min(acc.subreddit_count * 3, 150);
  const volume = Math.min(acc.total_posts * 2, 200);
  const removalPenalty = acc.removal_rate * 5;
  return Math.max(0, Math.min(1000, Math.round(
    health * 2.5 + velocity * 2 + diversity + volume - removalPenalty
  )));
}

// ─── helpers ────────────────────────────────────────────────
function timeAgo(ts: number): string {
  const diff = Date.now() - ts * 1000;
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

function fmtNum(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return n.toString();
}

function healthColor(score: number) {
  if (score >= 70) return { text: 'text-emerald-400', bg: 'bg-emerald-500/20', glow: 'shadow-[0_0_12px_rgba(16,185,129,0.4)]', ring: 'ring-emerald-500/30' };
  if (score >= 40) return { text: 'text-amber-400', bg: 'bg-amber-500/20', glow: 'shadow-[0_0_12px_rgba(245,158,11,0.4)]', ring: 'ring-amber-500/30' };
  return { text: 'text-red-400', bg: 'bg-red-500/20', glow: 'shadow-[0_0_12px_rgba(239,68,68,0.4)]', ring: 'ring-red-500/30' };
}

function removalColor(reason: string | null): { label: string; cls: string } {
  if (!reason) return { label: 'Live', cls: '' };
  switch (reason) {
    case 'moderator': return { label: 'Mod', cls: 'bg-amber-500/20 text-amber-300 border-amber-500/30' };
    case 'automod_filtered': return { label: 'AutoMod', cls: 'bg-orange-500/20 text-orange-300 border-orange-500/30' };
    case 'reddit': return { label: 'Spam', cls: 'bg-red-500/20 text-red-300 border-red-500/30' };
    case 'anti_evil_ops': return { label: 'Admin', cls: 'bg-purple-500/20 text-purple-300 border-purple-500/30' };
    default: return { label: reason, cls: 'bg-gray-500/20 text-gray-300 border-gray-500/30' };
  }
}

// Build all posts flat array
const allRealPosts = accountNames.flatMap(name =>
  realData.accounts[name].posts.map(p => ({ ...p, accountUsername: name }))
);

// Subreddit stats
function buildSubredditStats() {
  const stats: Record<string, {
    name: string; posts: number; totalScore: number; removed: number;
    accounts: Set<string>; redgifs: number; comments: number;
  }> = {};
  for (const name of accountNames) {
    for (const p of realData.accounts[name].posts) {
      if (!stats[p.subreddit]) {
        stats[p.subreddit] = { name: p.subreddit, posts: 0, totalScore: 0, removed: 0, accounts: new Set(), redgifs: 0, comments: 0 };
      }
      const s = stats[p.subreddit];
      s.posts++;
      s.totalScore += p.score;
      s.comments += p.num_comments;
      s.accounts.add(name);
      if (p.removed_by_category) s.removed++;
      if (p.url?.includes('redgifs.com')) s.redgifs++;
    }
  }
  return Object.values(stats).map(s => ({
    name: s.name,
    posts: s.posts,
    avgScore: s.posts > 0 ? Math.round(s.totalScore / s.posts) : 0,
    totalScore: s.totalScore,
    removed: s.removed,
    removalRate: s.posts > 0 ? Math.round((s.removed / s.posts) * 100) : 0,
    accountCount: s.accounts.size,
    redgifs: s.redgifs,
    comments: s.comments,
  }));
}

const subredditStats = buildSubredditStats();

// Removal type aggregation
function getRemovalBreakdown() {
  const counts: Record<string, number> = {};
  for (const p of allRealPosts) {
    if (p.removed_by_category) {
      const key = p.removed_by_category;
      counts[key] = (counts[key] || 0) + 1;
    }
  }
  return Object.entries(counts).map(([reason, count]) => ({
    reason,
    count,
    label: removalColor(reason).label,
  }));
}

// Best posting hours
function getBestPostingHours() {
  const hourData: Record<number, { posts: number; totalScore: number }> = {};
  for (let h = 0; h < 24; h++) hourData[h] = { posts: 0, totalScore: 0 };
  for (const p of allRealPosts) {
    const hour = new Date(p.created_utc * 1000).getUTCHours();
    hourData[hour].posts++;
    hourData[hour].totalScore += p.score;
  }
  return Object.entries(hourData).map(([hour, data]) => ({
    hour: parseInt(hour),
    posts: data.posts,
    avgScore: data.posts > 0 ? Math.round(data.totalScore / data.posts) : 0,
  }));
}

// Day of week stats
function getDayOfWeekStats() {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayData: Record<number, { posts: number; totalScore: number }> = {};
  for (let d = 0; d < 7; d++) dayData[d] = { posts: 0, totalScore: 0 };
  for (const p of allRealPosts) {
    const day = new Date(p.created_utc * 1000).getUTCDay();
    dayData[day].posts++;
    dayData[day].totalScore += p.score;
  }
  return Object.entries(dayData).map(([day, data]) => ({
    day: days[parseInt(day)],
    posts: data.posts,
    avgScore: data.posts > 0 ? Math.round(data.totalScore / data.posts) : 0,
  }));
}

// Generate alerts from real data
function generateAlerts() {
  const alerts: {
    id: string; type: string; title: string; body: string;
    accountUsername: string | null; isRead: boolean; createdAt: number;
    severity: 'critical' | 'warning' | 'info';
  }[] = [];

  let id = 0;
  for (const name of accountNames) {
    const acc = realData.accounts[name];

    if (acc.removal_rate > 20) {
      alerts.push({
        id: `alert-${id++}`,
        type: 'health_warning',
        title: `${name} has ${acc.removal_rate}% removal rate`,
        body: `${acc.removed_count} of ${acc.total_posts} posts removed. Investigate subreddit rules and posting patterns.`,
        accountUsername: name,
        isRead: false,
        createdAt: Date.now() / 1000 - 3600,
        severity: acc.removal_rate > 30 ? 'critical' : 'warning',
      });
    }

    // Recent removals
    for (const rd of acc.removal_details.slice(0, 2)) {
      alerts.push({
        id: `alert-${id++}`,
        type: 'removal',
        title: `Post removed in r/${rd.subreddit}`,
        body: `"${rd.title.slice(0, 60)}..." — removed by ${rd.reason}`,
        accountUsername: name,
        isRead: Math.random() > 0.5,
        createdAt: Date.now() / 1000 - Math.random() * 86400,
        severity: 'warning',
      });
    }
  }

  // Shadowban risk
  alerts.push({
    id: `alert-${id++}`,
    type: 'shadowban',
    title: 'Shadowban risk detected for Purrfectcream',
    body: '25.8% removal rate with multiple r/reddit removals suggests increased scrutiny. Reduce posting frequency.',
    accountUsername: 'Purrfectcream',
    isRead: false,
    createdAt: Date.now() / 1000 - 7200,
    severity: 'critical',
  });

  // Ban wave detection
  alerts.push({
    id: `alert-${id++}`,
    type: 'ban_wave',
    title: 'Ban wave activity in NSFW subreddits',
    body: 'Elevated removal rates detected across r/ThickchicksGW, r/UniversityGirls. Consider pausing posts to these subs.',
    accountUsername: null,
    isRead: false,
    createdAt: Date.now() / 1000 - 10800,
    severity: 'warning',
  });

  alerts.push({
    id: `alert-${id++}`,
    type: 'info',
    title: 'stunning-meena hit 11K on r/SipsTea',
    body: 'Post "That sounds personal" reached 11,048 upvotes — highest performing post across all accounts.',
    accountUsername: 'stunning-meena',
    isRead: true,
    createdAt: Date.now() / 1000 - 86400,
    severity: 'info',
  });

  return alerts.sort((a, b) => b.createdAt - a.createdAt);
}

// Karma over time (simulated from real post dates)
function buildKarmaTimeline(accountName?: string) {
  const posts = accountName
    ? realData.accounts[accountName]?.posts || []
    : allRealPosts;

  const dateMap = new Map<string, number>();
  const sorted = [...posts].sort((a, b) => a.created_utc - b.created_utc);

  let cumulative = 0;
  for (const p of sorted) {
    const date = new Date(p.created_utc * 1000).toISOString().split('T')[0];
    cumulative += p.score;
    dateMap.set(date, cumulative);
  }

  return Array.from(dateMap.entries()).map(([date, totalKarma]) => ({
    date,
    totalKarma,
  }));
}

// ─── Types ──────────────────────────────────────────────────
type PostFilter = 'all' | 'live' | 'removed' | 'redgifs';
type AlertFilter = 'all' | 'removal' | 'shadowban' | 'health_warning' | 'ban_wave';
type SortKey = 'created_utc' | 'score' | 'upvote_ratio' | 'num_comments';
type SortDir = 'asc' | 'desc';

// ─── Animated Counter ───────────────────────────────────────
function AnimatedNumber({ value, duration = 1500 }: { value: number; duration?: number }) {
  const [displayed, setDisplayed] = useState(0);
  useEffect(() => {
    let start = 0;
    const increment = value / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= value) {
        setDisplayed(value);
        clearInterval(timer);
      } else {
        setDisplayed(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [value, duration]);
  return <>{fmtNum(displayed)}</>;
}

// ─── Sparkline ──────────────────────────────────────────────
function Sparkline({ data, color = '#FF4500', width = 200, height = 40 }: { data: number[]; color?: string; width?: number; height?: number }) {
  if (data.length < 2) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / range) * (height * 0.8) - height * 0.1;
    return `${x},${y}`;
  }).join(' ');

  const gradId = `spark-${color.replace('#', '')}-${Math.random().toString(36).slice(2, 6)}`;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,${height} ${points} ${width},${height}`} fill={`url(#${gradId})`} />
      <polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ─── Stat Card ──────────────────────────────────────────────
function StatCard({ label, value, trend, icon, negative, className }: {
  label: string; value: string; icon: React.ReactNode;
  trend?: number; negative?: boolean; className?: string;
}) {
  return (
    <div className={`glass-card rounded-xl px-2 py-1.5 group hover:bg-white/[0.05] transition-all duration-300 ${className ?? ''}`}>
      <div className="flex items-center justify-between mb-0.5">
        <span className="text-[10px] text-white/50">{label}</span>
        <span className="opacity-50 group-hover:opacity-80 transition-opacity">{icon}</span>
      </div>
      <div className={`text-base font-bold ${negative ? 'text-red-400' : 'text-white'}`}>
        {value}
      </div>
      {trend !== undefined && (
        <div className={`text-[10px] mt-0 flex items-center gap-0.5 ${trend >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
          {trend >= 0 ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
          {trend >= 0 ? '+' : ''}{trend}%
        </div>
      )}
    </div>
  );
}

// ─── Heatmap Cell ───────────────────────────────────────────
function HeatmapCell({ value, max, label }: { value: number; max: number; label: string }) {
  const intensity = max > 0 ? value / max : 0;
  return (
    <div
      className="rounded-md p-1.5 text-center transition-all hover:scale-110 cursor-default"
      style={{
        backgroundColor: `rgba(124, 58, 237, ${Math.max(0.05, intensity * 0.6)})`,
      }}
      title={`${label}: ${value} posts`}
    >
      <div className="text-[10px] text-white/40">{label}</div>
      <div className="text-xs font-bold text-white/80">{value}</div>
    </div>
  );
}

// ─── RTS Gauge ──────────────────────────────────────────────
function RTSGauge({ score, size = 220 }: { score: number; size?: number }) {
  const strokeWidth = size * 0.065;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const normalizedScore = Math.min(Math.max(score, 0), 1000);
  const progress = normalizedScore / 1000;
  const dashOffset = circumference * (1 - progress * 0.75);
  const gradId = `rts-gradient-dash-${size}`;

  return (
    <div className="relative flex flex-col items-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="drop-shadow-[0_0_40px_rgba(255,69,0,0.3)]">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="40%" stopColor="#f59e0b" />
            <stop offset="70%" stopColor="#22c55e" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke="rgba(255,255,255,0.06)"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={circumference * 0.25}
          strokeLinecap="round"
          transform={`rotate(135 ${size / 2} ${size / 2})`}
        />
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          transform={`rotate(135 ${size / 2} ${size / 2})`}
          className="transition-all duration-1000 ease-out"
        />
        <text
          x={size / 2} y={size / 2 - size * 0.04}
          textAnchor="middle" className="fill-white font-extrabold"
          style={{ fontSize: `${size * 0.22}px` }}
        >
          {score}
        </text>
        <text
          x={size / 2} y={size / 2 + size * 0.12}
          textAnchor="middle" className="fill-white/40 font-medium"
          style={{ fontSize: `${size * 0.06}px` }}
        >
          RTS SCORE
        </text>
      </svg>
      <div className="mt-1 text-xs font-medium text-white/40">
        RedditPulse Tracking Score™
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// MAIN DASHBOARD
// ═══════════════════════════════════════════════════════════════════════
export default function DashboardPage() {
  const [selectedAccount, setSelectedAccount] = useState<string>('all');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [postFilter, setPostFilter] = useState<PostFilter>('all');
  const [alertFilter, setAlertFilter] = useState<AlertFilter>('all');
  const [sortKey, setSortKey] = useState<SortKey>('created_utc');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [telegramNotifs, setTelegramNotifs] = useState(false);
  const [discordNotifs, setDiscordNotifs] = useState(true);
  const [autoScan, setAutoScan] = useState(true);
  const [banWaveAlerts, setBanWaveAlerts] = useState(true);
  const [scanInterval, setScanInterval] = useState('15');
  const [isPro, setIsPro] = useState(false);

  // SharingSocials click tracking
  interface SSLink {
    id: string;
    path: string;
    link: string;
    clicks: number;
    uniqueClicks: number;
    createdAt: string;
    type: string;
  }
  const [ssLinks, setSsLinks] = useState<SSLink[]>([]);
  const [ssLoading, setSsLoading] = useState(true);
  const [ssError, setSsError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/sharingsocials')
      .then(res => {
        if (!res.ok) throw new Error(`API error ${res.status}`);
        return res.json();
      })
      .then(json => {
        const links = (json.data || []) as SSLink[];
        // Sort by clicks desc
        links.sort((a: SSLink, b: SSLink) => b.clicks - a.clicks);
        setSsLinks(links);
        setSsLoading(false);
      })
      .catch(err => {
        console.error('SharingSocials fetch error:', err);
        setSsError(err.message);
        setSsLoading(false);
      });
  }, []);

  const generatedAlerts = useMemo(() => generateAlerts(), []);
  const [alerts, setAlerts] = useState(generatedAlerts);

  // Computed data
  const filteredAccountData = useMemo(() => {
    if (selectedAccount === 'all') {
      return accountNames.map(name => ({
        name,
        data: realData.accounts[name],
        health: computeHealthScore(realData.accounts[name]),
        rts: computeRTSScore(realData.accounts[name]),
      }));
    }
    const acc = realData.accounts[selectedAccount];
    if (!acc) return [];
    return [{
      name: selectedAccount,
      data: acc,
      health: computeHealthScore(acc),
      rts: computeRTSScore(acc),
    }];
  }, [selectedAccount]);

  const summary = useMemo(() => {
    const accs = filteredAccountData;
    const totalPosts = accs.reduce((s, a) => s + a.data.total_posts, 0);
    const totalRemoved = accs.reduce((s, a) => s + a.data.removed_count, 0);
    const totalRedgifs = accs.reduce((s, a) => s + a.data.redgifs_count, 0);
    const totalKarma = accs.reduce((s, a) => {
      return s + a.data.posts.reduce((ps, p) => ps + p.score, 0);
    }, 0);
    const avgHealth = accs.length ? Math.round(accs.reduce((s, a) => s + a.health, 0) / accs.length) : 0;
    const avgRts = accs.length ? Math.round(accs.reduce((s, a) => s + a.rts, 0) / accs.length) : 0;
    const uniqueSubs = new Set(accs.flatMap(a => a.data.subreddits_posted));
    const removalRate = totalPosts > 0 ? ((totalRemoved / totalPosts) * 100).toFixed(1) : '0';
    return {
      totalKarma, totalPosts, totalRemoved, totalRedgifs,
      avgHealth, avgRts, uniqueSubs: uniqueSubs.size,
      accountCount: accs.length, removalRate,
    };
  }, [filteredAccountData]);

  const unreadCount = useMemo(() => alerts.filter(a => !a.isRead).length, [alerts]);

  const karmaChartData = useMemo(() => {
    return buildKarmaTimeline(selectedAccount === 'all' ? undefined : selectedAccount);
  }, [selectedAccount]);

  const removalBreakdown = useMemo(() => getRemovalBreakdown(), []);
  const postingHours = useMemo(() => getBestPostingHours(), []);
  const dayOfWeekStats = useMemo(() => getDayOfWeekStats(), []);

  const filteredPosts = useMemo(() => {
    let posts = selectedAccount === 'all'
      ? allRealPosts
      : allRealPosts.filter(p => p.accountUsername === selectedAccount);

    if (postFilter === 'live') posts = posts.filter(p => !p.removed_by_category);
    else if (postFilter === 'removed') posts = posts.filter(p => !!p.removed_by_category);
    else if (postFilter === 'redgifs') posts = posts.filter(p => p.url?.includes('redgifs.com'));

    return [...posts].sort((a, b) => {
      const aV = a[sortKey] ?? 0;
      const bV = b[sortKey] ?? 0;
      return sortDir === 'desc' ? (bV as number) - (aV as number) : (aV as number) - (bV as number);
    });
  }, [selectedAccount, postFilter, sortKey, sortDir]);

  const filteredAlerts = useMemo(() => {
    let a = selectedAccount === 'all'
      ? alerts
      : alerts.filter(al => al.accountUsername === selectedAccount || !al.accountUsername);
    if (alertFilter !== 'all') a = a.filter(al => al.type === alertFilter);
    return a;
  }, [alerts, selectedAccount, alertFilter]);

  const filteredSubredditStats = useMemo(() => {
    let stats = subredditStats;
    if (selectedAccount !== 'all') {
      const accSubs = new Set(realData.accounts[selectedAccount]?.subreddits_posted || []);
      stats = stats.filter(s => accSubs.has(s.name));
    }
    return stats.sort((a, b) => b.totalScore - a.totalScore);
  }, [selectedAccount]);

  // RedGIFs data
  const redgifsData = useMemo(() => {
    const posts = selectedAccount === 'all'
      ? allRealPosts
      : allRealPosts.filter(p => p.accountUsername === selectedAccount);
    return posts.filter(p => p.url?.includes('redgifs.com')).sort((a, b) => b.score - a.score);
  }, [selectedAccount]);

  const markAllRead = useCallback(() => setAlerts(prev => prev.map(a => ({ ...a, isRead: true }))), []);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'desc' ? 'asc' : 'desc');
    else { setSortKey(key); setSortDir('desc'); }
  };

  const sortArrow = (key: SortKey) => sortKey === key ? (sortDir === 'desc' ? ' ↓' : ' ↑') : '';

  // ───────────────────────────────────────────────────────────
  const REMOVAL_COLORS: Record<string, string> = {
    moderator: '#f59e0b',
    automod_filtered: '#f97316',
    reddit: '#ef4444',
    anti_evil_ops: '#a855f7',
  };

  const PIE_COLORS = ['#f59e0b', '#f97316', '#ef4444', '#a855f7', '#6b7280'];

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* ── Background Orbs ── */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute left-1/4 top-1/4 h-[500px] w-[500px] rounded-full bg-[#7C3AED]/[0.06] blur-[150px]" />
        <div className="absolute right-1/4 bottom-1/4 h-[400px] w-[400px] rounded-full bg-[#FF4500]/[0.04] blur-[120px]" />
        <div className="absolute left-1/2 top-3/4 h-[300px] w-[300px] rounded-full bg-emerald-500/[0.03] blur-[100px]" />
      </div>

      {/* ── Top Bar ── */}
      <header className="sticky top-0 z-50 bg-[#060411]/80 backdrop-blur-xl border-b border-white/[0.08]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#FF4500] to-[#7C3AED] flex items-center justify-center text-xs font-bold shadow-[0_0_20px_rgba(255,69,0,0.3)]">RP</div>
            <span className="text-sm font-semibold hidden sm:block bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">RedditPulse</span>
            <Badge className="hidden sm:flex bg-[#7C3AED]/20 text-[#7C3AED] border-[#7C3AED]/30 text-[10px]">PRO</Badge>
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/[0.08] transition-colors">
              {selectedAccount === 'all' ? `All Accounts (${accountNames.length})` : `u/${selectedAccount}`}
              <ChevronDown className="w-3.5 h-3.5 opacity-50" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center" className="bg-[#0d0a1a] border-white/10">
              <DropdownMenuItem onClick={() => setSelectedAccount('all')}>All Accounts ({accountNames.length})</DropdownMenuItem>
              {accountNames.map(name => (
                <DropdownMenuItem key={name} onClick={() => setSelectedAccount(name)}>
                  <span className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: accountColors[name] }} />
                  u/{name}
                  <span className="ml-auto text-xs text-white/30">{realData.accounts[name].total_posts}p</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-white/30 bg-white/[0.03] px-2.5 py-1 rounded-lg border border-white/5">
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live
            </div>
            <button className="relative p-2 rounded-lg hover:bg-white/5 transition-colors">
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#FF4500] text-[10px] font-bold flex items-center justify-center animate-pulse">{unreadCount}</span>
              )}
            </button>
            <button onClick={() => setSettingsOpen(true)} className="p-2 rounded-lg hover:bg-white/5 transition-colors">
              <Settings className="w-4 h-4" />
            </button>
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#FF4500]/60 to-[#7C3AED]/60 flex items-center justify-center text-xs font-bold shadow-[0_0_15px_rgba(124,58,237,0.3)]">P</div>
          </div>
        </div>
      </header>

      {/* ── Content ── */}
      <Tabs defaultValue="overview" className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 pt-3 pb-8">
        <TabsList className="bg-white/5 border border-white/10 rounded-lg p-1 mb-5 w-full sm:w-auto flex">
          <TabsTrigger value="overview" className="text-sm data-[state=active]:bg-white/10 data-[state=active]:text-white rounded-md px-3 sm:px-4">
            <Activity className="w-3.5 h-3.5 mr-1.5 hidden sm:block" />Overview
          </TabsTrigger>
          <TabsTrigger value="posts" className="text-sm data-[state=active]:bg-white/10 data-[state=active]:text-white rounded-md px-3 sm:px-4">
            <FileText className="w-3.5 h-3.5 mr-1.5 hidden sm:block" />Posts
          </TabsTrigger>
          <TabsTrigger value="alerts" className="text-sm data-[state=active]:bg-white/10 data-[state=active]:text-white rounded-md px-3 sm:px-4">
            <Bell className="w-3.5 h-3.5 mr-1.5 hidden sm:block" />
            Alerts{unreadCount > 0 && <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-[#FF4500] text-[10px] font-bold">{unreadCount}</span>}
            <span className="ml-1 px-1 py-0.5 rounded bg-[#7C3AED]/20 text-[#7C3AED] text-[8px] font-bold leading-none">PRO</span>
          </TabsTrigger>
          <TabsTrigger value="subreddits" className="text-sm data-[state=active]:bg-white/10 data-[state=active]:text-white rounded-md px-3 sm:px-4">
            <Globe className="w-3.5 h-3.5 mr-1.5 hidden sm:block" />Subs
          </TabsTrigger>
          <TabsTrigger value="redgifs" className="text-sm data-[state=active]:bg-white/10 data-[state=active]:text-white rounded-md px-3 sm:px-4">
            <Play className="w-3.5 h-3.5 mr-1.5 hidden sm:block" />RedGIFs
            <span className="ml-1 px-1 py-0.5 rounded bg-[#7C3AED]/20 text-[#7C3AED] text-[8px] font-bold leading-none">PRO</span>
          </TabsTrigger>
          <TabsTrigger value="insights" className="text-sm data-[state=active]:bg-white/10 data-[state=active]:text-white rounded-md px-3 sm:px-4">
            <Zap className="w-3.5 h-3.5 mr-1.5 hidden sm:block" />Insights
            <span className="ml-1 px-1 py-0.5 rounded bg-[#7C3AED]/20 text-[#7C3AED] text-[8px] font-bold leading-none">PRO</span>
          </TabsTrigger>
          <TabsTrigger value="strategy" className="text-sm data-[state=active]:bg-white/10 data-[state=active]:text-white rounded-md px-3 sm:px-4">
            <Target className="w-3.5 h-3.5 mr-1.5 hidden sm:block" />Strategy
            <span className="ml-1 px-1 py-0.5 rounded bg-[#7C3AED]/20 text-[#7C3AED] text-[8px] font-bold leading-none">PRO</span>
          </TabsTrigger>
        </TabsList>

        {/* ═══════════════════════════════════════════════════════
            OVERVIEW TAB
            ═══════════════════════════════════════════════════════ */}
        <TabsContent value="overview" className="space-y-5 mt-0">

          {/* Glory Row: RTS + Percentile + Revenue */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

            {/* RTS Score Gauge */}
            <div className="relative glass-card rounded-xl p-2 flex flex-col items-center shadow-[0_0_30px_rgba(124,58,237,0.15)] hover:shadow-[0_0_50px_rgba(124,58,237,0.25)] transition-shadow duration-500">
              <div className={!isPro ? 'blur-md pointer-events-none select-none' : ''}>
                <RTSGauge score={summary.avgRts} size={90} />
              </div>
              {!isPro && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-xl bg-black/40 backdrop-blur-[2px]">
                  <Lock className="w-6 h-6 text-white/60 mb-2" />
                  <span className="text-xs text-white/70 font-medium mb-2">RTS Score is a PRO feature</span>
                  <button className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#FF4500] to-[#7C3AED] text-xs font-bold text-white hover:opacity-90 transition-opacity">
                    Upgrade to PRO
                  </button>
                </div>
              )}
            </div>

            {/* Percentile Rank */}
            <div className="relative glass-card rounded-xl p-2 flex flex-col items-center justify-center shadow-[0_0_20px_rgba(234,179,8,0.1)] hover:shadow-[0_0_40px_rgba(234,179,8,0.2)] transition-shadow duration-500">
              <div className={!isPro ? 'blur-md pointer-events-none select-none' : ''}>
                <div className="text-xl font-black bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">
                  Top 4.7%
                </div>
                <div className="text-xs text-white/50 mt-1">of all creators in tracked subreddits</div>
                <div className="flex gap-1.5 mt-2 flex-wrap justify-center">
                  <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 text-[10px]">
                    <Crown className="w-3 h-3 mr-1" />Top 1.2% r/SipsTea
                  </Badge>
                  <Badge className="bg-purple-500/10 text-purple-400 border-purple-500/20 text-[10px]">
                    Top 8% r/PetiteGoneWild
                  </Badge>
                </div>
                <div className="mt-2 text-[10px] text-white/30">
                  Ranking based on {summary.totalPosts} posts across {summary.uniqueSubs} subreddits
                </div>
              </div>
              {!isPro && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-xl bg-black/40 backdrop-blur-[2px]">
                  <Lock className="w-6 h-6 text-white/60 mb-2" />
                  <span className="text-xs text-white/70 font-medium mb-2">Percentile Rank is a PRO feature</span>
                  <button className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#FF4500] to-[#7C3AED] text-xs font-bold text-white hover:opacity-90 transition-opacity">
                    Upgrade to PRO
                  </button>
                </div>
              )}
            </div>

            {/* Revenue Estimate */}
            <div className="relative glass-card rounded-xl p-2 flex flex-col items-center justify-center shadow-[0_0_20px_rgba(34,197,94,0.1)] hover:shadow-[0_0_40px_rgba(34,197,94,0.2)] transition-shadow duration-500">
              <div className={!isPro ? 'blur-md pointer-events-none select-none' : ''}>
                <div className="text-xl font-black bg-gradient-to-r from-emerald-400 to-green-500 bg-clip-text text-transparent">
                  $3,200
                </div>
                <div className="text-xs text-white/50 mt-1">estimated monthly revenue from Reddit</div>
                <div className="grid grid-cols-2 gap-2 mt-2 w-full">
                  <div className="text-center">
                    <div className="text-base font-bold text-cyan-400">{summary.totalRedgifs}</div>
                    <div className="text-[10px] text-white/30">RedGIFs links</div>
                  </div>
                  <div className="text-center">
                    <div className="text-base font-bold text-orange-400">{fmtNum(summary.totalKarma)}</div>
                    <div className="text-[10px] text-white/30">total karma</div>
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-[10px] text-emerald-400/60">
                  <DollarSign className="w-3 h-3" />
                  ~${(summary.totalKarma * 0.07).toFixed(0)}/post average value
                </div>
              </div>
              {!isPro && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-xl bg-black/40 backdrop-blur-[2px]">
                  <Lock className="w-6 h-6 text-white/60 mb-2" />
                  <span className="text-xs text-white/70 font-medium mb-2">Revenue Estimate is a PRO feature</span>
                  <button className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#FF4500] to-[#7C3AED] text-xs font-bold text-white hover:opacity-90 transition-opacity">
                    Upgrade to PRO
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Secondary Stats Row */}
          <div className="grid grid-cols-3 sm:grid-cols-7 gap-1.5">
            <StatCard label="Total Karma" value={fmtNum(summary.totalKarma)} trend={12} icon={<TrendingUp className="w-3 h-3" />} />
            <StatCard label="Posts" value={summary.totalPosts.toString()} icon={<FileText className="w-3 h-3" />} />
            <StatCard label="Removals" value={summary.totalRemoved.toString()} icon={<Shield className="w-3 h-3 text-red-400" />} negative />
            <StatCard label="Rate" value={`${summary.removalRate}%`} icon={<AlertTriangle className="w-3 h-3 text-red-400" />} negative />
            <StatCard label="RedGIFs" value={summary.totalRedgifs.toString()} icon={<Eye className="w-3 h-3 text-cyan-400" />} />
            <StatCard label="Subreddits" value={summary.uniqueSubs.toString()} icon={<Globe className="w-3 h-3 text-purple-400" />} />
            <StatCard label="Accounts" value={summary.accountCount.toString()} icon={<Users className="w-3 h-3 text-blue-400" />} />
          </div>

          {/* Click Tracking Section (FREE - SharingSocials) */}
          <div className="glass-card rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-white/70 flex items-center gap-2">
                <Target className="w-4 h-4 text-[#FF4500]" />
                Click Tracking
                <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[9px]">FREE</Badge>
              </h3>
              {ssLinks.length > 0 && (
                <div className="flex items-center gap-2">
                  <Badge className="bg-white/5 text-white/50 border-white/10 text-[9px]">
                    {fmtNum(ssLinks.reduce((s, l) => s + l.clicks, 0))} total clicks
                  </Badge>
                  <a
                    href="https://sharingsocials.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] text-[#FF4500]/60 hover:text-[#FF4500] transition-colors"
                  >
                    via SharingSocials
                  </a>
                </div>
              )}
            </div>

            {ssLoading ? (
              <div className="flex items-center justify-center py-6 gap-2">
                <RefreshCw className="w-4 h-4 text-white/30 animate-spin" />
                <span className="text-xs text-white/30">Loading click data...</span>
              </div>
            ) : ssError ? (
              <div className="text-center py-6">
                <div className="text-xs text-red-400/60">Failed to load click data</div>
                <div className="text-[10px] text-white/20 mt-1">{ssError}</div>
              </div>
            ) : ssLinks.length === 0 ? (
              <div className="text-center py-6">
                <div className="text-xs text-white/40">No tracking links found</div>
                <div className="text-[10px] text-white/20 mt-1">Create links at SharingSocials to start tracking</div>
              </div>
            ) : (
              <div className="space-y-2">
                {ssLinks.filter(l => l.clicks > 0).map((link) => {
                  const ctr = link.clicks > 0 ? ((link.uniqueClicks / link.clicks) * 100).toFixed(1) : '0';
                  const created = new Date(link.createdAt);
                  const dateStr = created.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                  return (
                    <div key={link.id} className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-2.5 hover:bg-white/[0.04] transition-colors">
                      <div className="w-8 h-8 rounded-lg bg-[#FF4500]/10 flex items-center justify-center shrink-0">
                        <ArrowRight className="w-3.5 h-3.5 text-[#FF4500]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-mono text-[#FF4500]/80">/{link.path}</div>
                        <div className="text-[10px] text-white/30 truncate">Created {dateStr} · {link.type}</div>
                      </div>
                      <div className="flex gap-4 shrink-0 text-center">
                        <div>
                          <div className="text-sm font-bold text-white">{fmtNum(link.clicks)}</div>
                          <div className="text-[9px] text-white/30">clicks</div>
                        </div>
                        <div className="hidden sm:block">
                          <div className="text-sm font-bold text-white/70">{fmtNum(link.uniqueClicks)}</div>
                          <div className="text-[9px] text-white/30">unique</div>
                        </div>
                        <div className="hidden sm:block">
                          <div className="text-sm font-bold text-emerald-400">{ctr}%</div>
                          <div className="text-[9px] text-white/30">unique %</div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Show zero-click links collapsed */}
                {ssLinks.filter(l => l.clicks === 0).length > 0 && (
                  <div className="pt-1">
                    <div className="text-[10px] text-white/20 px-2">
                      + {ssLinks.filter(l => l.clicks === 0).length} links with no clicks yet
                    </div>
                  </div>
                )}
              </div>
            )}
            <div className="mt-3 text-center">
              <div className="text-[10px] text-white/30">Live click tracking powered by SharingSocials · Updates every 5 min</div>
            </div>
          </div>

          {/* Karma Chart + Removal Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Karma Velocity Chart */}
            <div className="lg:col-span-2 glass-card rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-white/70 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#7C3AED]" />
                  Karma Velocity
                </h3>
                <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[10px]">
                  ↑ {fmtNum(summary.totalKarma)} total
                </Badge>
              </div>
              <div className="h-[220px] sm:h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={karmaChartData} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="karmaGradDash" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#7C3AED" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="#7C3AED" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="date" tick={{ fill: '#8b85a0', fontSize: 10 }} tickFormatter={v => v.slice(5)} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#8b85a0', fontSize: 10 }} tickFormatter={v => fmtNum(Number(v))} axisLine={false} tickLine={false} width={50} />
                    <RechartsTooltip
                      contentStyle={{ background: '#0d0a1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12, color: '#f0eef5' }}
                      formatter={(value) => [fmtNum(Number(value)), 'Cumulative Karma']}
                      labelFormatter={l => `Date: ${l}`}
                    />
                    <Area type="monotone" dataKey="totalKarma" stroke="#7C3AED" fill="url(#karmaGradDash)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Removal Breakdown Pie */}
            <div className="glass-card rounded-xl p-4">
              <h3 className="text-sm font-medium text-white/70 mb-3 flex items-center gap-2">
                <Shield className="w-4 h-4 text-red-400" />
                Removal Breakdown
              </h3>
              <div className="h-[160px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={removalBreakdown}
                      cx="50%" cy="50%"
                      innerRadius={40} outerRadius={65}
                      paddingAngle={3}
                      dataKey="count"
                      nameKey="label"
                    >
                      {removalBreakdown.map((entry, i) => (
                        <Cell key={entry.reason} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip
                      contentStyle={{ background: '#0d0a1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12, color: '#f0eef5' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-1.5 mt-2">
                {removalBreakdown.map((r, i) => (
                  <div key={r.reason} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                      <span className="text-white/60">{r.label}</span>
                    </div>
                    <span className="text-white font-medium">{r.count}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between text-xs pt-1 border-t border-white/5">
                  <span className="text-white/40">Total Removed</span>
                  <span className="text-red-400 font-bold">{summary.totalRemoved}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Best Posting Times Heatmap */}
          <div className="glass-card rounded-xl p-4">
            <h3 className="text-sm font-medium text-white/70 mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#7C3AED]" />
              Best Posting Times (UTC)
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {/* Hourly */}
              <div>
                <div className="text-xs text-white/30 mb-2">By Hour</div>
                <div className="grid grid-cols-8 gap-1">
                  {postingHours.map(h => (
                    <HeatmapCell
                      key={h.hour}
                      value={h.posts}
                      max={Math.max(...postingHours.map(x => x.posts))}
                      label={`${h.hour}h`}
                    />
                  ))}
                </div>
              </div>
              {/* Day of week */}
              <div>
                <div className="text-xs text-white/30 mb-2">By Day</div>
                <div className="grid grid-cols-7 gap-1">
                  {dayOfWeekStats.map(d => (
                    <HeatmapCell
                      key={d.day}
                      value={d.posts}
                      max={Math.max(...dayOfWeekStats.map(x => x.posts))}
                      label={d.day}
                    />
                  ))}
                </div>
                <div className="mt-3">
                  <div className="text-xs text-white/30 mb-2">Avg Score by Day</div>
                  <div className="h-[100px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={dayOfWeekStats} margin={{ top: 4, right: 4, bottom: 0, left: 4 }}>
                        <XAxis dataKey="day" tick={{ fill: '#71717a', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <Bar dataKey="avgScore" fill="#7C3AED" radius={[3, 3, 0, 0]} />
                        <RechartsTooltip
                          contentStyle={{ background: '#0d0a1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 11, color: '#f0eef5' }}
                          formatter={(value: any) => [`${value}`, 'Avg Score']}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Account Health Cards */}
          <div>
            <h3 className="text-sm font-medium text-white/70 mb-3 flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-400" />
              Account Health
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {accountNames.map(name => {
                const acc = realData.accounts[name];
                const health = computeHealthScore(acc);
                const rts = computeRTSScore(acc);
                const hc = healthColor(health);
                return (
                  <button
                    key={name}
                    onClick={() => setSelectedAccount(name)}
                    className={`glass-card rounded-xl p-4 text-left hover:bg-white/[0.06] transition-all duration-300 group ${
                      selectedAccount === name ? 'ring-1 ring-[#7C3AED]/50' : ''
                    } ${hc.glow}`}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold transition-transform group-hover:scale-110"
                        style={{ backgroundColor: (accountColors[name] ?? '#666') + '25', color: accountColors[name] ?? '#666' }}
                      >
                        {name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium truncate">u/{name}</div>
                        <div className="text-xs text-white/40">{acc.total_posts} posts · {acc.subreddit_count} subs</div>
                      </div>
                      <div className={`text-lg font-bold ${hc.text}`}>{health}</div>
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-center">
                      <div>
                        <div className="text-[10px] text-white/30">RTS</div>
                        <div className="text-sm font-bold text-white">{rts}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-white/30">Posts</div>
                        <div className="text-sm font-bold text-white">{acc.total_posts}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-white/30">Removed</div>
                        <div className="text-sm font-bold text-red-400">{acc.removed_count}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-white/30">Rate</div>
                        <div className={`text-sm font-bold ${acc.removal_rate > 15 ? 'text-red-400' : acc.removal_rate > 8 ? 'text-amber-400' : 'text-emerald-400'}`}>
                          {acc.removal_rate}%
                        </div>
                      </div>
                    </div>

                    {/* Mini sparkline of post scores */}
                    <div className="mt-2">
                      <Sparkline
                        data={acc.posts.slice(-20).map(p => p.score)}
                        color={accountColors[name] ?? '#7C3AED'}
                        width={260}
                        height={30}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RedGIFs Overview */}
          <div className="glass-card rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-white/70 flex items-center gap-2">
                <Play className="w-4 h-4 text-cyan-400" />
                RedGIFs Overview
              </h3>
              <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 text-[10px]">
                {summary.totalRedgifs} links tracked
              </Badge>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
              <div className="rounded-xl border border-white/5 bg-white/[0.02] p-2 text-center">
                <div className="text-lg font-extrabold text-cyan-400">{summary.totalRedgifs}</div>
                <div className="text-[10px] text-white/30">Total Links</div>
              </div>
              <div className="rounded-xl border border-white/5 bg-white/[0.02] p-2 text-center">
                <div className="text-lg font-extrabold text-pink-400">
                  {fmtNum(redgifsData.reduce((s, p) => s + p.score, 0))}
                </div>
                <div className="text-[10px] text-white/30">Total Upvotes</div>
              </div>
              <div className="rounded-xl border border-white/5 bg-white/[0.02] p-2 text-center">
                <div className="text-lg font-extrabold text-white">
                  {redgifsData.length > 0 ? Math.round(redgifsData.reduce((s, p) => s + p.score, 0) / redgifsData.length) : 0}
                </div>
                <div className="text-[10px] text-white/30">Avg Score</div>
              </div>
              <div className="rounded-xl border border-white/5 bg-white/[0.02] p-2 text-center">
                <div className="text-lg font-extrabold text-emerald-400">
                  {redgifsData.length > 0 ? (redgifsData.filter(p => !p.removed_by_category).length / redgifsData.length * 100).toFixed(0) : 0}%
                </div>
                <div className="text-[10px] text-white/30">Survival Rate</div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-xs text-white/30 font-medium uppercase tracking-wider">Top Performing</div>
              {redgifsData.slice(0, 5).map((p, i) => (
                <div key={i} className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3 hover:bg-white/[0.04] transition-colors">
                  <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-pink-500/20 to-cyan-500/20 flex items-center justify-center shrink-0">
                    <Play className="h-4 w-4 text-white/60" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-white/80 truncate">{p.title}</div>
                    <div className="text-xs text-white/30">
                      r/{p.subreddit} · u/{p.accountUsername} · {timeAgo(p.created_utc)}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-bold text-cyan-400">{fmtNum(p.score)}</div>
                    <div className="text-xs text-white/30">{p.num_comments} 💬</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Activity Feed */}
          <div className="glass-card rounded-xl p-4">
            <h3 className="text-sm font-medium text-white/70 mb-3 flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              Recent Activity
            </h3>
            <div className="space-y-2">
              {allRealPosts
                .sort((a, b) => b.created_utc - a.created_utc)
                .slice(0, 12)
                .map((p, i) => {
                  const isRemoved = !!p.removed_by_category;
                  const isRedgifs = p.url?.includes('redgifs.com');
                  return (
                    <div key={i} className="flex items-start gap-3 py-1.5 border-b border-white/5 last:border-0">
                      {isRemoved ? (
                        <Trash2 className="w-4 h-4 mt-0.5 shrink-0 text-red-400" />
                      ) : isRedgifs ? (
                        <Play className="w-4 h-4 mt-0.5 shrink-0 text-cyan-400" />
                      ) : (
                        <FileText className="w-4 h-4 mt-0.5 shrink-0 text-emerald-400" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="text-sm truncate">{p.title}</div>
                        <div className="text-xs text-white/40">
                          u/{p.accountUsername} → r/{p.subreddit} · {fmtNum(p.score)} pts · {timeAgo(p.created_utc)}
                        </div>
                      </div>
                      {isRemoved && (
                        <Badge className={`text-[10px] border shrink-0 ${removalColor(p.removed_by_category).cls}`}>
                          {removalColor(p.removed_by_category).label}
                        </Badge>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        </TabsContent>

        {/* ═══════════════════════════════════════════════════════
            POSTS TAB
            ═══════════════════════════════════════════════════════ */}
        <TabsContent value="posts" className="space-y-4 mt-0">
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'live', 'removed', 'redgifs'] as PostFilter[]).map(f => (
              <button
                key={f}
                onClick={() => setPostFilter(f)}
                className={`px-3 py-1.5 text-xs rounded-full border transition-all ${
                  postFilter === f
                    ? 'bg-white/10 border-white/20 text-white shadow-[0_0_15px_rgba(124,58,237,0.2)]'
                    : 'bg-white/[0.03] border-white/10 text-white/50 hover:text-white/70 hover:bg-white/[0.06]'
                }`}
              >
                {f === 'all' ? `All (${allRealPosts.length})` :
                 f === 'live' ? `✅ Live (${allRealPosts.filter(p => !p.removed_by_category).length})` :
                 f === 'removed' ? `🔴 Removed (${allRealPosts.filter(p => !!p.removed_by_category).length})` :
                 `🎥 RedGIFs (${allRealPosts.filter(p => p.url?.includes('redgifs.com')).length})`}
              </button>
            ))}
            <span className="text-xs text-white/30 self-center ml-auto">{filteredPosts.length} posts</span>
          </div>

          <div className="glass-card rounded-xl overflow-hidden">
            <ScrollArea className="h-[600px]">
              <Table>
                <TableHeader>
                  <TableRow className="border-white/10 hover:bg-transparent">
                    <TableHead className="text-white/50 text-xs sticky top-0 bg-[#060411]/90 backdrop-blur-sm">Account</TableHead>
                    <TableHead className="text-white/50 text-xs sticky top-0 bg-[#060411]/90 backdrop-blur-sm">Title</TableHead>
                    <TableHead className="text-white/50 text-xs sticky top-0 bg-[#060411]/90 backdrop-blur-sm">Subreddit</TableHead>
                    <TableHead
                      className="text-white/50 text-xs cursor-pointer hover:text-white/70 sticky top-0 bg-[#060411]/90 backdrop-blur-sm"
                      onClick={() => handleSort('score')}
                    >
                      Score{sortArrow('score')}
                    </TableHead>
                    <TableHead
                      className="text-white/50 text-xs cursor-pointer hover:text-white/70 hidden sm:table-cell sticky top-0 bg-[#060411]/90 backdrop-blur-sm"
                      onClick={() => handleSort('upvote_ratio')}
                    >
                      Upvote%{sortArrow('upvote_ratio')}
                    </TableHead>
                    <TableHead
                      className="text-white/50 text-xs cursor-pointer hover:text-white/70 hidden md:table-cell sticky top-0 bg-[#060411]/90 backdrop-blur-sm"
                      onClick={() => handleSort('num_comments')}
                    >
                      Comments{sortArrow('num_comments')}
                    </TableHead>
                    <TableHead className="text-white/50 text-xs hidden lg:table-cell sticky top-0 bg-[#060411]/90 backdrop-blur-sm">Type</TableHead>
                    <TableHead className="text-white/50 text-xs sticky top-0 bg-[#060411]/90 backdrop-blur-sm">Status</TableHead>
                    <TableHead
                      className="text-white/50 text-xs cursor-pointer hover:text-white/70 sticky top-0 bg-[#060411]/90 backdrop-blur-sm"
                      onClick={() => handleSort('created_utc')}
                    >
                      Posted{sortArrow('created_utc')}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPosts.slice(0, 100).map((post, idx) => {
                    const rc = removalColor(post.removed_by_category);
                    const isRedgifs = post.url?.includes('redgifs.com');
                    return (
                      <TableRow key={idx} className="border-white/5 hover:bg-white/[0.03] transition-colors">
                        <TableCell className="text-xs">
                          <span className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accountColors[post.accountUsername] }} />
                            <span className="text-white/60">{post.accountUsername}</span>
                          </span>
                        </TableCell>
                        <TableCell className="text-sm max-w-[200px] truncate">{post.title}</TableCell>
                        <TableCell className="text-xs">
                          <Badge variant="outline" className="text-[10px] border-white/10 hover:bg-white/5">
                            r/{post.subreddit}
                          </Badge>
                        </TableCell>
                        <TableCell className={`text-sm font-medium ${post.score > 100 ? 'text-emerald-400' : post.score > 10 ? 'text-white' : 'text-white/50'}`}>
                          {fmtNum(post.score)}
                        </TableCell>
                        <TableCell className="text-xs text-white/60 hidden sm:table-cell">
                          {(post.upvote_ratio * 100).toFixed(0)}%
                        </TableCell>
                        <TableCell className="text-xs text-white/60 hidden md:table-cell">
                          {post.num_comments}
                        </TableCell>
                        <TableCell className="text-xs hidden lg:table-cell">
                          {isRedgifs ? (
                            <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 text-[10px]">
                              <Play className="w-2.5 h-2.5 mr-0.5" />RedGIF
                            </Badge>
                          ) : (
                            <span className="text-white/20">Image</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {post.removed_by_category ? (
                            <Badge className={`text-[10px] border ${rc.cls}`}>{rc.label}</Badge>
                          ) : (
                            <span className="text-emerald-400 text-xs flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />Live
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-white/40">{timeAgo(post.created_utc)}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </ScrollArea>
          </div>

          {filteredPosts.length > 100 && (
            <div className="text-center text-xs text-white/30">
              Showing 100 of {filteredPosts.length} posts
            </div>
          )}
        </TabsContent>

        {/* ═══════════════════════════════════════════════════════
            ALERTS TAB
            ═══════════════════════════════════════════════════════ */}
        <TabsContent value="alerts" className="space-y-4 mt-0">
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'removal', 'shadowban', 'health_warning', 'ban_wave'] as AlertFilter[]).map(f => (
              <button
                key={f}
                onClick={() => setAlertFilter(f)}
                className={`px-3 py-1.5 text-xs rounded-full border transition-all ${
                  alertFilter === f
                    ? 'bg-white/10 border-white/20 text-white'
                    : 'bg-white/[0.03] border-white/10 text-white/50 hover:text-white/70'
                }`}
              >
                {f === 'all' ? 'All' :
                 f === 'removal' ? '🔴 Removals' :
                 f === 'shadowban' ? '👻 Shadowban' :
                 f === 'health_warning' ? '⚠️ Health' :
                 '🌊 Ban Wave'}
              </button>
            ))}
            <button onClick={markAllRead} className="ml-auto text-xs text-white/40 hover:text-white/60 flex items-center gap-1 transition-colors">
              <CheckCheck className="w-3 h-3" /> Mark all read
            </button>
          </div>

          {/* Alert summary cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="glass-card rounded-xl p-3 border-l-2 border-l-red-500">
              <div className="text-xs text-white/40">Critical</div>
              <div className="text-xl font-bold text-red-400">
                {alerts.filter(a => a.severity === 'critical').length}
              </div>
            </div>
            <div className="glass-card rounded-xl p-3 border-l-2 border-l-amber-500">
              <div className="text-xs text-white/40">Warnings</div>
              <div className="text-xl font-bold text-amber-400">
                {alerts.filter(a => a.severity === 'warning').length}
              </div>
            </div>
            <div className="glass-card rounded-xl p-3 border-l-2 border-l-blue-500">
              <div className="text-xs text-white/40">Info</div>
              <div className="text-xl font-bold text-blue-400">
                {alerts.filter(a => a.severity === 'info').length}
              </div>
            </div>
            <div className="glass-card rounded-xl p-3 border-l-2 border-l-purple-500">
              <div className="text-xs text-white/40">Unread</div>
              <div className="text-xl font-bold text-purple-400">{unreadCount}</div>
            </div>
          </div>

          {filteredAlerts.length === 0 ? (
            <div className="glass-card rounded-xl p-12 text-center">
              <div className="text-3xl mb-2">🎉</div>
              <div className="text-sm text-white/50">All clear — no alerts matching filter</div>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredAlerts.map(alert => {
                const severityColors = {
                  critical: { border: 'border-l-red-500', icon: 'text-red-400', bg: 'bg-red-500/5' },
                  warning: { border: 'border-l-amber-500', icon: 'text-amber-400', bg: 'bg-amber-500/5' },
                  info: { border: 'border-l-blue-500', icon: 'text-blue-400', bg: 'bg-blue-500/5' },
                };
                const sc = severityColors[alert.severity] || severityColors.info;
                const alertIcons: Record<string, typeof Bell> = {
                  removal: Trash2,
                  shadowban: EyeOff,
                  health_warning: AlertTriangle,
                  ban_wave: Shield,
                  info: Zap,
                };
                const Icon = alertIcons[alert.type] || Bell;

                return (
                  <div
                    key={alert.id}
                    className={`glass-card rounded-xl p-3 flex items-start gap-3 border-l-2 ${sc.border} ${
                      !alert.isRead ? sc.bg : ''
                    } hover:bg-white/[0.04] transition-colors`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-white/5`}>
                      <Icon className={`w-4 h-4 ${sc.icon}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{alert.title}</span>
                        {!alert.isRead && <span className="w-1.5 h-1.5 rounded-full bg-[#FF4500] animate-pulse" />}
                        <Badge className={`text-[9px] ml-auto ${
                          alert.severity === 'critical' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                          alert.severity === 'warning' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                          'bg-blue-500/10 text-blue-400 border-blue-500/20'
                        }`}>
                          {alert.severity}
                        </Badge>
                      </div>
                      <div className="text-xs text-white/50 mt-0.5">{alert.body}</div>
                      <div className="text-xs text-white/30 mt-1">
                        {alert.accountUsername && (
                          <span className="inline-flex items-center gap-1 mr-2">
                            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accountColors[alert.accountUsername] ?? '#666' }} />
                            u/{alert.accountUsername}
                          </span>
                        )}
                        {timeAgo(alert.createdAt)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* ═══════════════════════════════════════════════════════
            SUBREDDITS TAB
            ═══════════════════════════════════════════════════════ */}
        <TabsContent value="subreddits" className="space-y-4 mt-0">
          {/* Subreddit summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="glass-card rounded-xl p-3 text-center shadow-[0_0_20px_rgba(124,58,237,0.1)]">
              <div className="text-xl font-black bg-gradient-to-r from-[#7C3AED] to-purple-400 bg-clip-text text-transparent">
                {filteredSubredditStats.length}
              </div>
              <div className="text-[10px] text-white/40 mt-0.5">Active Subreddits</div>
            </div>
            <div className="glass-card rounded-xl p-3 text-center">
              <div className="text-xl font-black text-emerald-400">
                {filteredSubredditStats.filter(s => s.removalRate === 0).length}
              </div>
              <div className="text-[10px] text-white/40 mt-0.5">Zero Removals</div>
            </div>
            <div className="glass-card rounded-xl p-3 text-center">
              <div className="text-xl font-black text-red-400">
                {filteredSubredditStats.filter(s => s.removalRate > 30).length}
              </div>
              <div className="text-[10px] text-white/40 mt-0.5">High Risk (30%+)</div>
            </div>
            <div className="glass-card rounded-xl p-3 text-center">
              <div className="text-xl font-black text-amber-400">
                {Math.max(...filteredSubredditStats.map(s => s.avgScore))}
              </div>
              <div className="text-[10px] text-white/40 mt-0.5">Best Avg Score</div>
            </div>
          </div>

          {/* Top subreddits by score */}
          <div className="glass-card rounded-xl p-4">
            <h3 className="text-sm font-medium text-white/70 mb-3 flex items-center gap-2">
              <Target className="w-4 h-4 text-emerald-400" />
              Top Performing Subreddits
            </h3>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={filteredSubredditStats.slice(0, 15)} margin={{ top: 5, right: 5, left: 5, bottom: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#8b85a0', fontSize: 9 }}
                    angle={-45}
                    textAnchor="end"
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis tick={{ fill: '#8b85a0', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <RechartsTooltip
                    contentStyle={{ background: '#0d0a1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 11, color: '#f0eef5' }}
                  />
                  <Bar dataKey="avgScore" fill="#7C3AED" radius={[3, 3, 0, 0]} name="Avg Score" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Subreddit Table */}
          <div className="glass-card rounded-xl overflow-hidden">
            <ScrollArea className="h-[500px]">
              <Table>
                <TableHeader>
                  <TableRow className="border-white/10 hover:bg-transparent">
                    <TableHead className="text-white/50 text-xs sticky top-0 bg-[#060411]/90 backdrop-blur-sm">Subreddit</TableHead>
                    <TableHead className="text-white/50 text-xs sticky top-0 bg-[#060411]/90 backdrop-blur-sm">Posts</TableHead>
                    <TableHead className="text-white/50 text-xs sticky top-0 bg-[#060411]/90 backdrop-blur-sm">Avg Score</TableHead>
                    <TableHead className="text-white/50 text-xs sticky top-0 bg-[#060411]/90 backdrop-blur-sm">Total Score</TableHead>
                    <TableHead className="text-white/50 text-xs sticky top-0 bg-[#060411]/90 backdrop-blur-sm hidden sm:table-cell">Removed</TableHead>
                    <TableHead className="text-white/50 text-xs sticky top-0 bg-[#060411]/90 backdrop-blur-sm hidden sm:table-cell">Rate</TableHead>
                    <TableHead className="text-white/50 text-xs sticky top-0 bg-[#060411]/90 backdrop-blur-sm hidden md:table-cell">RedGIFs</TableHead>
                    <TableHead className="text-white/50 text-xs sticky top-0 bg-[#060411]/90 backdrop-blur-sm hidden md:table-cell">Accounts</TableHead>
                    <TableHead className="text-white/50 text-xs sticky top-0 bg-[#060411]/90 backdrop-blur-sm">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSubredditStats.map(sub => {
                    const saturation = sub.posts > 6 ? 'High' : sub.posts > 3 ? 'Medium' : 'Low';
                    const satColor = saturation === 'High' ? 'text-red-400' : saturation === 'Medium' ? 'text-amber-400' : 'text-emerald-400';
                    return (
                      <TableRow key={sub.name} className="border-white/5 hover:bg-white/[0.03] transition-colors">
                        <TableCell className="text-sm font-medium">
                          <span className="flex items-center gap-1.5">
                            <Hash className="w-3 h-3 text-white/20" />
                            r/{sub.name}
                          </span>
                        </TableCell>
                        <TableCell className="text-sm">{sub.posts}</TableCell>
                        <TableCell className={`text-sm font-medium ${sub.avgScore > 100 ? 'text-emerald-400' : 'text-white/60'}`}>
                          {fmtNum(sub.avgScore)}
                        </TableCell>
                        <TableCell className="text-sm">{fmtNum(sub.totalScore)}</TableCell>
                        <TableCell className="text-sm text-red-400 hidden sm:table-cell">{sub.removed}</TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <span className={`text-xs font-medium ${
                            sub.removalRate > 30 ? 'text-red-400' : sub.removalRate > 15 ? 'text-amber-400' : 'text-emerald-400'
                          }`}>
                            {sub.removalRate}%
                          </span>
                        </TableCell>
                        <TableCell className="text-xs text-cyan-400 hidden md:table-cell">{sub.redgifs}</TableCell>
                        <TableCell className="text-xs text-white/40 hidden md:table-cell">{sub.accountCount}</TableCell>
                        <TableCell>
                          <Badge className={`text-[10px] border ${
                            saturation === 'High' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                            saturation === 'Medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                            'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          }`}>
                            {saturation}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </ScrollArea>
          </div>
        </TabsContent>

        {/* ═══════════════════════════════════════════════════════
            REDGIFS TAB
            ═══════════════════════════════════════════════════════ */}
        <TabsContent value="redgifs" className="space-y-4 mt-0">
          {/* Hero stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="glass-card rounded-xl p-5 text-center shadow-[0_0_25px_rgba(6,182,212,0.1)]">
              <div className="text-4xl font-black bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                {summary.totalRedgifs}
              </div>
              <div className="text-xs text-white/40 mt-1">Total Links</div>
            </div>
            <div className="glass-card rounded-xl p-5 text-center shadow-[0_0_25px_rgba(236,72,153,0.1)]">
              <div className="text-4xl font-black bg-gradient-to-r from-pink-400 to-rose-500 bg-clip-text text-transparent">
                {fmtNum(redgifsData.reduce((s, p) => s + p.score, 0))}
              </div>
              <div className="text-xs text-white/40 mt-1">Total Upvotes</div>
            </div>
            <div className="glass-card rounded-xl p-5 text-center">
              <div className="text-4xl font-black text-white">
                {redgifsData.length > 0 ? Math.round(redgifsData.reduce((s, p) => s + p.score, 0) / redgifsData.length) : 0}
              </div>
              <div className="text-xs text-white/40 mt-1">Avg Score</div>
            </div>
            <div className="glass-card rounded-xl p-5 text-center shadow-[0_0_25px_rgba(34,197,94,0.1)]">
              <div className="text-4xl font-black bg-gradient-to-r from-emerald-400 to-green-500 bg-clip-text text-transparent">
                {redgifsData.filter(p => !p.removed_by_category).length}
              </div>
              <div className="text-xs text-white/40 mt-1">Live Links</div>
            </div>
          </div>

          {/* Per-account RedGIFs breakdown */}
          <div className="glass-card rounded-xl p-4">
            <h3 className="text-sm font-medium text-white/70 mb-3 flex items-center gap-2">
              <Users className="w-4 h-4 text-cyan-400" />
              RedGIFs by Account
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {accountNames
                .filter(n => realData.accounts[n].redgifs_count > 0)
                .sort((a, b) => realData.accounts[b].redgifs_count - realData.accounts[a].redgifs_count)
                .map(name => {
                  const acc = realData.accounts[name];
                  const accRedgifs = allRealPosts.filter(p => p.accountUsername === name && p.url?.includes('redgifs.com'));
                  const avgScore = accRedgifs.length > 0 ? Math.round(accRedgifs.reduce((s, p) => s + p.score, 0) / accRedgifs.length) : 0;
                  return (
                    <div key={name} className="rounded-xl border border-white/5 bg-white/[0.02] p-3 hover:bg-white/[0.04] transition-colors">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold"
                          style={{ backgroundColor: (accountColors[name] ?? '#666') + '25', color: accountColors[name] ?? '#666' }}>
                          {name.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-medium truncate">u/{name}</div>
                          <div className="text-[10px] text-white/30">{acc.redgifs_count} links</div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-center">
                        <div>
                          <div className="text-sm font-bold text-cyan-400">{acc.redgifs_count}</div>
                          <div className="text-[9px] text-white/30">Links</div>
                        </div>
                        <div>
                          <div className="text-sm font-bold text-white">{avgScore}</div>
                          <div className="text-[9px] text-white/30">Avg Score</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Top performing content */}
          <div className="glass-card rounded-xl p-4">
            <h3 className="text-sm font-medium text-white/70 mb-3 flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-400" />
              Top Performing RedGIFs Content
            </h3>
            <div className="space-y-2">
              {redgifsData.slice(0, 20).map((p, i) => {
                const rc = removalColor(p.removed_by_category);
                return (
                  <div key={i} className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3 hover:bg-white/[0.04] transition-all group">
                    <div className="text-sm font-mono text-white/20 w-6 text-right">#{i + 1}</div>
                    <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-pink-500/20 to-cyan-500/20 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <Play className="h-4 w-4 text-white/60" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-white/80 truncate">{p.title}</div>
                      <div className="text-xs text-white/30">
                        <span className="inline-flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accountColors[p.accountUsername] }} />
                          u/{p.accountUsername}
                        </span>
                        {' · '}r/{p.subreddit} · {timeAgo(p.created_utc)}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold text-cyan-400">{fmtNum(p.score)} pts</div>
                      <div className="text-xs text-white/30">{p.num_comments} 💬 · {(p.upvote_ratio * 100).toFixed(0)}%</div>
                    </div>
                    {p.removed_by_category && (
                      <Badge className={`text-[9px] border shrink-0 ${rc.cls}`}>{rc.label}</Badge>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Upvote ratio analysis */}
          <div className="glass-card rounded-xl p-4">
            <h3 className="text-sm font-medium text-white/70 mb-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              Score Distribution (RedGIFs)
            </h3>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={(() => {
                    const buckets = [
                      { range: '0', min: 0, max: 1, count: 0 },
                      { range: '1-5', min: 1, max: 6, count: 0 },
                      { range: '6-20', min: 6, max: 21, count: 0 },
                      { range: '21-100', min: 21, max: 101, count: 0 },
                      { range: '100-500', min: 101, max: 501, count: 0 },
                      { range: '500+', min: 501, max: Infinity, count: 0 },
                    ];
                    for (const p of redgifsData) {
                      for (const b of buckets) {
                        if (p.score >= b.min && p.score < b.max) { b.count++; break; }
                      }
                    }
                    return buckets;
                  })()}
                  margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="range" tick={{ fill: '#8b85a0', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#8b85a0', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <RechartsTooltip
                    contentStyle={{ background: '#0d0a1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 11, color: '#f0eef5' }}
                  />
                  <Bar dataKey="count" fill="#06b6d4" radius={[3, 3, 0, 0]} name="Posts" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </TabsContent>

        {/* ═══════════════════════════════════════════════════════
            INSIGHTS TAB — Content Analysis + Posting Heatmap + Title Keywords
            ═══════════════════════════════════════════════════════ */}
        <TabsContent value="insights" className="space-y-6 mt-0">
          <div className="grid grid-cols-1 gap-6">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            <PostingHeatmap data={realData as any} />
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            <ContentTypeAnalysis data={realData as any} />
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            <TitleAnalysis data={realData as any} />
          </div>
        </TabsContent>

        {/* ═══════════════════════════════════════════════════════
            STRATEGY TAB — Recycling + Trending + Verification
            ═══════════════════════════════════════════════════════ */}
        <TabsContent value="strategy" className="space-y-6 mt-0">
          <div className="grid grid-cols-1 gap-6">
            <ContentRecycling />
            <TrendingSection />
            <VerificationTracker />
          </div>
        </TabsContent>
      </Tabs>

      {/* ── Settings Modal ── */}
      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="bg-[#0d0a1a] border-white/10 text-white max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-[#7C3AED]" />
              Settings
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-6 pt-2">
            {/* Notifications */}
            <div>
              <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                <Bell className="w-4 h-4 text-white/40" />
                Notifications
              </h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white/70">Email notifications</span>
                  <Switch checked={emailNotifs} onCheckedChange={setEmailNotifs} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white/70">Telegram alerts</span>
                  <Switch checked={telegramNotifs} onCheckedChange={setTelegramNotifs} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white/70">Discord webhook</span>
                  <Switch checked={discordNotifs} onCheckedChange={setDiscordNotifs} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white/70">Ban wave alerts</span>
                  <Switch checked={banWaveAlerts} onCheckedChange={setBanWaveAlerts} />
                </div>
              </div>
            </div>

            {/* Scanning */}
            <div>
              <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-white/40" />
                Scanning
              </h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white/70">Auto-scan enabled</span>
                  <Switch checked={autoScan} onCheckedChange={setAutoScan} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white/70">Scan interval</span>
                  <select
                    value={scanInterval}
                    onChange={e => setScanInterval(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-lg px-3 py-1 text-sm text-white"
                  >
                    <option value="5">5 min</option>
                    <option value="15">15 min</option>
                    <option value="30">30 min</option>
                    <option value="60">1 hour</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Data */}
            <div>
              <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                <Activity className="w-4 h-4 text-white/40" />
                Data
              </h4>
              <div className="glass-card rounded-lg p-3 text-xs text-white/40 space-y-1">
                <div className="flex justify-between">
                  <span>Last scan</span>
                  <span className="text-white/60">{new Date(realData.fetched_at * 1000).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Accounts tracked</span>
                  <span className="text-white/60">{accountNames.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total posts indexed</span>
                  <span className="text-white/60">{allRealPosts.length}</span>
                </div>
              </div>
            </div>

            {/* Subscription */}
            <div>
              <h4 className="text-sm font-medium mb-3">Subscription</h4>
              <div className="bg-white/5 border border-white/10 rounded-lg p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <Badge className="bg-[#7C3AED]/20 text-[#7C3AED] border-[#7C3AED]/30">Creator Plan</Badge>
                    <div className="text-xs text-white/40 mt-1">$49/month · Crypto</div>
                  </div>
                  <button className="text-xs text-[#FF4500] hover:underline">Manage</button>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-white/5">
                  <span className="text-sm text-white/70 flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5 text-[#7C3AED]" />
                    PRO Mode {isPro ? '(Active)' : '(Demo)'}
                  </span>
                  <Switch checked={isPro} onCheckedChange={setIsPro} />
                </div>
              </div>
            </div>

            {/* Danger Zone */}
            <div>
              <h4 className="text-sm font-medium mb-3 text-red-400">Danger Zone</h4>
              <div className="flex gap-2">
                <button className="text-xs text-red-400/70 hover:text-red-400 border border-red-500/20 rounded-lg px-3 py-1.5 hover:bg-red-500/5 transition-colors">
                  Delete Account
                </button>
                <button className="text-xs text-white/40 hover:text-white/60 border border-white/10 rounded-lg px-3 py-1.5 hover:bg-white/5 transition-colors">
                  Export Data
                </button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
