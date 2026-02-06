'use client';

import { useState } from "react";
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
} from "lucide-react";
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
  const dashOffset = circumference * (1 - progress * 0.75); // 270° arc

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
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={circumference * 0.25}
          strokeLinecap="round"
          transform={`rotate(135 ${size / 2} ${size / 2})`}
        />
        {/* Colored arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#rts-gradient-${size})`}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          transform={`rotate(135 ${size / 2} ${size / 2})`}
          className="transition-all duration-1000 ease-out"
        />
        {/* Score text */}
        <text
          x={size / 2}
          y={size / 2 - size * 0.04}
          textAnchor="middle"
          className="fill-white font-extrabold"
          style={{ fontSize: `${size * 0.22}px` }}
        >
          {score}
        </text>
        <text
          x={size / 2}
          y={size / 2 + size * 0.12}
          textAnchor="middle"
          className="fill-white/40 font-medium"
          style={{ fontSize: `${size * 0.065}px` }}
        >
          RTS SCORE
        </text>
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
   FEATURE CARDS DATA
   ═══════════════════════════════════════════════════════════════════════ */
const differentiators = [
  {
    icon: Trophy,
    title: "Percentile Rankings",
    desc: "Know exactly where you stand. Top 1.2% in r/gonewild? Top 17% poster all-time? We rank every post and every account.",
    accent: "from-amber-500 to-yellow-500",
    mockStat: "Top 1.2%",
    mockLabel: "r/gonewild ranking",
  },
  {
    icon: DollarSign,
    title: "Revenue & Subscriber Estimates",
    desc: "See estimated monthly revenue from Reddit traffic. Based on aggregate data from thousands of creators.",
    accent: "from-emerald-500 to-green-500",
    mockStat: "$2,400/mo",
    mockLabel: "estimated revenue",
  },
  {
    icon: Gauge,
    title: "RTS Score™",
    desc: "Your Reddit health in one number. Like a credit score for your Reddit presence. Track it over time.",
    accent: "from-[#FF4500] to-orange-400",
    mockStat: "847",
    mockLabel: "tracking score",
  },
  {
    icon: Eye,
    title: "RedGIFs View Tracking",
    desc: "Upvotes lie. Views don't. See your REAL content performance with RedGIFs integration. Nobody else does this.",
    accent: "from-cyan-500 to-blue-500",
    mockStat: "142K",
    mockLabel: "real views tracked",
  },
  {
    icon: TrendingUp,
    title: "Velocity Tracking",
    desc: "Watch your posts accelerate in real-time. Karma curve, time-to-peak, momentum indicators.",
    accent: "from-violet-500 to-purple-500",
    mockStat: "↑ 847%",
    mockLabel: "velocity boost",
  },
  {
    icon: AlertTriangle,
    title: "Ban Wave Detector",
    desc: "Get alerts BEFORE the wave hits your accounts. We monitor removal patterns across subreddits.",
    accent: "from-red-500 to-rose-500",
    mockStat: "⚠ ACTIVE",
    mockLabel: "ban wave detected",
  },
  {
    icon: Globe,
    title: "Subreddit Intelligence",
    desc: "Saturation scores. Mod sleep schedules. Ban rates. Posting windows. Know every subreddit like a local.",
    accent: "from-blue-500 to-indigo-500",
    mockStat: "5,200+",
    mockLabel: "subreddits mapped",
  },
  {
    icon: Link2,
    title: "Link Attribution",
    desc: "Connect Reddit posts → tracking links → OnlyFans subscribers. Know exactly which content drives revenue.",
    accent: "from-pink-500 to-rose-500",
    mockStat: "→ 47 subs",
    mockLabel: "attributed this week",
  },
  {
    icon: Fingerprint,
    title: "Content Theft Detection",
    desc: "Fingerprint your content. Get alerted when someone reposts your images or videos.",
    accent: "from-teal-500 to-cyan-500",
    mockStat: "3 found",
    mockLabel: "stolen reposts",
  },
  {
    icon: EyeOff,
    title: "Removal Detection",
    desc: "30% of NSFW posts get silently removed. Reddit won't tell you. We will. Instant alerts with reason.",
    accent: "from-orange-500 to-[#FF4500]",
    mockStat: "12 posts",
    mockLabel: "removed silently",
  },
];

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
      "Subreddit intelligence (5K+)",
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
      "Content fingerprinting",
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
   COMPARISON DATA — Unique features FIRST
   ═══════════════════════════════════════════════════════════════════════ */
