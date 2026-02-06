import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
} from "lucide-react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

/* ─── Feature Data ──────────────────────────────────────────────────── */
const features = [
  {
    icon: ShieldAlert,
    title: "Post Removal Detection",
    desc: "Instantly detect when your posts are silently removed. Classify removal type — spam filter, mod action, AutoMod, or shadowban.",
    color: "from-red-500/20 to-orange-500/20",
    iconColor: "text-[#FF4500]",
  },
  {
    icon: EyeOff,
    title: "Shadowban Monitoring",
    desc: "Real-time shadowban detection across all your accounts. Get alerted the moment Reddit restricts your visibility.",
    color: "from-purple-500/20 to-pink-500/20",
    iconColor: "text-purple-400",
  },
  {
    icon: Eye,
    title: "RedGIFs View Analytics",
    desc: "Track views, clicks, and engagement for every RedGIFs link you post. See which content actually converts.",
    color: "from-cyan-500/20 to-blue-500/20",
    iconColor: "text-cyan-400",
  },
  {
    icon: TrendingUp,
    title: "Karma Velocity Tracking",
    desc: "Monitor karma growth rate, identify trending posts early, and understand your account's momentum over time.",
    color: "from-green-500/20 to-emerald-500/20",
    iconColor: "text-emerald-400",
  },
  {
    icon: Globe,
    title: "Subreddit Intelligence",
    desc: "Deep analytics on 5,000+ NSFW subreddits. Posting rules, mod behavior, removal rates, and best-performing content types.",
    color: "from-blue-500/20 to-indigo-500/20",
    iconColor: "text-blue-400",
  },
  {
    icon: HeartPulse,
    title: "Account Health Score",
    desc: "A single score that tells you how healthy your account is. Factors in age, karma, removal rate, and standing.",
    color: "from-pink-500/20 to-rose-500/20",
    iconColor: "text-pink-400",
  },
  {
    icon: Clock,
    title: "Best Posting Times",
    desc: "AI-driven analysis of when your target subreddits are most active. Post at the right time, every time.",
    color: "from-amber-500/20 to-yellow-500/20",
    iconColor: "text-amber-400",
  },
  {
    icon: Trophy,
    title: "Percentile Ranking",
    desc: "See how you rank against other creators. Track your position and growth across key performance metrics.",
    color: "from-violet-500/20 to-purple-500/20",
    iconColor: "text-violet-400",
  },
];

/* ─── Pricing Data ──────────────────────────────────────────────────── */
const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    desc: "Get started with basic scanning",
    features: [
      "1 account scan per day",
      "Subreddit explorer (limited)",
      "Shadowban checker",
      "Basic account health score",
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
    desc: "For serious creators who want full visibility",
    features: [
      "Up to 5 tracked accounts",
      "Full removal detection & alerts",
      "RedGIFs view analytics",
      "Karma velocity tracking",
      "Best posting times",
      "Subreddit intelligence (5K+)",
      "Percentile ranking",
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
      "Team member access",
      "Automated PDF reports",
      "API access",
      "Priority support",
      "Custom alert rules",
      "Bulk subreddit analysis",
    ],
    cta: "Contact Sales",
    variant: "outline" as const,
    popular: false,
  },
];

/* ─── Comparison Data ───────────────────────────────────────────────── */
const comparisonRows = [
  { feature: "Post Removal Detection", rp: true, sr: false, ra: false },
  { feature: "Removal Classification", rp: true, sr: false, ra: false },
  { feature: "Shadowban Monitoring", rp: true, sr: "partial", ra: true },
  { feature: "RedGIFs Analytics", rp: true, sr: false, ra: false },
  { feature: "Karma Tracking", rp: true, sr: true, ra: true },
  { feature: "Subreddit Intelligence (5K+)", rp: true, sr: false, ra: "partial" },
  { feature: "Account Health Score", rp: true, sr: "partial", ra: false },
  { feature: "Best Posting Times", rp: true, sr: true, ra: false },
  { feature: "Percentile Ranking", rp: true, sr: false, ra: false },
  { feature: "Multi-Account Tracking", rp: true, sr: true, ra: true },
  { feature: "Real-time Alerts", rp: true, sr: "partial", ra: false },
  { feature: "API Access", rp: true, sr: false, ra: false },
];

