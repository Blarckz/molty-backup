'use client';

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  ShieldAlert,
  Eye,
  EyeOff,
  BarChart3,
  TrendingUp,
  Globe,
  HeartPulse,
  Clock,
  Trophy,
  Zap,
  Bell,
  ArrowRight,
  Check,
  X,
  Minus,
  Bitcoin,
  Search,
  ChevronRight,
  DollarSign,
  Activity,
  Link2,
  Fingerprint,
  Lock,
  AlertTriangle,
  Gauge,
  ChevronDown,
  Flame,
  Users,
  Target,
  Play,
  ExternalLink,
  Filter,
  Crown,
  Skull,
  TrendingDown,
  ArrowDown,
  Hash,
} from "lucide-react";
import Link from "next/link";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

/* ═══════════════════════════════════════════════════════════════════════
   RTS GAUGE COMPONENT — SVG circular score gauge
   ═══════════════════════════════════════════════════════════════════════ */
function RTSGauge({ score, size = 220, label = true }: { score: number; size?: number; label?: boolean }) {
  const strokeWidth = size * 0.065;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const normalizedScore = Math.min(Math.max(score, 0), 1000);
  const progress = normalizedScore / 1000;
  const dashOffset = circumference * (1 - progress * 0.75);

  return (
    <div className="relative flex flex-col items-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="drop-shadow-[0_0_40px_rgba(255,69,0,0.3)]">
        <defs>
          <linearGradient id={`rts-gradient-${size}`} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="40%" stopColor="#f59e0b" />
            <stop offset="70%" stopColor="#22c55e" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={strokeWidth} strokeDasharray={circumference} strokeDashoffset={circumference * 0.25} strokeLinecap="round" transform={`rotate(135 ${size / 2} ${size / 2})`} />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={`url(#rts-gradient-${size})`} strokeWidth={strokeWidth} strokeDasharray={circumference} strokeDashoffset={dashOffset} strokeLinecap="round" transform={`rotate(135 ${size / 2} ${size / 2})`} className="transition-all duration-1000 ease-out" />
        <text x={size / 2} y={size / 2 - size * 0.04} textAnchor="middle" className="fill-white font-extrabold" style={{ fontSize: `${size * 0.22}px` }}>{score}</text>
        <text x={size / 2} y={size / 2 + size * 0.12} textAnchor="middle" className="fill-white/40 font-medium" style={{ fontSize: `${size * 0.065}px` }}>RTS SCORE</text>
      </svg>
      {label && (
        <div className="mt-2 text-sm font-medium text-white/50">
          RedditPulse Tracking Score™
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   ANIMATED REMOVAL FEED — Live demo of posts being detected
   ═══════════════════════════════════════════════════════════════════════ */
function RemovalFeed() {
  const [visibleItems, setVisibleItems] = useState(0);

  const feedItems = [
    { user: "u/IsoldeVanta", sub: "r/RealGirls", time: "2m ago", type: "AutoMod", status: "REMOVED", upvotes: "847" },
    { user: "u/Purrfectcream", sub: "r/adorableporn", time: "5m ago", type: "Spam Filter", status: "REMOVED", upvotes: "1.2K" },
    { user: "u/stunning-meena", sub: "r/PetiteGoneWild", time: "8m ago", type: "Active", status: "LIVE", upvotes: "2.3K" },
    { user: "u/Norablinkx", sub: "r/gonewild", time: "12m ago", type: "Mod Action", status: "REMOVED", upvotes: "634" },
    { user: "u/stunning-meena", sub: "r/BustyPetite", time: "15m ago", type: "Active", status: "LIVE", upvotes: "11K" },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setVisibleItems((prev) => (prev < feedItems.length ? prev + 1 : prev));
    }, 800);
    return () => clearInterval(timer);
  }, [feedItems.length]);

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="glass-card rounded-2xl border border-white/10 overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/5 bg-white/[0.02] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs font-mono text-white/50">LIVE MONITORING — 7 ACCOUNTS</span>
          </div>
          <span className="text-xs font-mono text-white/30">redditpulse v2.1</span>
        </div>
        <div className="divide-y divide-white/5">
          {feedItems.slice(0, visibleItems).map((item, i) => (
            <div key={i} className={`flex items-center justify-between px-4 py-3 sm:px-6 transition-all duration-500 ${i === visibleItems - 1 ? 'animate-fade-in-up' : ''}`}>
              <div className="flex items-center gap-3 min-w-0">
                <div className={`h-2 w-2 rounded-full shrink-0 ${item.status === 'REMOVED' ? 'bg-red-500' : 'bg-emerald-500'}`} />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-white/80">{item.user}</span>
                    <span className="text-xs text-white/30">→</span>
                    <span className="text-xs text-[#FF4500]/70">{item.sub}</span>
                  </div>
                  <div className="text-xs text-white/30 mt-0.5">{item.upvotes} upvotes • {item.time}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 ml-2">
                {item.status === 'REMOVED' ? (
                  <>
                    <Badge className="bg-red-500/10 text-red-400 border-red-500/20 text-[10px]">{item.type}</Badge>
                    <EyeOff className="h-4 w-4 text-red-400" />
                  </>
                ) : (
                  <>
                    <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[10px]">LIVE</Badge>
                    <Eye className="h-4 w-4 text-emerald-400" />
                  </>
                )}
              </div>
            </div>
          ))}
          {visibleItems < feedItems.length && (
            <div className="px-6 py-3 text-center">
              <div className="flex items-center justify-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-white/20 animate-pulse" />
                <div className="h-1.5 w-1.5 rounded-full bg-white/20 animate-pulse" style={{ animationDelay: '0.2s' }} />
                <div className="h-1.5 w-1.5 rounded-full bg-white/20 animate-pulse" style={{ animationDelay: '0.4s' }} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   SPARKLINE COMPONENT — Mini chart for velocity section
   ═══════════════════════════════════════════════════════════════════════ */
function Sparkline({ data, color = "#FF4500", width = 200, height = 50 }: { data: number[]; color?: string; width?: number; height?: number }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / range) * (height * 0.8) - height * 0.1;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
      <defs>
        <linearGradient id={`spark-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,${height} ${points} ${width},${height}`} fill={`url(#spark-${color.replace('#', '')})`} />
      <polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   PRICING DATA
   ═══════════════════════════════════════════════════════════════════════ */
const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    desc: "Try it — no card, no commitment",
    features: [
      "1 account scan per day",
      "Subreddit explorer (limited)",
      "RTS Score preview",
      "Shadowban checker",
      "Community access",
    ],
    cta: "Start Free Scan",
    variant: "outline" as const,
    popular: false,
  },
  {
    name: "Creator",
    price: "$49",
    period: "/month",
    desc: "Full visibility for serious creators",
    features: [
      "Up to 5 tracked accounts",
      "Percentile rankings",
      "Velocity tracking",
      "RedGIFs view analytics",
      "Removal detection & alerts",
      "Ban wave alerts",
      "Revenue estimates",
      "Subreddit intelligence (25K+)",
      "Email & Discord alerts",
    ],
    cta: "Start Tracking",
    variant: "default" as const,
    popular: true,
  },
  {
    name: "Agency",
    price: "$99",
    period: "/month",
    desc: "For teams managing multiple creators",
    features: [
      "Up to 30 tracked accounts",
      "Everything in Creator",
      "Revenue attribution links",
      "Link attribution tracking",
      "API access",
      "Team member access",
      "Automated PDF reports",
      "Priority support",
    ],
    cta: "Get Started",
    variant: "outline" as const,
    popular: false,
  },
];

/* ═══════════════════════════════════════════════════════════════════════
   COMPARISON DATA
   ═══════════════════════════════════════════════════════════════════════ */
const comparisonRows: { feature: string; rp: boolean | string; sr: boolean | string; ra: boolean | string; pp: boolean | string }[] = [
  { feature: "RTS Score™", rp: true, sr: false, ra: false, pp: false },
  { feature: "Removal Detection + Classification", rp: true, sr: false, ra: false, pp: false },
  { feature: "Revenue Attribution", rp: true, sr: false, ra: false, pp: false },
  { feature: "RedGIFs View Tracking", rp: true, sr: false, ra: false, pp: false },
  { feature: "Subreddit Picker (25K+ subs)", rp: true, sr: false, ra: false, pp: false },
  { feature: "Percentile Rankings", rp: true, sr: false, ra: false, pp: false },
  { feature: "Ban Wave Detector", rp: true, sr: false, ra: false, pp: false },
  { feature: "Velocity Tracking", rp: true, sr: false, ra: false, pp: false },
  { feature: "Shadowban Detection", rp: true, sr: "partial", ra: true, pp: false },
  { feature: "Karma Tracking", rp: true, sr: true, ra: true, pp: true },
  { feature: "Post History", rp: true, sr: true, ra: true, pp: true },
  { feature: "Multi-Account Tracking", rp: true, sr: true, ra: true, pp: false },
  { feature: "Best Posting Times", rp: true, sr: true, ra: false, pp: true },
];

/* ═══════════════════════════════════════════════════════════════════════
   FAQ DATA
   ═══════════════════════════════════════════════════════════════════════ */
const faqs = [
  {
    q: "What is the RTS Score?",
    a: "The RedditPulse Tracking Score™ is a single number (0–1000) that represents your overall Reddit health. It factors in account age, karma velocity, removal rate, shadowban status, subreddit standing, and more. Think of it like a credit score for your Reddit presence.",
  },
  {
    q: "How does removal detection work?",
    a: "We continuously monitor every post across your tracked accounts. When Reddit silently removes a post — whether via spam filter, AutoMod, mod action, or shadowban — we detect it within minutes and classify the reason. Reddit never notifies you. We do.",
  },
  {
    q: "How does revenue attribution work?",
    a: "We generate unique tracking links for your OnlyFans bio. When someone clicks from a Reddit post to your OF, we attribute that subscriber and their spending back to the exact post that drove them. Post → Click → Subscribe → Revenue, fully mapped.",
  },
  {
    q: "How does RedGIFs view tracking work?",
    a: "We track the real view count and engagement for RedGIFs links posted to Reddit. Upvotes can be manipulated or suppressed — views can't. This gives you the true picture of how your content performs.",
  },
  {
    q: "How does the Ban Wave Detector work?",
    a: "We continuously monitor removal patterns across thousands of subreddits. When we detect a spike in removals — indicating a mod crackdown or admin wave — we alert you before it reaches your accounts.",
  },
  {
    q: "Do I need to give you my Reddit password?",
    a: "No. For basic scans, we only need your public username. For advanced tracking, we use Reddit's official OAuth — we never see or store your password.",
  },
  {
    q: "What payment methods do you accept?",
    a: "Cryptocurrency only — Bitcoin, Ethereum, USDT, and 100+ other coins via our payment processor. Maximum privacy for our users.",
  },
  {
    q: "Is this against Reddit's Terms of Service?",
    a: "RedditPulse uses Reddit's public API and publicly available data. We don't violate rate limits or access private information. Our tools help you understand your own account's performance.",
  },
  {
    q: "Can I track competitor accounts?",
    a: "Yes. Any public Reddit account can be scanned and tracked. Useful for competitive analysis and understanding what works in your niche.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes. No contracts, no commitments. Cancel anytime and keep access until the end of your billing period.",
  },
];

/* ─── Comparison cell renderer ──────────────────────────────────────── */
function CompCell({ value }: { value: boolean | string }) {
  if (value === true) return <Check className="mx-auto h-5 w-5 text-emerald-400" />;
  if (value === false) return <X className="mx-auto h-5 w-5 text-white/20" />;
  return <Minus className="mx-auto h-5 w-5 text-amber-400" />;
}

/* ═══════════════════════════════════════════════════════════════════════
   PAGE
   ═══════════════════════════════════════════════════════════════════════ */
export default function Home() {
  const [scanUsername, setScanUsername] = useState("");
  const [showMockResult, setShowMockResult] = useState(false);

  const handleScan = () => {
    if (scanUsername.trim()) setShowMockResult(true);
  };

  return (
    <div className="min-h-screen bg-[#060411]">
      <Navbar />

      {/* ═══════════════════════════════════════════════════════════════
          HERO — Lead with PAIN + PROOF
          ═══════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/4 top-1/4 h-[500px] w-[500px] rounded-full bg-red-500/10 blur-[120px]" />
          <div className="absolute right-1/4 bottom-1/4 h-[400px] w-[400px] rounded-full bg-[#7C3AED]/8 blur-[120px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl text-center">
            {/* Shock stat badge */}
            <Badge
              variant="secondary"
              className="mb-6 border border-red-500/30 bg-red-500/10 px-4 py-1.5 text-xs font-medium text-red-400 animate-fade-in-up"
            >
              <AlertTriangle className="mr-1.5 h-3 w-3" />
              Based on 334 real posts tracked across 7 accounts
            </Badge>

            {/* The killer stat headline */}
            <h1 className="mb-6 text-4xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl animate-fade-in-up">
              <span className="bg-gradient-to-r from-red-500 to-[#FF4500] bg-clip-text text-transparent">12.3%</span> of your posts are being{" "}
              <span className="relative">
                silently removed
                <span className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500/60 to-[#FF4500]/60 rounded-full" />
              </span>{" "}
              right now
            </h1>

            <p className="mx-auto mb-10 max-w-3xl text-lg leading-relaxed text-white/60 sm:text-xl animate-fade-in-up">
              We tracked <span className="text-white font-semibold">334 posts</span> across 7 creator accounts.{" "}
              <span className="text-red-400 font-semibold">41 were ghost-removed.</span>{" "}
              Zero notifications from Reddit. Your content is disappearing and you don&apos;t even know it.
            </p>

            {/* Live removal feed demo */}
            <div className="mb-10 animate-fade-in-up">
              <RemovalFeed />
            </div>

            {/* CTAs */}
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row animate-fade-in-up">
              <Button
                size="lg"
                className="h-13 bg-[#FF4500] px-8 text-base font-semibold text-white shadow-lg shadow-[#FF4500]/25 hover:bg-[#FF5722] hover:shadow-[#FF4500]/40 transition-all"
                asChild
              >
                <Link href="/scanner">
                  <Search className="mr-2 h-4 w-4" />
                  Scan Your Account Free
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-13 border-white/10 px-8 text-base text-white/70 hover:bg-white/5 hover:text-white"
                asChild
              >
                <Link href="/dashboard">
                  See What We Track
                  <ArrowDown className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          HOOK 1: RTS SCORE™
          ═══════════════════════════════════════════════════════════════ */}
      <section className="relative py-20 sm:py-28 overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-[#FF4500]/6 blur-[180px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left: Content */}
            <div>
              <Badge variant="secondary" className="mb-4 border border-[#FF4500]/20 bg-[#FF4500]/10 text-xs text-[#FF4500]">
                Hook #1 — No competitor has this
              </Badge>
              <h2 className="mb-4 text-3xl font-extrabold text-white sm:text-4xl lg:text-5xl">
                One number that tells you{" "}
                <span className="bg-gradient-to-r from-[#FF4500] to-[#7C3AED] bg-clip-text text-transparent">everything</span>
              </h2>
              <p className="mb-6 text-lg text-white/50 leading-relaxed">
                The <span className="text-white font-semibold">RTS Score™</span> is a proprietary 0–1000 composite score. 
                Like a credit score for your Reddit accounts. Account health, karma velocity, removal rate, 
                shadowban risk, subreddit standing — all in one glanceable number.
              </p>
              <div className="grid grid-cols-2 gap-3 mb-6">
                {[
                  { label: "Account Health", value: "Weight: 25%" },
                  { label: "Karma Velocity", value: "Weight: 20%" },
                  { label: "Removal Rate", value: "Weight: 20%" },
                  { label: "Subreddit Standing", value: "Weight: 15%" },
                  { label: "Shadowban Risk", value: "Weight: 10%" },
                  { label: "Content Diversity", value: "Weight: 10%" },
                ].map((f) => (
                  <div key={f.label} className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span className="text-white/60">{f.label}</span>
                  </div>
                ))}
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#FF4500]/20 bg-[#FF4500]/5 px-4 py-2 text-sm text-[#FF4500]">
                <Zap className="h-4 w-4" />
                Updated every 15 minutes across all tracked accounts
              </div>
            </div>

            {/* Right: Gauge visual */}
            <div className="flex justify-center">
              <div className="glass-card rounded-3xl border border-white/10 p-8 sm:p-10">
                <RTSGauge score={847} size={260} />
                <div className="mt-6 grid grid-cols-3 gap-3 text-center">
                  {[
                    { score: "847", label: "stunning-meena", trend: "↑ 12" },
                    { score: "623", label: "Norablinkx", trend: "↑ 34" },
                    { score: "412", label: "IsoldeVanta", trend: "↓ 89" },
                  ].map((a) => (
                    <div key={a.label} className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
                      <div className="text-lg font-bold text-white">{a.score}</div>
                      <div className="text-[10px] text-white/30 truncate">{a.label}</div>
                      <div className={`text-xs font-medium ${a.trend.startsWith('↑') ? 'text-emerald-400' : 'text-red-400'}`}>{a.trend}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          HOOK 2: REMOVAL DETECTION
          ═══════════════════════════════════════════════════════════════ */}
      <section className="relative py-20 sm:py-28 overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute right-0 top-1/4 h-[500px] w-[500px] rounded-full bg-red-500/6 blur-[150px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left: Mock removal dashboard */}
            <div className="order-2 lg:order-1">
              <div className="glass-card rounded-2xl border border-white/10 overflow-hidden">
                <div className="border-b border-white/5 bg-white/[0.02] px-5 py-4">
                  <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 text-red-400" />
                    Removal Classification — u/IsoldeVanta
                  </h4>
                </div>
                <div className="p-5 space-y-3">
                  {[
                    { reason: "Spam Filter", count: 8, pct: "47%", color: "bg-red-500", icon: "🚫" },
                    { reason: "AutoMod Rule", count: 4, pct: "24%", color: "bg-orange-500", icon: "🤖" },
                    { reason: "Mod Action", count: 3, pct: "18%", color: "bg-amber-500", icon: "🔨" },
                    { reason: "Shadowban", count: 2, pct: "12%", color: "bg-purple-500", icon: "👻" },
                  ].map((r) => (
                    <div key={r.reason} className="flex items-center gap-3">
                      <span className="text-lg">{r.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm text-white/70">{r.reason}</span>
                          <span className="text-sm font-bold text-white">{r.count} posts</span>
                        </div>
                        <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                          <div className={`h-full rounded-full ${r.color} transition-all duration-1000`} style={{ width: r.pct }} />
                        </div>
                      </div>
                    </div>
                  ))}
                  <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                    <span className="text-sm text-white/40">Total removed</span>
                    <span className="text-2xl font-extrabold text-red-400">17 / 47 posts</span>
                  </div>
                  <div className="text-center pt-2">
                    <span className="text-4xl font-black bg-gradient-to-r from-red-500 to-[#FF4500] bg-clip-text text-transparent">36.4%</span>
                    <span className="text-sm text-white/40 ml-2">removal rate</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Content */}
            <div className="order-1 lg:order-2">
              <Badge variant="secondary" className="mb-4 border border-red-500/20 bg-red-500/10 text-xs text-red-400">
                Hook #2 — No competitor has this
              </Badge>
              <h2 className="mb-4 text-3xl font-extrabold text-white sm:text-4xl lg:text-5xl">
                <span className="bg-gradient-to-r from-red-500 to-[#FF4500] bg-clip-text text-transparent">36.4%</span> of her posts were ghost-removed.{" "}
                <span className="text-white/50">She had no idea.</span>
              </h2>
              <p className="mb-6 text-lg text-white/50 leading-relaxed">
                IsoldeVanta was posting daily for months. She thought her content just wasn&apos;t performing. 
                The truth? <span className="text-red-400 font-semibold">Over a third of her posts were being silently removed</span> — 
                by spam filters, AutoMod rules, and mod actions. Reddit never sent a single notification.
              </p>
              <div className="space-y-3 mb-6">
                {[
                  "Detects removals within minutes, not days",
                  "Classifies WHY: spam filter, AutoMod, mod action, shadowban",
                  "Alerts via Discord, email, or webhook — instantly",
                  "Historical removal rate trends per account",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-emerald-400 mt-0.5 shrink-0" />
                    <span className="text-sm text-white/60">{item}</span>
                  </div>
                ))}
              </div>
              <p className="text-sm text-white/30 italic">
                &quot;I was wasting hours creating content that nobody ever saw. RedditPulse showed me 
                which subreddits were silently eating my posts.&quot;
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          HOOK 3: REVENUE ATTRIBUTION
          ═══════════════════════════════════════════════════════════════ */}
      <section className="relative py-20 sm:py-28 overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-0 top-1/3 h-[500px] w-[500px] rounded-full bg-emerald-500/5 blur-[150px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left: Content */}
            <div>
              <Badge variant="secondary" className="mb-4 border border-emerald-500/20 bg-emerald-500/10 text-xs text-emerald-400">
                Hook #3 — No competitor has this
              </Badge>
              <h2 className="mb-4 text-3xl font-extrabold text-white sm:text-4xl lg:text-5xl">
                Which Reddit post made you{" "}
                <span className="bg-gradient-to-r from-emerald-400 to-green-500 bg-clip-text text-transparent">$847 last Tuesday?</span>
              </h2>
              <p className="mb-6 text-lg text-white/50 leading-relaxed">
                You know Reddit drives OF subscribers. But <span className="text-white font-semibold">which posts?</span>{" "}
                Which subreddits? Revenue attribution connects the dots: 
                <span className="text-emerald-400 font-semibold"> Post → Click → Subscribe → Revenue.</span>{" "}
                Know exactly where your money comes from.
              </p>
              <div className="space-y-3 mb-6">
                {[
                  "Unique tracking links per Reddit post",
                  "See exactly which post drove each subscriber",
                  "Revenue per subreddit breakdown",
                  "ROI calculation for your posting time",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <DollarSign className="h-5 w-5 text-emerald-400 mt-0.5 shrink-0" />
                    <span className="text-sm text-white/60">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Funnel visualization */}
            <div className="flex justify-center">
              <div className="glass-card rounded-2xl border border-white/10 p-6 sm:p-8 w-full max-w-md">
                <h4 className="text-sm font-semibold text-white/50 mb-6 text-center">Revenue Funnel — Last 7 Days</h4>
                <div className="space-y-4">
                  {[
                    { stage: "Reddit Posts", value: "47 posts", width: "100%", color: "from-[#FF4500] to-orange-500", icon: "📝" },
                    { stage: "Link Clicks", value: "2,847 clicks", width: "75%", color: "from-amber-500 to-yellow-500", icon: "🔗" },
                    { stage: "OF Profile Views", value: "1,203 views", width: "50%", color: "from-cyan-500 to-blue-500", icon: "👀" },
                    { stage: "New Subscribers", value: "47 subs", width: "30%", color: "from-emerald-500 to-green-500", icon: "💰" },
                    { stage: "Revenue", value: "$2,847", width: "20%", color: "from-emerald-400 to-emerald-600", icon: "🤑" },
                  ].map((s, i) => (
                    <div key={s.stage}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs text-white/40 flex items-center gap-1.5">
                          <span>{s.icon}</span> {s.stage}
                        </span>
                        <span className="text-sm font-bold text-white">{s.value}</span>
                      </div>
                      <div className="mx-auto" style={{ width: s.width }}>
                        <div className={`h-8 rounded-lg bg-gradient-to-r ${s.color} flex items-center justify-center transition-all duration-700`}>
                          {i === 4 && <span className="text-sm font-bold text-white">💵</span>}
                        </div>
                      </div>
                      {i < 4 && (
                        <div className="flex justify-center my-1">
                          <ChevronDown className="h-4 w-4 text-white/20" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-6 pt-4 border-t border-white/5 text-center">
                  <div className="text-xs text-white/30">Average Revenue Per Post</div>
                  <div className="text-2xl font-extrabold text-emerald-400">$60.57</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          HOOK 4: REDGIFS VIEW ANALYTICS
          ═══════════════════════════════════════════════════════════════ */}
      <section className="relative py-20 sm:py-28 overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute right-1/4 top-1/2 h-[500px] w-[500px] rounded-full bg-cyan-500/5 blur-[150px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left: Mock analytics */}
            <div className="order-2 lg:order-1">
              <div className="glass-card rounded-2xl border border-white/10 overflow-hidden">
                <div className="border-b border-white/5 bg-white/[0.02] px-5 py-4">
                  <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                    <Eye className="h-4 w-4 text-cyan-400" />
                    RedGIFs Analytics — 273 links tracked
                  </h4>
                </div>
                <div className="p-5">
                  <div className="grid grid-cols-3 gap-3 mb-5">
                    <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3 text-center">
                      <div className="text-2xl font-extrabold text-cyan-400">4,734</div>
                      <div className="text-[10px] text-white/30">Total Views</div>
                    </div>
                    <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3 text-center">
                      <div className="text-2xl font-extrabold text-pink-400">892</div>
                      <div className="text-[10px] text-white/30">Total Likes</div>
                    </div>
                    <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3 text-center">
                      <div className="text-2xl font-extrabold text-white">18.8%</div>
                      <div className="text-[10px] text-white/30">Like Rate</div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="text-xs text-white/30 font-medium uppercase tracking-wider mb-2">Top Performing Content</div>
                    {[
                      { title: "shower_vid_03.mp4", views: "1,847", likes: "342", sub: "r/RealGirls", upvotes: "2.3K" },
                      { title: "bedroom_set.mp4", views: "1,203", likes: "234", sub: "r/gonewild", upvotes: "1.8K" },
                      { title: "morning_tease.mp4", views: "892", likes: "178", sub: "r/adorableporn", upvotes: "967" },
                      { title: "cosplay_clip.mp4", views: "792", likes: "138", sub: "r/PetiteGoneWild", upvotes: "634" },
                    ].map((g) => (
                      <div key={g.title} className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3">
                        <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-pink-500/20 to-cyan-500/20 flex items-center justify-center shrink-0">
                          <Play className="h-4 w-4 text-white/60" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-white/80 truncate">{g.title}</div>
                          <div className="text-xs text-white/30">{g.sub} • {g.upvotes} upvotes</div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-sm font-bold text-cyan-400">{g.views}</div>
                          <div className="text-xs text-white/30">{g.likes} ❤️</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Content */}
            <div className="order-1 lg:order-2">
              <Badge variant="secondary" className="mb-4 border border-cyan-500/20 bg-cyan-500/10 text-xs text-cyan-400">
                Hook #4 — No competitor has this
              </Badge>
              <h2 className="mb-4 text-3xl font-extrabold text-white sm:text-4xl lg:text-5xl">
                Your RedGIFs got{" "}
                <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">4,734 views</span>{" "}
                but you didn&apos;t know which posts drove them
              </h2>
              <p className="mb-6 text-lg text-white/50 leading-relaxed">
                Reddit upvotes can be suppressed. Algorithms can bury you. But <span className="text-white font-semibold">RedGIFs views don&apos;t lie.</span>{" "}
                We correlate every RedGIFs link back to the Reddit post that drove it. 
                See real engagement, not vanity metrics.
              </p>
              <div className="space-y-3 mb-6">
                {[
                  "Views, likes, and engagement per RedGIFs link",
                  "Correlated to Reddit post performance",
                  "View-to-upvote ratio reveals suppressed content",
                  "273 links tracked and counting",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <Eye className="h-5 w-5 text-cyan-400 mt-0.5 shrink-0" />
                    <span className="text-sm text-white/60">{item}</span>
                  </div>
                ))}
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/5 px-4 py-2 text-sm text-cyan-400">
                <Activity className="h-4 w-4" />
                Upvotes lie. Views don&apos;t. See the truth.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          HOOK 5: SUBREDDIT PICKER
          ═══════════════════════════════════════════════════════════════ */}
      <section className="relative py-20 sm:py-28 overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/4 top-1/2 h-[500px] w-[500px] rounded-full bg-[#7C3AED]/6 blur-[150px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left: Content */}
            <div>
              <Badge variant="secondary" className="mb-4 border border-purple-500/20 bg-purple-500/10 text-xs text-purple-400">
                Hook #5 — No competitor has this
              </Badge>
              <h2 className="mb-4 text-3xl font-extrabold text-white sm:text-4xl lg:text-5xl">
                <span className="bg-gradient-to-r from-[#7C3AED] to-purple-400 bg-clip-text text-transparent">25,000+</span> NSFW subreddits.{" "}
                Find YOUR perfect subs in seconds.
              </h2>
              <p className="mb-6 text-lg text-white/50 leading-relaxed">
                Stop guessing which subreddits to post in. Our subreddit picker has{" "}
                <span className="text-white font-semibold">20 content tag filters</span>,{" "}
                saturation scores, mod strictness ratings, removal rates, and optimal posting windows. 
                Find untapped subs before your competition does.
              </p>
              <div className="space-y-3">
                {[
                  "25,000+ NSFW subreddits indexed and scored",
                  "20 content tag filters (petite, curvy, cosplay, etc.)",
                  "Mod strictness & removal rate per subreddit",
                  "Best posting windows based on historical data",
                  "Saturation scoring — find unsaturated subs",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <Globe className="h-5 w-5 text-purple-400 mt-0.5 shrink-0" />
                    <span className="text-sm text-white/60">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Tag cloud + results preview */}
            <div>
              <div className="glass-card rounded-2xl border border-white/10 p-6 sm:p-8">
                {/* Tag cloud */}
                <div className="mb-6">
                  <div className="text-xs text-white/30 font-medium uppercase tracking-wider mb-3">Content Tags</div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { tag: "petite", active: true },
                      { tag: "curvy", active: false },
                      { tag: "redhead", active: true },
                      { tag: "cosplay", active: false },
                      { tag: "asian", active: false },
                      { tag: "tattoo", active: true },
                      { tag: "milf", active: false },
                      { tag: "amateur", active: true },
                      { tag: "lingerie", active: false },
                      { tag: "goth", active: false },
                      { tag: "fitness", active: false },
                      { tag: "blonde", active: false },
                      { tag: "latina", active: false },
                      { tag: "solo", active: true },
                    ].map((t) => (
                      <Badge
                        key={t.tag}
                        className={`cursor-pointer transition-all text-xs ${
                          t.active
                            ? "bg-[#7C3AED]/20 text-purple-300 border-purple-500/30 hover:bg-[#7C3AED]/30"
                            : "bg-white/[0.03] text-white/40 border-white/5 hover:bg-white/[0.06]"
                        }`}
                      >
                        {t.tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Results preview */}
                <div className="text-xs text-white/30 font-medium uppercase tracking-wider mb-3">
                  <span className="text-purple-400">142</span> subreddits match your filters
                </div>
                <div className="space-y-2">
                  {[
                    { name: "r/PetiteGoneWild", members: "1.8M", saturation: "Low", modStrict: "Medium", removal: "8%", color: "text-emerald-400" },
                    { name: "r/RealGirls", members: "3.2M", saturation: "Medium", modStrict: "High", removal: "22%", color: "text-amber-400" },
                    { name: "r/altgonewild", members: "890K", saturation: "Low", modStrict: "Low", removal: "5%", color: "text-emerald-400" },
                    { name: "r/tattooed_hotties", members: "234K", saturation: "Very Low", modStrict: "Low", removal: "3%", color: "text-emerald-400" },
                  ].map((s) => (
                    <div key={s.name} className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] p-3">
                      <div>
                        <div className="text-sm font-medium text-white/80">{s.name}</div>
                        <div className="text-xs text-white/30">{s.members} members</div>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <span className={s.color}>{s.saturation}</span>
                        <span className="text-white/30">|</span>
                        <span className="text-white/40">{s.removal} removal</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 text-center">
                  <span className="text-xs text-white/20">+ 138 more matching subreddits...</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          HOOK 6: PERCENTILE RANKINGS
          ═══════════════════════════════════════════════════════════════ */}
      <section className="relative py-20 sm:py-28 overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute right-0 top-1/3 h-[500px] w-[500px] rounded-full bg-amber-500/5 blur-[150px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left: Leaderboard */}
            <div className="order-2 lg:order-1">
              <div className="glass-card rounded-2xl border border-white/10 overflow-hidden">
                <div className="border-b border-white/5 bg-gradient-to-r from-amber-500/10 to-transparent px-5 py-4">
                  <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-amber-400" />
                    NSFW Creator Rankings — Top Percentile
                  </h4>
                </div>
                <div className="p-5">
                  {/* Your position highlight */}
                  <div className="mb-4 rounded-xl border-2 border-amber-500/30 bg-amber-500/5 p-4 text-center">
                    <div className="text-sm text-white/40 mb-1">Your Global Ranking</div>
                    <div className="text-4xl font-black bg-gradient-to-r from-amber-400 to-yellow-500 bg-clip-text text-transparent">Top 12%</div>
                    <div className="text-xs text-white/30 mt-1">of all NSFW creators on Reddit</div>
                  </div>

                  <div className="space-y-2">
                    {[
                      { rank: 1, name: "stunning-meena", karma: "11,048", pct: "Top 0.3%", highlight: false, badge: "👑" },
                      { rank: 2, name: "Creator_847x", karma: "8,234", pct: "Top 0.8%", highlight: false, badge: "🥈" },
                      { rank: 3, name: "RedditQueen_", karma: "6,102", pct: "Top 1.2%", highlight: false, badge: "🥉" },
                      { rank: 47, name: "You", karma: "2,847", pct: "Top 12%", highlight: true, badge: "⭐" },
                      { rank: 48, name: "Norablinkx", karma: "2,634", pct: "Top 13%", highlight: false, badge: "" },
                    ].map((r) => (
                      <div
                        key={r.rank}
                        className={`flex items-center gap-3 rounded-xl p-3 transition-all ${
                          r.highlight
                            ? "border-2 border-[#FF4500]/30 bg-[#FF4500]/5"
                            : "border border-white/5 bg-white/[0.02]"
                        }`}
                      >
                        <span className="text-sm font-mono text-white/30 w-8">#{r.rank}</span>
                        <span className="text-sm">{r.badge}</span>
                        <div className="flex-1">
                          <span className={`text-sm font-medium ${r.highlight ? 'text-[#FF4500]' : 'text-white/70'}`}>{r.name}</span>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold text-white">{r.karma}</div>
                          <div className="text-[10px] text-amber-400">{r.pct}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Content */}
            <div className="order-1 lg:order-2">
              <Badge variant="secondary" className="mb-4 border border-amber-500/20 bg-amber-500/10 text-xs text-amber-400">
                Hook #6 — No competitor has this
              </Badge>
              <h2 className="mb-4 text-3xl font-extrabold text-white sm:text-4xl lg:text-5xl">
                You&apos;re in the{" "}
                <span className="bg-gradient-to-r from-amber-400 to-yellow-500 bg-clip-text text-transparent">top 12%</span>{" "}
                of NSFW creators. Here&apos;s your competition.
              </h2>
              <p className="mb-6 text-lg text-white/50 leading-relaxed">
                Stop wondering how you compare. We rank every tracked creator across karma, engagement, 
                posting frequency, and removal rate. See exactly who&apos;s above you, 
                who&apos;s below you, and <span className="text-white font-semibold">what they&apos;re doing differently.</span>
              </p>
              <div className="space-y-3 mb-6">
                {[
                  "Global percentile ranking across all NSFW creators",
                  "Per-subreddit rankings (top 1% in r/gonewild?)",
                  "Competitive analysis: see what top creators post",
                  "Track your ranking improvement over time",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <Trophy className="h-5 w-5 text-amber-400 mt-0.5 shrink-0" />
                    <span className="text-sm text-white/60">{item}</span>
                  </div>
                ))}
              </div>
              <div className="glass-card rounded-xl p-4 inline-flex items-center gap-4">
                <div className="text-center">
                  <div className="text-lg font-bold text-white">530</div>
                  <div className="text-[10px] text-white/30">avg upvotes/post</div>
                </div>
                <div className="h-8 w-px bg-white/10" />
                <div className="text-center">
                  <div className="text-lg font-bold text-emerald-400">11,048</div>
                  <div className="text-[10px] text-white/30">best post ever</div>
                </div>
                <div className="h-8 w-px bg-white/10" />
                <div className="text-center">
                  <div className="text-lg font-bold text-amber-400">33</div>
                  <div className="text-[10px] text-white/30">subreddits active</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          HOOK 7: BAN WAVE DETECTOR
          ═══════════════════════════════════════════════════════════════ */}
      <section className="relative py-20 sm:py-28 overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-0 bottom-0 h-[500px] w-[500px] rounded-full bg-red-500/5 blur-[150px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left: Content */}
            <div>
              <Badge variant="secondary" className="mb-4 border border-red-500/20 bg-red-500/10 text-xs text-red-400">
                Hook #7 — No competitor has this
              </Badge>
              <h2 className="mb-4 text-3xl font-extrabold text-white sm:text-4xl lg:text-5xl">
                3 of your accounts got restricted{" "}
                <span className="bg-gradient-to-r from-red-500 to-rose-500 bg-clip-text text-transparent">on the same day.</span>{" "}
                <span className="text-white/40">That&apos;s not coincidence.</span>
              </h2>
              <p className="mb-6 text-lg text-white/50 leading-relaxed">
                When Reddit admins or mods crack down, it happens in waves. Multiple accounts get hit simultaneously. 
                Our <span className="text-white font-semibold">Ban Wave Detector</span> monitors removal patterns across 
                thousands of subreddits. When we detect a spike, you get alerted{" "}
                <span className="text-red-400 font-semibold">before the wave reaches your accounts.</span>
              </p>
              <div className="space-y-3">
                {[
                  "Cross-account restriction pattern detection",
                  "Subreddit-wide ban wave monitoring",
                  "Early warning alerts — pause posting, protect accounts",
                  "Historical ban wave timeline and recovery tracking",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 text-red-400 mt-0.5 shrink-0" />
                    <span className="text-sm text-white/60">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Timeline visualization */}
            <div>
              <div className="glass-card rounded-2xl border border-white/10 p-6 sm:p-8">
                <div className="flex items-center justify-between mb-6">
                  <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-400" />
                    Ban Wave Timeline
                  </h4>
                  <Badge className="bg-red-500/10 text-red-400 border-red-500/20 text-[10px] animate-pulse">
                    ⚠ WAVE DETECTED
                  </Badge>
                </div>

                <div className="relative">
                  {/* Timeline line */}
                  <div className="absolute left-4 top-0 bottom-0 w-px bg-gradient-to-b from-emerald-500/50 via-red-500/50 to-red-500/50" />

                  <div className="space-y-5">
                    {[
                      { time: "Mon 9:00", event: "Normal activity", accounts: "All 7 accounts posting normally", type: "ok" },
                      { time: "Tue 14:30", event: "Spike detected", accounts: "r/gonewild removal rate jumps 340%", type: "warn" },
                      { time: "Tue 15:12", event: "Account #1 hit", accounts: "u/IsoldeVanta — 4 posts removed in 20 min", type: "bad" },
                      { time: "Tue 15:34", event: "Account #2 hit", accounts: "u/Purrfectcream — shadowban detected", type: "bad" },
                      { time: "Tue 15:51", event: "Account #3 hit", accounts: "u/Norablinkx — temp restricted", type: "bad" },
                      { time: "Wed 08:00", event: "Wave subsiding", accounts: "Removal rates returning to normal", type: "recovering" },
                    ].map((e) => (
                      <div key={e.time} className="flex items-start gap-4 pl-2">
                        <div className={`relative z-10 mt-1 h-3 w-3 rounded-full shrink-0 ring-4 ring-[#060411] ${
                          e.type === 'ok' ? 'bg-emerald-500' :
                          e.type === 'warn' ? 'bg-amber-500 animate-pulse' :
                          e.type === 'bad' ? 'bg-red-500' :
                          'bg-yellow-500'
                        }`} />
                        <div>
                          <div className="text-xs text-white/30 font-mono">{e.time}</div>
                          <div className={`text-sm font-medium ${
                            e.type === 'bad' ? 'text-red-400' :
                            e.type === 'warn' ? 'text-amber-400' :
                            e.type === 'recovering' ? 'text-yellow-400' :
                            'text-white/70'
                          }`}>{e.event}</div>
                          <div className="text-xs text-white/40">{e.accounts}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          HOOK 8: VELOCITY TRACKING
          ═══════════════════════════════════════════════════════════════ */}
      <section className="relative py-20 sm:py-28 overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute right-1/4 bottom-1/4 h-[500px] w-[500px] rounded-full bg-violet-500/5 blur-[150px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left: Sparkline charts */}
            <div className="order-2 lg:order-1">
              <div className="glass-card rounded-2xl border border-white/10 p-6 sm:p-8">
                <div className="flex items-center justify-between mb-6">
                  <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-violet-400" />
                    Velocity Dashboard
                  </h4>
                  <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[10px]">
                    ↑ 340% this week
                  </Badge>
                </div>

                <div className="space-y-5">
                  {[
                    { label: "Karma Growth", value: "+4,847", change: "+340%", data: [10, 12, 15, 14, 22, 35, 48, 52, 58, 72, 85, 120], color: "#7C3AED" },
                    { label: "Avg Upvotes/Post", value: "847", change: "+127%", data: [200, 180, 250, 300, 280, 400, 520, 650, 780, 847, 900, 847], color: "#FF4500" },
                    { label: "Follower Growth", value: "+234", change: "+89%", data: [5, 8, 10, 12, 15, 18, 22, 28, 35, 42, 50, 58], color: "#22c55e" },
                  ].map((metric) => (
                    <div key={metric.label} className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <div className="text-xs text-white/40">{metric.label}</div>
                          <div className="text-xl font-bold text-white">{metric.value}</div>
                        </div>
                        <span className="text-sm font-semibold text-emerald-400">{metric.change}</span>
                      </div>
                      <Sparkline data={metric.data} color={metric.color} width={300} height={40} />
                    </div>
                  ))}
                </div>

                <div className="mt-5 pt-4 border-t border-white/5 grid grid-cols-3 gap-3 text-center">
                  <div>
                    <div className="text-lg font-bold text-violet-400">12h</div>
                    <div className="text-[10px] text-white/30">avg time to peak</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-[#FF4500]">3.2x</div>
                    <div className="text-[10px] text-white/30">momentum multiplier</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-emerald-400">847%</div>
                    <div className="text-[10px] text-white/30">best post velocity</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Content */}
            <div className="order-1 lg:order-2">
              <Badge variant="secondary" className="mb-4 border border-violet-500/20 bg-violet-500/10 text-xs text-violet-400">
                Hook #8 — No competitor has this
              </Badge>
              <h2 className="mb-4 text-3xl font-extrabold text-white sm:text-4xl lg:text-5xl">
                Your karma grew{" "}
                <span className="bg-gradient-to-r from-violet-400 to-purple-500 bg-clip-text text-transparent">340% this week.</span>{" "}
                Here&apos;s which posts drove it.
              </h2>
              <p className="mb-6 text-lg text-white/50 leading-relaxed">
                Raw karma numbers are meaningless without velocity. A post that hits 1,000 in 2 hours is 
                performing 10x better than one that takes 2 days. Our velocity tracking shows you{" "}
                <span className="text-white font-semibold">momentum, acceleration, and time-to-peak</span> for every post.
              </p>
              <div className="space-y-3 mb-6">
                {[
                  "Real-time karma velocity per post (upvotes/hour)",
                  "Time-to-peak analysis — see when posts plateau",
                  "Account-level momentum indicators",
                  "Week-over-week growth trends",
                  "Identify viral potential early — act before the window closes",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <TrendingUp className="h-5 w-5 text-violet-400 mt-0.5 shrink-0" />
                    <span className="text-sm text-white/60">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          SCAN ANY ACCOUNT (Interactive Demo)
          ═══════════════════════════════════════════════════════════════ */}
      <section className="relative py-20 sm:py-28">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-0 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-[#FF4500]/6 blur-[150px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="secondary" className="mb-4 border border-[#FF4500]/20 bg-[#FF4500]/10 text-xs text-[#FF4500]">
              Try It Now — Free
            </Badge>
            <h2 className="mb-4 text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
              Scan any account. <span className="bg-gradient-to-r from-[#FF4500] to-[#7C3AED] bg-clip-text text-transparent">See what Reddit hides.</span>
            </h2>
            <p className="mb-10 text-lg text-white/50">
              Enter any Reddit username. No signup. No credit card. Instant results.
            </p>

            <div className="mx-auto mb-12 flex max-w-lg flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 text-sm">u/</span>
                <Input
                  value={scanUsername}
                  onChange={(e) => setScanUsername(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleScan(); }}
                  placeholder="Enter Reddit username"
                  className="h-12 border-white/10 bg-white/[0.03] pl-10 text-white placeholder:text-white/30 focus:border-[#FF4500]/50 focus:ring-[#FF4500]/20"
                />
              </div>
              <Button
                onClick={handleScan}
                className="h-12 bg-[#FF4500] px-8 font-semibold text-white hover:bg-[#FF5722] shadow-lg shadow-[#FF4500]/25"
              >
                <Search className="mr-2 h-4 w-4" />
                Scan Free
              </Button>
            </div>

            {showMockResult && (
              <div className="mx-auto max-w-3xl animate-fade-in-up">
                <div className="glass-card rounded-3xl border border-white/10 p-8 sm:p-10">
                  <div className="mb-8 flex justify-center">
                    <RTSGauge score={731} size={180} />
                  </div>
                  <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                      { value: "Top 4.7%", label: "poster ranking", color: "text-amber-400" },
                      { value: "8.2%", label: "removal rate", color: "text-red-400" },
                      { value: "73/100", label: "health", color: "text-cyan-400" },
                      { value: "42K", label: "RedGIFs views", color: "text-pink-400" },
                    ].map((s) => (
                      <div key={s.label} className="rounded-xl border border-white/5 bg-white/[0.02] p-3 text-center">
                        <div className={`text-xl font-extrabold ${s.color}`}>{s.value}</div>
                        <div className="text-xs text-white/35">{s.label}</div>
                      </div>
                    ))}
                  </div>

                  <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {["Removal History", "Revenue Attribution", "Ban Wave Risk"].map((title) => (
                      <div key={title} className="relative rounded-xl border border-white/5 bg-white/[0.02] p-5 overflow-hidden">
                        <div className="absolute inset-0 flex items-center justify-center bg-[#060411]/70 backdrop-blur-sm z-10">
                          <div className="flex flex-col items-center gap-1">
                            <Lock className="h-5 w-5 text-white/40" />
                            <span className="text-xs text-white/40">Pro</span>
                          </div>
                        </div>
                        <div className="h-16">
                          <div className="h-2 w-3/4 rounded bg-white/10 mb-2" />
                          <div className="h-2 w-1/2 rounded bg-white/5 mb-2" />
                          <div className="h-2 w-2/3 rounded bg-white/5" />
                        </div>
                        <div className="mt-2 text-xs font-medium text-white/50">{title}</div>
                      </div>
                    ))}
                  </div>

                  <Button className="w-full bg-[#FF4500] font-semibold text-white hover:bg-[#FF5722] shadow-lg shadow-[#FF4500]/20" asChild>
                    <Link href="/pricing">
                      Unlock Full Analytics
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            )}

            {!showMockResult && (
              <div className="mx-auto max-w-md text-center">
                <p className="text-sm text-white/30">
                  Try it: <button onClick={() => { setScanUsername("example_creator"); setShowMockResult(true); }} className="text-[#FF4500]/70 hover:text-[#FF4500] underline underline-offset-2 transition-colors">u/example_creator</button>
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          PRICING
          ═══════════════════════════════════════════════════════════════ */}
      <section id="pricing" className="relative py-20 sm:py-28">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute right-1/4 top-0 h-[500px] w-[500px] rounded-full bg-[#FF4500]/5 blur-[150px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <Badge variant="secondary" className="mb-4 border border-[#FF4500]/20 bg-[#FF4500]/10 text-xs text-[#FF4500]">
              Pricing
            </Badge>
            <h2 className="mb-4 text-3xl font-bold text-white sm:text-4xl">
              Stop losing money to invisible problems
            </h2>
            <p className="text-lg text-white/50">
              One removed post can cost you hundreds in lost subscribers. RedditPulse pays for itself with a single save.
            </p>
          </div>

          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`relative flex flex-col rounded-2xl p-8 transition-all duration-300 ${
                  plan.popular
                    ? "border-2 border-[#FF4500]/30 bg-gradient-to-b from-[#FF4500]/5 to-transparent glow-orange"
                    : "glass-card"
                }`}
              >
                {plan.popular && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#FF4500] text-xs font-semibold text-white">
                    Most Popular
                  </Badge>
                )}
                <div className="mb-6">
                  <h3 className="mb-1 text-lg font-semibold text-white">{plan.name}</h3>
                  <p className="text-sm text-white/40">{plan.desc}</p>
                </div>
                <div className="mb-6">
                  <span className="text-4xl font-extrabold text-white">{plan.price}</span>
                  <span className="text-sm text-white/40">{plan.period}</span>
                </div>
                <ul className="mb-8 flex flex-1 flex-col gap-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-white/60">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button
                  variant={plan.variant}
                  className={`w-full ${
                    plan.popular
                      ? "bg-[#FF4500] font-semibold text-white hover:bg-[#FF5722]"
                      : "border-white/10 text-white/70 hover:bg-white/5 hover:text-white"
                  }`}
                  asChild
                >
                  <Link href="/pricing">
                    {plan.cta}
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            ))}
          </div>

          <div className="mx-auto mt-10 flex max-w-md items-center justify-center gap-2 rounded-full border border-white/5 bg-white/[0.02] px-5 py-2.5">
            <Bitcoin className="h-4 w-4 text-amber-400" />
            <span className="text-sm text-white/50">
              Crypto payments only — BTC, ETH, USDT accepted
            </span>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          COMPETITOR COMPARISON
          ═══════════════════════════════════════════════════════════════ */}
      <section id="comparison" className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <Badge variant="secondary" className="mb-4 border border-purple-500/20 bg-purple-500/10 text-xs text-purple-300">
              Comparison
            </Badge>
            <h2 className="mb-4 text-3xl font-bold text-white sm:text-4xl">
              8 features. <span className="bg-gradient-to-r from-[#FF4500] to-[#7C3AED] bg-clip-text text-transparent">Zero competitors.</span>
            </h2>
            <p className="text-lg text-white/50">
              We built what nobody else thought to build. Here&apos;s the proof.
            </p>
          </div>

          <div className="mx-auto max-w-5xl overflow-hidden rounded-2xl border border-white/5">
            <div className="hidden sm:block">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/5 bg-white/[0.02]">
                    <th className="px-6 py-4 text-left font-medium text-white/50">Feature</th>
                    <th className="px-4 py-4 text-center font-semibold text-[#FF4500]">RedditPulse</th>
                    <th className="px-4 py-4 text-center font-medium text-white/40">Social Rise</th>
                    <th className="px-4 py-4 text-center font-medium text-white/40">Redaccs</th>
                    <th className="px-4 py-4 text-center font-medium text-white/40">Postpone</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonRows.map((row, i) => (
                    <tr key={row.feature} className={`${i % 2 === 0 ? "bg-transparent" : "bg-white/[0.01]"} ${i < 8 ? "font-medium" : ""}`}>
                      <td className={`px-6 py-3.5 ${i < 8 ? "text-white/80" : "text-white/50"}`}>
                        {i < 8 && <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#FF4500]" />}
                        {row.feature}
                      </td>
                      <td className="px-4 py-3.5 text-center"><CompCell value={row.rp} /></td>
                      <td className="px-4 py-3.5 text-center"><CompCell value={row.sr} /></td>
                      <td className="px-4 py-3.5 text-center"><CompCell value={row.ra} /></td>
                      <td className="px-4 py-3.5 text-center"><CompCell value={row.pp} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="block sm:hidden">
              <div className="border-b border-white/5 bg-white/[0.02] px-4 py-3">
                <div className="grid grid-cols-5 text-xs font-medium">
                  <div className="col-span-2 text-white/50">Feature</div>
                  <div className="text-center text-[#FF4500]">RP</div>
                  <div className="text-center text-white/40">SR</div>
                  <div className="text-center text-white/40">RA</div>
                </div>
              </div>
              {comparisonRows.map((row, i) => (
                <div key={row.feature} className={`grid grid-cols-5 items-center border-b border-white/5 px-4 py-3 ${i % 2 === 0 ? "" : "bg-white/[0.01]"}`}>
                  <div className="col-span-2 text-xs text-white/70">
                    {i < 8 && <span className="mr-1 inline-block h-1 w-1 rounded-full bg-[#FF4500]" />}
                    {row.feature}
                  </div>
                  <div className="text-center"><CompCell value={row.rp} /></div>
                  <div className="text-center"><CompCell value={row.sr} /></div>
                  <div className="text-center"><CompCell value={row.ra} /></div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 text-center">
            <p className="text-sm text-white/30">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#FF4500] mr-1.5 align-middle" />
              = RedditPulse exclusive feature
            </p>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          FAQ
          ═══════════════════════════════════════════════════════════════ */}
      <section className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <Badge variant="secondary" className="mb-4 border border-white/10 bg-white/5 text-xs text-white/60">
              FAQ
            </Badge>
            <h2 className="mb-4 text-3xl font-bold text-white sm:text-4xl">
              Frequently asked questions
            </h2>
          </div>

          <div className="mx-auto max-w-3xl">
            <Accordion type="single" collapsible className="space-y-3">
              {faqs.map((faq, i) => (
                <AccordionItem key={i} value={`faq-${i}`} className="glass-card rounded-xl border-none px-6">
                  <AccordionTrigger className="py-5 text-left text-base font-medium text-white hover:no-underline hover:text-white/80">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="pb-5 text-sm leading-relaxed text-white/50">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          FINAL CTA
          ═══════════════════════════════════════════════════════════════ */}
      <section className="relative py-20 sm:py-28">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FF4500]/8 blur-[150px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl rounded-3xl border border-white/5 bg-gradient-to-b from-white/[0.03] to-transparent p-12 text-center sm:p-16">
            <div className="mb-6 text-5xl sm:text-6xl font-black bg-gradient-to-r from-red-500 to-[#FF4500] bg-clip-text text-transparent">
              12.3%
            </div>
            <h2 className="mb-4 text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
              That&apos;s how much of your content{" "}
              <span className="bg-gradient-to-r from-[#FF4500] to-[#7C3AED] bg-clip-text text-transparent">Reddit is hiding from you.</span>
            </h2>
            <p className="mx-auto mb-8 max-w-lg text-lg text-white/50">
              Every silently removed post is lost subscribers, lost revenue, lost time. 
              Stop posting blind. Start tracking what actually matters.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button
                size="lg"
                className="h-13 bg-[#FF4500] px-10 text-base font-semibold text-white shadow-lg shadow-[#FF4500]/25 hover:bg-[#FF5722] hover:shadow-[#FF4500]/40 transition-all"
                asChild
              >
                <Link href="/scanner">
                  <Search className="mr-2 h-4 w-4" />
                  Scan Your Account Free
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-13 border-white/10 px-8 text-base text-white/70 hover:bg-white/5 hover:text-white"
                asChild
              >
                <Link href="/pricing">
                  See Pricing
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
            <p className="mt-6 text-sm text-white/30">
              No credit card required. Scan any public Reddit account instantly.
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