const comparisonRows: { feature: string; rp: boolean | string; sr: boolean | string; ra: boolean | string; pp: boolean | string }[] = [
  // OUR UNIQUE FEATURES AT TOP
  { feature: "Percentile Rankings", rp: true, sr: false, ra: false, pp: false },
  { feature: "RTS Score™", rp: true, sr: false, ra: false, pp: false },
  { feature: "RedGIFs View Tracking", rp: true, sr: false, ra: false, pp: false },
  { feature: "Velocity Tracking", rp: true, sr: false, ra: false, pp: false },
  { feature: "Ban Wave Detector", rp: true, sr: false, ra: false, pp: false },
  { feature: "Revenue Estimates", rp: true, sr: false, ra: false, pp: false },
  { feature: "Content Theft Detection", rp: true, sr: false, ra: false, pp: false },
  { feature: "Link Attribution", rp: true, sr: false, ra: false, pp: false },
  { feature: "Removal Classification", rp: true, sr: false, ra: false, pp: false },
  { feature: "Subreddit Intelligence (5K+)", rp: true, sr: false, ra: "partial", pp: false },
  // GENERIC FEATURES AT BOTTOM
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
    q: "How do percentile rankings work?",
    a: "We compare your account and post performance against our database of analyzed creators. You'll see exactly where you rank — top 1%, top 5%, etc. — across metrics like karma, engagement, and posting frequency within specific subreddits.",
  },
  {
    q: "How does RedGIFs view tracking work?",
    a: "We track the real view count and engagement for RedGIFs links posted to Reddit. Upvotes can be manipulated or suppressed — views can't. This gives you the true picture of how your content performs, not just the Reddit score.",
  },
  {
    q: "How does the Ban Wave Detector work?",
    a: "We continuously monitor removal patterns across thousands of subreddits. When we detect a spike in removals — indicating a mod crackdown or admin wave — we alert you before it reaches your accounts. Early warning means you can pause posting and protect your accounts.",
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
    q: "How accurate are revenue estimates?",
    a: "Revenue estimates are based on aggregate data from thousands of creators who've shared their conversion metrics. They're directional estimates, not exact figures — but they give you a strong signal of your earning potential from Reddit traffic.",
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
  if (value === true)
    return <Check className="mx-auto h-5 w-5 text-emerald-400" />;
  if (value === false)
    return <X className="mx-auto h-5 w-5 text-white/20" />;
  return <Minus className="mx-auto h-5 w-5 text-amber-400" />;
}

/* ═══════════════════════════════════════════════════════════════════════
   PAGE
   ═══════════════════════════════════════════════════════════════════════ */