/* ─── FAQ Data ──────────────────────────────────────────────────────── */
const faqs = [
  {
    q: "How does RedditPulse detect removed posts?",
    a: "We continuously monitor your posts from both authenticated and unauthenticated perspectives. When a post is visible to you but not to logged-out users, it's been silently removed. We classify the removal type (spam filter, mod action, AutoMod, or shadowban) so you know exactly what happened.",
  },
  {
    q: "Do I need to give you my Reddit password?",
    a: "No. For basic scans, we only need your public username. For advanced tracking features, we use Reddit's official OAuth — we never see or store your password.",
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept cryptocurrency payments only — Bitcoin, Ethereum, USDT, and 100+ other coins via our payment processor. This ensures maximum privacy for our users.",
  },
  {
    q: "Is this against Reddit's Terms of Service?",
    a: "RedditPulse uses Reddit's public API and publicly available data. We don't violate any rate limits or access private information. Our tools help you understand your own account's performance.",
  },
  {
    q: "How accurate is the shadowban detection?",
    a: "Our shadowban detection is 99.7% accurate. We check multiple endpoints and cross-reference results to eliminate false positives. You'll get alerted within minutes of any visibility change.",
  },
  {
    q: "Can I track competitor accounts?",
    a: "Yes. Any public Reddit account can be scanned and tracked. This is useful for competitive analysis and understanding what works in your niche.",
  },
  {
    q: "How does RedGIFs analytics work?",
    a: "We track the performance of RedGIFs links posted to Reddit — views, click-through rates, and engagement over time. This helps you understand which content resonates and optimize your posting strategy.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes. No contracts, no commitments. Cancel anytime and you keep access until the end of your billing period.",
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
  return (
    <div className="min-h-screen bg-[#060411]">
      <Navbar />

      {/* ─── HERO ─────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-32">
        {/* Background gradient orbs */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/4 top-1/4 h-[500px] w-[500px] rounded-full bg-[#FF4500]/8 blur-[120px]" />
          <div className="absolute right-1/4 bottom-1/4 h-[400px] w-[400px] rounded-full bg-[#7C3AED]/8 blur-[120px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <Badge
              variant="secondary"
              className="mb-6 border border-[#FF4500]/20 bg-[#FF4500]/10 px-4 py-1.5 text-xs font-medium text-[#FF4500] animate-fade-in-up"
            >
              <Zap className="mr-1.5 h-3 w-3" />
              Now tracking 5,000+ NSFW subreddits
            </Badge>

            <h1 className="mb-6 text-4xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl animate-fade-in-up-delay-1">
              See What Reddit{" "}
              <span className="gradient-text">Won&apos;t Show You</span>
            </h1>

            <p className="mx-auto mb-10 max-w-2xl text-lg leading-relaxed text-white/50 sm:text-xl animate-fade-in-up-delay-2">
              Post removal detection. Shadowban monitoring. RedGIFs analytics.
              The creator intelligence platform that tells you what&apos;s{" "}
              <em>really</em> happening with your Reddit accounts.
            </p>

            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row animate-fade-in-up-delay-3">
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
                Start Tracking
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>

            {/* Social proof stats */}
            <div className="mt-16 grid grid-cols-3 gap-8 border-t border-white/5 pt-10 animate-fade-in-up-delay-4">
              {[
                { stat: "2.4M+", label: "Posts analyzed" },
                { stat: "5,200+", label: "Subreddits indexed" },
                { stat: "99.7%", label: "Detection accuracy" },
              ].map((item) => (
                <div key={item.label} className="text-center">
                  <div className="text-2xl font-bold text-white sm:text-3xl">
                    {item.stat}
                  </div>
                  <div className="mt-1 text-xs text-white/40 sm:text-sm">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── PROBLEM ──────────────────────────────────────────────── */}
      <section className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="mb-6 text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
              Your posts are getting removed.{" "}
              <span className="text-[#FF4500]">You don&apos;t even know it.</span>
            </h2>
            <p className="mb-12 text-lg leading-relaxed text-white/50">
              Reddit silently removes posts without notifying you. Your content
              looks normal from your account — but nobody else can see it. You&apos;re
              posting into a void.
            </p>
          </div>

          <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 sm:grid-cols-3">
            {[
              {
                stat: "~30%",
                label: "of NSFW posts",
                desc: "are silently removed within the first hour",
                color: "border-red-500/20",
              },
              {
                stat: "72%",
                label: "of creators",
                desc: "have been shadowbanned at least once without knowing",
                color: "border-orange-500/20",
              },
              {
                stat: "0",
                label: "notifications",
                desc: "Reddit sends when your post is silently removed",
                color: "border-purple-500/20",
              },
            ].map((item) => (
              <div
                key={item.label}
                className={`glass-card rounded-2xl border ${item.color} p-8 text-center transition-all duration-300`}
              >
                <div className="mb-2 text-4xl font-extrabold text-white">
                  {item.stat}
                </div>
                <div className="mb-2 text-sm font-medium text-white/70">
                  {item.label}
                </div>
                <div className="text-sm text-white/40">{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FEATURES ─────────────────────────────────────────────── */}
      <section id="features" className="relative py-20 sm:py-28">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-0 top-1/2 h-[600px] w-[600px] -translate-y-1/2 rounded-full bg-[#7C3AED]/5 blur-[150px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <Badge
              variant="secondary"
              className="mb-4 border border-purple-500/20 bg-purple-500/10 text-xs text-purple-300"
            >
              Features
            </Badge>
            <h2 className="mb-4 text-3xl font-bold text-white sm:text-4xl">
              Everything you need to dominate Reddit
            </h2>
            <p className="text-lg text-white/50">
              From post removal detection to subreddit intelligence — tools no
              other platform offers.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <div
                key={f.title}
                className="glass-card group rounded-2xl p-6 transition-all duration-300 hover:translate-y-[-2px]"
              >
                <div
                  className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${f.color}`}
                >
                  <f.icon className={`h-5 w-5 ${f.iconColor}`} />
                </div>
                <h3 className="mb-2 text-base font-semibold text-white">
                  {f.title}
                </h3>
                <p className="text-sm leading-relaxed text-white/40">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─────────────────────────────────────────── */}
      <section id="how-it-works" className="relative py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <Badge
              variant="secondary"
              className="mb-4 border border-[#FF4500]/20 bg-[#FF4500]/10 text-xs text-[#FF4500]"
            >
              How It Works
            </Badge>
            <h2 className="mb-4 text-3xl font-bold text-white sm:text-4xl">
              Three steps to full visibility
            </h2>
            <p className="text-lg text-white/50">
              Get started in under two minutes. No credit card required for your
              first scan.
            </p>
          </div>

          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Connect Your Account",
                desc: "Enter any Reddit username for a free scan, or connect via OAuth for real-time tracking with full analytics.",
                icon: Search,
              },
              {
                step: "02",
                title: "Track Performance",
                desc: "We monitor your posts 24/7. Removal detection, karma tracking, RedGIFs views — all in one dashboard.",
                icon: BarChart3,
              },
              {
                step: "03",
                title: "Get Alerts & Optimize",
                desc: "Instant alerts when posts are removed or you're shadowbanned. Data-driven recommendations to maximize reach.",
                icon: Bell,
              },
            ].map((s, i) => (
              <div key={s.step} className="relative text-center">
                {/* Connector line (desktop) */}
                {i < 2 && (
                  <div className="pointer-events-none absolute right-0 top-16 hidden h-px w-8 translate-x-full bg-gradient-to-r from-white/10 to-transparent md:block" />
                )}

                <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-white/[0.02]">
                  <s.icon className="h-7 w-7 text-[#FF4500]" />
                </div>

                <div className="mb-3 text-xs font-bold tracking-widest text-[#FF4500]/60">
                  STEP {s.step}
                </div>
                <h3 className="mb-3 text-xl font-semibold text-white">
                  {s.title}
                </h3>
                <p className="text-sm leading-relaxed text-white/40">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── PRICING ──────────────────────────────────────────────── */}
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
              Start free. Upgrade when you&apos;re ready for full power.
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
              Crypto payments only — BTC, ETH, USDT, and 100+ coins
            </span>
          </div>
        </div>
      </section>

      {/* ─── COMPARISON ───────────────────────────────────────────── */}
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
              Why creators switch to RedditPulse
            </h2>
            <p className="text-lg text-white/50">
              The only platform with deep removal analytics and RedGIFs tracking.
            </p>
          </div>

          <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-white/5">
            {/* Desktop table */}
            <div className="hidden sm:block">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/5 bg-white/[0.02]">
                    <th className="px-6 py-4 text-left font-medium text-white/50">
                      Feature
                    </th>
                    <th className="px-6 py-4 text-center font-semibold text-[#FF4500]">
                      RedditPulse
                    </th>
                    <th className="px-6 py-4 text-center font-medium text-white/40">
                      Social Rise
                    </th>
                    <th className="px-6 py-4 text-center font-medium text-white/40">
                      Redaccs
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonRows.map((row, i) => (
                    <tr
                      key={row.feature}
                      className={
                        i % 2 === 0 ? "bg-transparent" : "bg-white/[0.01]"
                      }
                    >
                      <td className="px-6 py-3.5 text-white/70">
                        {row.feature}
                      </td>
                      <td className="px-6 py-3.5 text-center">
                        <CompCell value={row.rp} />
                      </td>
                      <td className="px-6 py-3.5 text-center">
                        <CompCell value={row.sr} />
                      </td>
                      <td className="px-6 py-3.5 text-center">
                        <CompCell value={row.ra} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile stacked view */}
            <div className="block sm:hidden">
              <div className="border-b border-white/5 bg-white/[0.02] px-4 py-3">
                <div className="grid grid-cols-4 text-xs font-medium">
                  <div className="text-white/50">Feature</div>
                  <div className="text-center text-[#FF4500]">RP</div>
                  <div className="text-center text-white/40">SR</div>
                  <div className="text-center text-white/40">RA</div>
                </div>
              </div>
              {comparisonRows.map((row, i) => (
                <div
                  key={row.feature}
                  className={`grid grid-cols-4 items-center border-b border-white/5 px-4 py-3 ${
                    i % 2 === 0 ? "" : "bg-white/[0.01]"
                  }`}
                >
                  <div className="text-xs text-white/70">{row.feature}</div>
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
        </div>
      </section>

      {/* ─── FAQ ──────────────────────────────────────────────────── */}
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

      {/* ─── CTA FOOTER ───────────────────────────────────────────── */}
      <section className="relative py-20 sm:py-28">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FF4500]/8 blur-[150px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl rounded-3xl border border-white/5 bg-gradient-to-b from-white/[0.03] to-transparent p-12 text-center sm:p-16">
            <h2 className="mb-4 text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
              Ready to see the{" "}
              <span className="gradient-text">full picture</span>?
            </h2>
            <p className="mx-auto mb-8 max-w-lg text-lg text-white/50">
              Stop posting blind. Start with a free scan and discover what
              Reddit&apos;s been hiding from you.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button
                size="lg"
                className="h-13 bg-[#FF4500] px-10 text-base font-semibold text-white shadow-lg shadow-[#FF4500]/25 hover:bg-[#FF5722] hover:shadow-[#FF4500]/40 transition-all"
              >
                <Search className="mr-2 h-4 w-4" />
                Start Free Scan
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-13 border-white/10 px-8 text-base text-white/70 hover:bg-white/5 hover:text-white"
              >
                View Demo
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