export default function Home() {
  const [scanUsername, setScanUsername] = useState("");
  const [showMockResult, setShowMockResult] = useState(false);

  const handleScan = () => {
    if (scanUsername.trim()) {
      setShowMockResult(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#060411]">
      <Navbar />

      {/* ─── SECTION 1: HERO ──────────────────────────────────────── */}
      <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-32">
        {/* Background gradient orbs */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/4 top-1/4 h-[500px] w-[500px] rounded-full bg-[#FF4500]/8 blur-[120px]" />
          <div className="absolute right-1/4 bottom-1/4 h-[400px] w-[400px] rounded-full bg-[#7C3AED]/8 blur-[120px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl text-center">
            <Badge
              variant="secondary"
              className="mb-6 border border-[#FF4500]/20 bg-[#FF4500]/10 px-4 py-1.5 text-xs font-medium text-[#FF4500] animate-fade-in-up"
            >
              <Zap className="mr-1.5 h-3 w-3" />
              10+ features no other tool has
            </Badge>

            <h1 className="mb-6 text-4xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl animate-fade-in-up-delay-1">
              The Only Reddit Analytics{" "}
              <span className="gradient-text">Built for Creators Who Make Money</span>
            </h1>

            <p className="mx-auto mb-12 max-w-2xl text-lg leading-relaxed text-white/50 sm:text-xl animate-fade-in-up-delay-2">
              Percentile rankings. Revenue estimates. RedGIFs views. Ban wave alerts.{" "}
              <span className="text-white/70 font-medium">Everything your competitors can&apos;t see.</span>
            </p>

            {/* RTS Gauge — Hero Visual */}
            <div className="mb-10 flex justify-center animate-fade-in-up-delay-3">
              <RTSGauge score={847} size={240} />
            </div>

            {/* Mini stats below gauge */}
            <div className="mx-auto mb-10 flex max-w-2xl flex-wrap items-center justify-center gap-4 sm:gap-6 animate-fade-in-up-delay-3">
              {[
                { value: "Top 3%", label: "poster", color: "text-amber-400" },
                { value: "$2,400/mo", label: "estimated", color: "text-emerald-400" },
                { value: "12 posts", label: "removed silently", color: "text-red-400" },
              ].map((s) => (
                <div key={s.label} className="glass-card flex items-center gap-3 rounded-full px-5 py-2.5">
                  <span className={`text-base font-bold ${s.color}`}>{s.value}</span>
                  <span className="text-sm text-white/40">{s.label}</span>
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row animate-fade-in-up-delay-4">
              <Button
                size="lg"
                className="h-13 bg-[#FF4500] px-8 text-base font-semibold text-white shadow-lg shadow-[#FF4500]/25 hover:bg-[#FF5722] hover:shadow-[#FF4500]/40 transition-all"
              >
                <Search className="mr-2 h-4 w-4" />
                Scan Any Account Free
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-13 border-white/10 px-8 text-base text-white/70 hover:bg-white/5 hover:text-white"
              >
                See Pricing
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 2: WHAT MAKES US DIFFERENT ───────────────────── */}
      <section id="features" className="relative py-20 sm:py-28">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-0 top-1/2 h-[600px] w-[600px] -translate-y-1/2 rounded-full bg-[#7C3AED]/5 blur-[150px]" />
          <div className="absolute right-0 bottom-0 h-[400px] w-[400px] rounded-full bg-[#FF4500]/5 blur-[150px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-16 max-w-3xl text-center">
            <Badge
              variant="secondary"
              className="mb-4 border border-purple-500/20 bg-purple-500/10 text-xs text-purple-300"
            >
              What Makes Us Different
            </Badge>
            <h2 className="mb-4 text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
              10 features <span className="gradient-text">nobody else has</span>
            </h2>
            <p className="text-lg text-white/50">
              Not another karma tracker. These are tools built for creators who treat Reddit as a business.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {differentiators.map((d) => (
              <div
                key={d.title}
                className="glass-card group relative overflow-hidden rounded-2xl p-6 sm:p-8 transition-all duration-300 hover:translate-y-[-2px] hover:shadow-lg hover:shadow-black/20"
              >
                {/* Accent line at top */}
                <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${d.accent} opacity-60 group-hover:opacity-100 transition-opacity`} />

                <div className="flex flex-col sm:flex-row sm:items-start sm:gap-6">
                  {/* Icon + mock stat */}
                  <div className="mb-4 sm:mb-0 flex flex-col items-center sm:items-center shrink-0">
                    <div className={`mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${d.accent} bg-opacity-20`}>
                      <d.icon className="h-6 w-6 text-white" />
                    </div>
                    <div className="text-center">
                      <div className={`text-xl font-extrabold bg-gradient-to-r ${d.accent} bg-clip-text text-transparent`}>
                        {d.mockStat}
                      </div>
                      <div className="text-[10px] text-white/30 uppercase tracking-wider">
                        {d.mockLabel}
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <h3 className="mb-2 text-lg font-bold text-white">
                      {d.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-white/45">
                      {d.desc}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECTION 3: SCAN ANY ACCOUNT (Interactive Demo) ───────── */}
      <section className="relative py-20 sm:py-28">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-0 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-[#FF4500]/6 blur-[150px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <Badge
              variant="secondary"
              className="mb-4 border border-[#FF4500]/20 bg-[#FF4500]/10 text-xs text-[#FF4500]"
            >
              Try It Now
            </Badge>
            <h2 className="mb-4 text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
              Scan any account. <span className="gradient-text">See the truth.</span>
            </h2>
            <p className="mb-10 text-lg text-white/50">
              Enter any Reddit username and get instant insights. No signup required.
            </p>

            {/* Scan input */}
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

            {/* Mock result */}
            {showMockResult && (
              <div className="mx-auto max-w-3xl animate-fade-in-up">
                <div className="glass-card rounded-3xl border border-white/10 p-8 sm:p-10">
                  {/* Score gauge */}
                  <div className="mb-8 flex justify-center">
                    <RTSGauge score={731} size={180} />
                  </div>

                  {/* Glory stats */}
                  <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                      { value: "Top 4.7%", label: "poster", color: "text-amber-400" },
                      { value: "$1,800/mo", label: "estimated", color: "text-emerald-400" },
                      { value: "73/100", label: "health", color: "text-cyan-400" },
                      { value: "42K", label: "RedGIFs views", color: "text-pink-400" },
                    ].map((s) => (
                      <div key={s.label} className="rounded-xl border border-white/5 bg-white/[0.02] p-3 text-center">
                        <div className={`text-xl font-extrabold ${s.color}`}>{s.value}</div>
                        <div className="text-xs text-white/35">{s.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Teaser cards — blurred/locked */}
                  <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {["Removal History", "Velocity Curve", "Best Posting Times"].map((title) => (
                      <div key={title} className="relative rounded-xl border border-white/5 bg-white/[0.02] p-5 overflow-hidden">
                        {/* Blur overlay */}
                        <div className="absolute inset-0 flex items-center justify-center bg-[#060411]/70 backdrop-blur-sm z-10">
                          <div className="flex flex-col items-center gap-1">
                            <Lock className="h-5 w-5 text-white/40" />
                            <span className="text-xs text-white/40">Pro</span>
                          </div>
                        </div>
                        {/* Fake content behind blur */}
                        <div className="h-16">
                          <div className="h-2 w-3/4 rounded bg-white/10 mb-2" />
                          <div className="h-2 w-1/2 rounded bg-white/5 mb-2" />
                          <div className="h-2 w-2/3 rounded bg-white/5" />
                        </div>
                        <div className="mt-2 text-xs font-medium text-white/50">{title}</div>
                      </div>
                    ))}
                  </div>

                  <Button className="w-full bg-[#FF4500] font-semibold text-white hover:bg-[#FF5722] shadow-lg shadow-[#FF4500]/20">
                    Unlock Full Analytics
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* Default state — show example when not scanned */}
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

      {/* ─── SECTION 4: SUBREDDIT SCANNER PREVIEW ─────────────────── */}
      <section className="relative py-20 sm:py-28">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute right-0 top-1/2 h-[500px] w-[500px] -translate-y-1/2 rounded-full bg-[#7C3AED]/5 blur-[150px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-16 max-w-3xl text-center">
            <Badge
              variant="secondary"
              className="mb-4 border border-purple-500/20 bg-purple-500/10 text-xs text-purple-300"
            >
              Subreddit Intelligence
            </Badge>
            <h2 className="mb-4 text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
              Know every subreddit <span className="gradient-text">like a local</span>
            </h2>
            <p className="text-lg text-white/50">
              Deep intelligence on 5,200+ subreddits. Mod patterns, removal rates, posting windows — all the data you need to post smart.
            </p>
          </div>

          {/* Subreddit mock card */}
          <div className="mx-auto max-w-lg">
            <div className="glass-card overflow-hidden rounded-2xl border border-white/10 glow-purple">
              {/* Header */}
              <div className="border-b border-white/5 bg-gradient-to-r from-[#7C3AED]/10 to-[#FF4500]/5 p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FF4500]/20">
                      <Globe className="h-5 w-5 text-[#FF4500]" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">r/gonewild</h3>
                      <p className="text-xs text-white/40">NSFW • 4.2M members</p>
                    </div>
                  </div>
                  <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-xs">
                    Active
                  </Badge>
                </div>
              </div>

              {/* Stats grid */}
              <div className="p-5 sm:p-6">
                <div className="grid grid-cols-2 gap-4">
                  {/* Saturation Score */}
                  <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                    <div className="text-xs text-white/40 mb-1">Saturation Score</div>
                    <div className="text-2xl font-extrabold text-amber-400">7.2<span className="text-base text-white/30">/10</span></div>
                  </div>
                  {/* Mod Strictness */}
                  <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                    <div className="text-xs text-white/40 mb-1">Mod Strictness</div>
                    <Badge className="bg-red-500/10 text-red-400 border-red-500/20 text-sm font-bold">High</Badge>
                  </div>
                  {/* Avg Removal Rate */}
                  <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                    <div className="text-xs text-white/40 mb-1">Avg Removal Rate</div>
                    <div className="text-2xl font-extrabold text-red-400">34%</div>
                  </div>
                  {/* Best Posting Window */}
                  <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                    <div className="text-xs text-white/40 mb-1">Best Posting Window</div>
                    <div className="text-lg font-bold text-white">2–4am <span className="text-xs text-white/40">EST</span></div>
                  </div>
                  {/* Mod Sleep */}
                  <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                    <div className="text-xs text-white/40 mb-1">Mod Sleep Hours</div>
                    <div className="text-lg font-bold text-white">3–7am <span className="text-xs text-white/40">EST</span></div>
                  </div>
                  {/* Ban Wave Risk */}
                  <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                    <div className="text-xs text-white/40 mb-1">Ban Wave Risk</div>
                    <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-sm font-bold">Low</Badge>
                  </div>
                </div>

                {/* Bottom stats row */}
                <div className="mt-4 flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3">
                  <div className="text-center">
                    <div className="text-sm font-bold text-white">2,847</div>
                    <div className="text-[10px] text-white/30">weekly posts</div>
                  </div>
                  <div className="h-6 w-px bg-white/10" />
                  <div className="text-center">
                    <div className="text-sm font-bold text-white">342</div>
                    <div className="text-[10px] text-white/30">avg score</div>
                  </div>
                  <div className="h-6 w-px bg-white/10" />
                  <div className="text-center">
                    <div className="text-sm font-bold text-white">23 min</div>
                    <div className="text-[10px] text-white/30">avg time to peak</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 text-center">
              <Button variant="outline" className="border-white/10 text-white/60 hover:bg-white/5 hover:text-white">
                Explore All Subreddits
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 5: PRICING ───────────────────────────────────── */}
      <section id="pricing" className="relative py-20 sm:py-28">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute right-1/4 top-0 h-[500px] w-[500px] rounded-full bg-[#FF4500]/5 blur-[150px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <Badge
              variant="secondary"
              className="mb-4 border border-[#FF4500]/20 bg-[#FF4500]/10 text-xs text-[#FF4500]"
            >
              Pricing
            </Badge>
            <h2 className="mb-4 text-3xl font-bold text-white sm:text-4xl">
              Simple, transparent pricing
            </h2>
            <p className="text-lg text-white/50">
              Start free. Upgrade when you need full power.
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
                  <h3 className="mb-1 text-lg font-semibold text-white">
                    {plan.name}
                  </h3>
                  <p className="text-sm text-white/40">{plan.desc}</p>
                </div>

                <div className="mb-6">
                  <span className="text-4xl font-extrabold text-white">
                    {plan.price}
                  </span>
                  <span className="text-sm text-white/40">{plan.period}</span>
                </div>

                <ul className="mb-8 flex flex-1 flex-col gap-3">
                  {plan.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-2 text-sm text-white/60"
                    >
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
                >
                  {plan.cta}
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          {/* Crypto payment note */}
          <div className="mx-auto mt-10 flex max-w-md items-center justify-center gap-2 rounded-full border border-white/5 bg-white/[0.02] px-5 py-2.5">
            <Bitcoin className="h-4 w-4 text-amber-400" />
            <span className="text-sm text-white/50">
              Crypto payments only — BTC, ETH, USDT accepted
            </span>
          </div>
        </div>
      </section>

      {/* ─── SECTION 6: COMPETITOR COMPARISON ─────────────────────── */}
      <section id="comparison" className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <Badge
              variant="secondary"
              className="mb-4 border border-purple-500/20 bg-purple-500/10 text-xs text-purple-300"
            >
              Comparison
            </Badge>
            <h2 className="mb-4 text-3xl font-bold text-white sm:text-4xl">
              Why creators <span className="gradient-text">switch to RedditPulse</span>
            </h2>
            <p className="text-lg text-white/50">
              We don&apos;t compete on basic features. We built what nobody else has.
            </p>
          </div>

          <div className="mx-auto max-w-5xl overflow-hidden rounded-2xl border border-white/5">
            {/* Desktop table */}
            <div className="hidden sm:block">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/5 bg-white/[0.02]">
                    <th className="px-6 py-4 text-left font-medium text-white/50">
                      Feature
                    </th>
                    <th className="px-4 py-4 text-center font-semibold text-[#FF4500]">
                      RedditPulse
                    </th>
                    <th className="px-4 py-4 text-center font-medium text-white/40">
                      Social Rise
                    </th>
                    <th className="px-4 py-4 text-center font-medium text-white/40">
                      Redaccs
                    </th>
                    <th className="px-4 py-4 text-center font-medium text-white/40">
                      Postpone
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonRows.map((row, i) => (
                    <tr
                      key={row.feature}
                      className={`${
                        i % 2 === 0 ? "bg-transparent" : "bg-white/[0.01]"
                      } ${i < 10 ? "font-medium" : ""}`}
                    >
                      <td className={`px-6 py-3.5 ${i < 10 ? "text-white/80" : "text-white/50"}`}>
                        {i < 10 && <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#FF4500]" />}
                        {row.feature}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <CompCell value={row.rp} />
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <CompCell value={row.sr} />
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <CompCell value={row.ra} />
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <CompCell value={row.pp} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile stacked view */}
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
                <div
                  key={row.feature}
                  className={`grid grid-cols-5 items-center border-b border-white/5 px-4 py-3 ${
                    i % 2 === 0 ? "" : "bg-white/[0.01]"
                  }`}
                >
                  <div className="col-span-2 text-xs text-white/70">
                    {i < 10 && <span className="mr-1 inline-block h-1 w-1 rounded-full bg-[#FF4500]" />}
                    {row.feature}
                  </div>
                  <div className="text-center">
                    <CompCell value={row.rp} />
                  </div>
                  <div className="text-center">
                    <CompCell value={row.sr} />
                  </div>
                  <div className="text-center">
                    <CompCell value={row.ra} />
                  </div>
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

      {/* ─── SECTION 7: FAQ ───────────────────────────────────────── */}
      <section className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <Badge
              variant="secondary"
              className="mb-4 border border-white/10 bg-white/5 text-xs text-white/60"
            >
              FAQ
            </Badge>
            <h2 className="mb-4 text-3xl font-bold text-white sm:text-4xl">
              Frequently asked questions
            </h2>
          </div>

          <div className="mx-auto max-w-3xl">
            <Accordion type="single" collapsible className="space-y-3">
              {faqs.map((faq, i) => (
                <AccordionItem
                  key={i}
                  value={`faq-${i}`}
                  className="glass-card rounded-xl border-none px-6"
                >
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

      {/* ─── SECTION 8: FINAL CTA ─────────────────────────────────── */}
      <section className="relative py-20 sm:py-28">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FF4500]/8 blur-[150px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl rounded-3xl border border-white/5 bg-gradient-to-b from-white/[0.03] to-transparent p-12 text-center sm:p-16">
            <h2 className="mb-4 text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
              Stop Guessing. <span className="gradient-text">Start Tracking What Actually Matters.</span>
            </h2>
            <p className="mx-auto mb-8 max-w-lg text-lg text-white/50">
              Percentile rankings. Revenue estimates. Ban wave alerts. The tools your competitors wish they had.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button
                size="lg"
                className="h-13 bg-[#FF4500] px-10 text-base font-semibold text-white shadow-lg shadow-[#FF4500]/25 hover:bg-[#FF5722] hover:shadow-[#FF4500]/40 transition-all"
              >
                <Search className="mr-2 h-4 w-4" />
                Scan Any Account Free
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-13 border-white/10 px-8 text-base text-white/70 hover:bg-white/5 hover:text-white"
              >
                See All Features
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
