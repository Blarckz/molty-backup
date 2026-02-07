"use client";

import { useState, useMemo, useCallback } from "react";
import Navbar from "@/app/components/Navbar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Footer from "@/app/components/Footer";
import {
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Users,
  Shield,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Sparkles,
  Filter,
  X,
  Clock,
  Eye,
  TrendingUp,
  Zap,
  CheckCircle2,
  XCircle,
  Target,
  Crown,
  Skull,
  BarChart3,
} from "lucide-react";
import {
  SUBREDDIT_DATABASE,
  ALL_TAGS,
  type ContentTag,
  type ModStrictness,
  type SaturationLevel,
  type SubredditData,
} from "@/lib/subreddit-data";

// ═══════════════════════════════════════════════════════════
// TYPES & CONSTANTS
// ═══════════════════════════════════════════════════════════

type SortKey =
  | "name"
  | "subscribers"
  | "postsPerDay"
  | "avgUpvotes"
  | "topPostScore"
  | "lowestPostScore"
  | "uniquePosters30d"
  | "modStrictness"
  | "removalRate"
  | "saturation";

type SortDir = "asc" | "desc";

const STRICTNESS_ORDER: Record<ModStrictness, number> = {
  Low: 0,
  Medium: 1,
  High: 2,
  "Very High": 3,
};

const SATURATION_ORDER: Record<SaturationLevel, number> = {
  Low: 0,
  Medium: 1,
  High: 2,
};

// ═══════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return n.toString();
}

function strictnessColor(level: ModStrictness): string {
  switch (level) {
    case "Low":
      return "text-emerald-400 border-emerald-500/30 bg-emerald-500/10";
    case "Medium":
      return "text-yellow-400 border-yellow-500/30 bg-yellow-500/10";
    case "High":
      return "text-orange-400 border-orange-500/30 bg-orange-500/10";
    case "Very High":
      return "text-red-400 border-red-500/30 bg-red-500/10";
  }
}

function saturationColor(level: SaturationLevel): string {
  switch (level) {
    case "Low":
      return "text-emerald-400 border-emerald-500/30 bg-emerald-500/10";
    case "Medium":
      return "text-yellow-400 border-yellow-500/30 bg-yellow-500/10";
    case "High":
      return "text-red-400 border-red-500/30 bg-red-500/10";
  }
}

function getTagEmoji(tag: ContentTag): string {
  const map: Record<ContentTag, string> = {
    "Ass & Booty": "🍑",
    "Tits & Boobs": "🍈",
    "Pussy": "🐱",
    "Petite": "🦋",
    "Thick & Curvy": "🍑",
    "MILF & Mature": "💋",
    "Latina": "🌶️",
    "Asian": "🌸",
    "Ebony": "👑",
    "Redhead": "🔥",
    "Blonde": "⭐",
    "Amateur & Homemade": "📸",
    "Feet & Legs": "🦶",
    "Lingerie & Underwear": "👙",
    "GoneWild": "🔥",
    "OnlyFans & Promo": "💰",
    "Cosplay": "🎭",
    "Fitness & Athletic": "💪",
    "Tattoo & Alt": "🎨",
    "Lesbian & Girl-Girl": "👩‍❤️‍👩",
    "Couples & Hotwife": "💑",
    "College & Young": "🎓",
    "Selfies & Nude": "🤳",
    "Blowjob & Oral": "👄",
    "Anal": "🍩",
    "General NSFW": "🔞",
  };
  return map[tag] || "•";
}

// ═══════════════════════════════════════════════════════════
// HEATMAP COMPONENT — Best posting times
// ═══════════════════════════════════════════════════════════

function PostingHeatmap({ data }: { data: SubredditData["bestPostingTimes"] }) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const hours = Array.from({ length: 8 }, (_, i) => i * 3);

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[500px]">
        <div className="flex gap-1 mb-1 pl-10">
          {hours.map((h) => (
            <div key={h} className="flex-1 text-center text-[10px] text-white/30">
              {h.toString().padStart(2, "0")}:00
            </div>
          ))}
        </div>
        {days.map((day) => (
          <div key={day} className="flex items-center gap-1 mb-0.5">
            <div className="w-8 text-[10px] text-white/40 text-right pr-1 shrink-0">
              {day}
            </div>
            {hours.map((h) => {
              const entry = data.find((d) => d.day === day && d.hour === h);
              const score = entry?.score ?? 0;
              const opacity = Math.max(0.05, score / 100);
              const isHot = score >= 80;
              const isMedium = score >= 50 && score < 80;
              return (
                <div
                  key={h}
                  className="flex-1 h-6 rounded-sm transition-all relative group cursor-default"
                  style={{
                    backgroundColor: isHot
                      ? `rgba(255, 69, 0, ${opacity})`
                      : isMedium
                        ? `rgba(168, 85, 247, ${opacity})`
                        : `rgba(255, 255, 255, ${opacity * 0.3})`,
                  }}
                  title={`${day} ${h}:00 — Score: ${score}`}
                >
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 bg-black/90 rounded text-[10px] text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                    {day} {h}:00 — {score}/100
                  </div>
                </div>
              );
            })}
          </div>
        ))}
        <div className="flex items-center justify-center gap-3 mt-3 text-[10px] text-white/30">
          <span className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-sm bg-white/5" /> Cold
          </span>
          <span className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-sm bg-purple-500/40" /> Warm
          </span>
          <span className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-sm bg-[#FF4500]/80" /> 🔥 Hot
          </span>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// EXPANDED ROW DETAIL
// ═══════════════════════════════════════════════════════════

function SubredditDetail({ sub }: { sub: SubredditData }) {
  return (
    <div className="px-4 py-5 sm:px-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          {
            label: "Subscribers",
            value: formatNumber(sub.subscribers),
            icon: Users,
            color: "text-blue-400",
          },
          {
            label: "Posts/Day",
            value: sub.postsPerDay.toFixed(1),
            icon: TrendingUp,
            color: "text-emerald-400",
          },
          {
            label: "Avg Upvotes",
            value: formatNumber(sub.avgUpvotes),
            icon: Zap,
            color: "text-amber-400",
          },
          {
            label: "Top Post",
            value: formatNumber(sub.topPostScore),
            icon: Crown,
            color: "text-[#FF4500]",
          },
          {
            label: "Floor Score",
            value: sub.lowestPostScore.toString(),
            icon: BarChart3,
            color: "text-purple-400",
          },
          {
            label: "Unique Posters",
            value: sub.uniquePosters30d.toString(),
            icon: Target,
            color: "text-cyan-400",
          },
          {
            label: "Removal Rate",
            value: sub.removalRate + "%",
            icon: Shield,
            color:
              sub.removalRate > 20
                ? "text-red-400"
                : sub.removalRate > 10
                  ? "text-yellow-400"
                  : "text-emerald-400",
          },
          {
            label: "Saturation",
            value: sub.saturation,
            icon: Eye,
            color:
              sub.saturation === "High"
                ? "text-red-400"
                : sub.saturation === "Medium"
                  ? "text-yellow-400"
                  : "text-emerald-400",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-white/5 bg-white/[0.02] p-3"
          >
            <div className="flex items-center gap-1.5 mb-1">
              <stat.icon className={`h-3 w-3 ${stat.color}`} />
              <span className="text-[10px] text-white/30 uppercase tracking-wider">
                {stat.label}
              </span>
            </div>
            <div className={`text-lg font-bold ${stat.color}`}>{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Best Posting Times */}
        <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
          <div className="flex items-center gap-2 mb-3">
            <Clock className="h-4 w-4 text-[#FF4500]" />
            <h4 className="text-sm font-semibold text-white">
              Best Posting Times
            </h4>
          </div>
          <PostingHeatmap data={sub.bestPostingTimes} />
        </div>

        {/* Verification & Mod Info */}
        <div className="space-y-4">
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <div className="flex items-center gap-2 mb-3">
              <Shield className="h-4 w-4 text-purple-400" />
              <h4 className="text-sm font-semibold text-white">
                Verification & Requirements
              </h4>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                {sub.verificationRequired ? (
                  <CheckCircle2 className="h-4 w-4 text-amber-400" />
                ) : (
                  <XCircle className="h-4 w-4 text-emerald-400" />
                )}
                <span className="text-sm text-white/60">
                  {sub.verificationRequired
                    ? "Verification Required"
                    : "No Verification Required"}
                </span>
              </div>
              <p className="text-xs text-white/40 pl-6">
                {sub.verificationDetails}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <div className="flex items-center gap-2 mb-3">
              <Eye className="h-4 w-4 text-cyan-400" />
              <h4 className="text-sm font-semibold text-white">
                Mod Activity Pattern
              </h4>
            </div>
            <p className="text-sm text-white/50">{sub.modActivityPattern}</p>
          </div>

          {sub.isGatedOrDead && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
              <div className="flex items-center gap-2 mb-2">
                <Skull className="h-4 w-4 text-red-400" />
                <h4 className="text-sm font-semibold text-red-400">
                  ⚠️ Gated/Dead Warning
                </h4>
              </div>
              <p className="text-xs text-red-300/60">
                This subreddit has fewer than 5 unique posters in the last 30
                days. It may be gated, bot-dominated, or effectively dead.
                Proceed with caution.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Top Posts */}
      <div className="mt-6 rounded-xl border border-white/5 bg-white/[0.02] p-4">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="h-4 w-4 text-amber-400" />
          <h4 className="text-sm font-semibold text-white">
            Recent Top Posts
          </h4>
        </div>
        <div className="space-y-2">
          {sub.recentTopPosts.map((post, i) => (
            <div
              key={i}
              className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.01] px-3 py-2"
            >
              <div className="min-w-0 flex-1 mr-3">
                <p className="text-sm text-white/70 truncate">{post.title}</p>
                <p className="text-[10px] text-white/30 mt-0.5">
                  {post.hoursAgo}h ago • {post.comments} comments
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <Zap className="h-3 w-3 text-[#FF4500]" />
                <span className="text-sm font-semibold text-[#FF4500]">
                  {formatNumber(post.score)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tags */}
      <div className="mt-4 flex items-center gap-2 flex-wrap">
        <span className="text-[10px] text-white/30 uppercase tracking-wider">
          Tags:
        </span>
        {sub.tags.map((tag) => (
          <Badge
            key={tag}
            className="bg-[#7C3AED]/20 text-purple-300 border-purple-500/30 text-[10px]"
          >
            {getTagEmoji(tag)} {tag}
          </Badge>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════

export default function PickerPage() {
  // Filter state
  const [selectedTags, setSelectedTags] = useState<ContentTag[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [minSubscribers, setMinSubscribers] = useState("");
  const [maxSubscribers, setMaxSubscribers] = useState("");
  const [strictnessFilter, setStrictnessFilter] = useState<string>("all");
  const [saturationFilter, setSaturationFilter] = useState<string>("all");

  // Sort state
  const [sortKey, setSortKey] = useState<SortKey>("subscribers");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  // Expanded row
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  // Tag toggle
  const toggleTag = useCallback(
    (tag: ContentTag) => {
      setSelectedTags((prev) =>
        prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
      );
    },
    []
  );

  // Clear all filters
  const clearFilters = useCallback(() => {
    setSelectedTags([]);
    setSearchQuery("");
    setMinSubscribers("");
    setMaxSubscribers("");
    setStrictnessFilter("all");
    setSaturationFilter("all");
  }, []);

  // Sort handler
  const handleSort = useCallback(
    (key: SortKey) => {
      if (sortKey === key) {
        setSortDir((d) => (d === "desc" ? "asc" : "desc"));
      } else {
        setSortKey(key);
        setSortDir("desc");
      }
    },
    [sortKey]
  );

  // Filtered & sorted data
  const filteredSubs = useMemo(() => {
    let subs = [...SUBREDDIT_DATABASE];

    // Tag filter (intersection)
    if (selectedTags.length > 0) {
      subs = subs.filter((s) =>
        selectedTags.every((tag) => s.tags.includes(tag))
      );
    }

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      subs = subs.filter((s) => s.name.toLowerCase().includes(q));
    }

    // Subscriber range
    const minSubs = parseInt(minSubscribers);
    const maxSubs = parseInt(maxSubscribers);
    if (!isNaN(minSubs)) {
      subs = subs.filter((s) => s.subscribers >= minSubs);
    }
    if (!isNaN(maxSubs)) {
      subs = subs.filter((s) => s.subscribers <= maxSubs);
    }

    // Strictness filter
    if (strictnessFilter !== "all") {
      subs = subs.filter((s) => s.modStrictness === strictnessFilter);
    }

    // Saturation filter
    if (saturationFilter !== "all") {
      subs = subs.filter((s) => s.saturation === saturationFilter);
    }

    // Sort
    subs.sort((a, b) => {
      let aVal: number;
      let bVal: number;

      switch (sortKey) {
        case "name":
          return sortDir === "desc"
            ? b.name.localeCompare(a.name)
            : a.name.localeCompare(b.name);
        case "modStrictness":
          aVal = STRICTNESS_ORDER[a.modStrictness];
          bVal = STRICTNESS_ORDER[b.modStrictness];
          break;
        case "saturation":
          aVal = SATURATION_ORDER[a.saturation];
          bVal = SATURATION_ORDER[b.saturation];
          break;
        default:
          aVal = a[sortKey] as number;
          bVal = b[sortKey] as number;
      }
      return sortDir === "desc" ? bVal - aVal : aVal - bVal;
    });

    return subs;
  }, [
    selectedTags,
    searchQuery,
    minSubscribers,
    maxSubscribers,
    strictnessFilter,
    saturationFilter,
    sortKey,
    sortDir,
  ]);

  // Stats
  const totalSubs = SUBREDDIT_DATABASE.length;
  const hasActiveFilters =
    selectedTags.length > 0 ||
    searchQuery.trim() !== "" ||
    minSubscribers !== "" ||
    maxSubscribers !== "" ||
    strictnessFilter !== "all" ||
    saturationFilter !== "all";

  // Sort icon component
  const SortIcon = ({ column }: { column: SortKey }) => {
    if (sortKey !== column)
      return <ArrowUpDown className="h-3 w-3 opacity-30" />;
    return sortDir === "desc" ? (
      <ArrowDown className="h-3 w-3 text-[#FF4500]" />
    ) : (
      <ArrowUp className="h-3 w-3 text-[#FF4500]" />
    );
  };

  return (
    <div className="min-h-screen bg-[#060411]">
      <Navbar />

      <main className="mx-auto max-w-[1400px] px-4 pt-24 pb-24 sm:px-6 lg:px-8">
        {/* ═══ HEADER ═══ */}
        <div className="mb-8 text-center relative">
          {/* Glow effects */}
          <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 h-[300px] w-[600px] rounded-full bg-[#7C3AED]/10 blur-[120px]" />
          <div className="pointer-events-none absolute -top-10 left-1/3 h-[200px] w-[400px] rounded-full bg-[#FF4500]/5 blur-[100px]" />

          <div className="relative">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF4500]/20 to-[#7C3AED]/20 border border-white/10">
              <Sparkles className="h-8 w-8 text-[#FF4500]" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
              Subreddit{" "}
              <span className="bg-gradient-to-r from-[#FF4500] to-[#7C3AED] bg-clip-text text-transparent">
                Picker
              </span>
            </h1>
            <p className="mt-2 text-white/40 max-w-xl mx-auto">
              Discover the perfect subreddits for your content. Filter by
              tags, sort by any metric, and find hidden gems with low
              competition and high engagement.
            </p>
            <div className="mt-3 flex items-center justify-center gap-2">
              <Badge className="bg-[#FF4500]/10 text-[#FF4500] border-[#FF4500]/20 text-xs">
                {totalSubs} Subreddits
              </Badge>
              <Badge className="bg-purple-500/10 text-purple-400 border-purple-500/20 text-xs">
                20 Content Tags
              </Badge>
              <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 text-xs">
                Real-Time Data
              </Badge>
            </div>
          </div>
        </div>

        {/* ═══ TAG CLOUD ═══ */}
        <div className="mb-6 rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-purple-400" />
              <h2 className="text-sm font-semibold text-white">
                Content Tags
              </h2>
              {selectedTags.length > 0 && (
                <Badge className="bg-[#FF4500]/10 text-[#FF4500] border-[#FF4500]/20 text-[10px]">
                  {selectedTags.length} active
                </Badge>
              )}
            </div>
            {selectedTags.length > 0 && (
              <button
                onClick={() => setSelectedTags([])}
                className="flex items-center gap-1 text-xs text-white/30 hover:text-white/60 transition-colors"
              >
                <X className="h-3 w-3" />
                Clear tags
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {ALL_TAGS.map((tag) => {
              const isActive = selectedTags.includes(tag);
              const count = SUBREDDIT_DATABASE.filter((s) =>
                s.tags.includes(tag)
              ).length;
              return (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={`group relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-all duration-200 border ${
                    isActive
                      ? "bg-gradient-to-r from-[#7C3AED]/30 to-[#FF4500]/20 text-white border-purple-500/40 shadow-[0_0_15px_rgba(124,58,237,0.2)]"
                      : "bg-white/[0.03] text-white/40 border-white/5 hover:bg-white/[0.06] hover:text-white/60 hover:border-white/10"
                  }`}
                >
                  <span className="text-xs">{getTagEmoji(tag)}</span>
                  <span>{tag}</span>
                  <span
                    className={`text-[10px] ml-0.5 ${isActive ? "text-purple-300/60" : "text-white/20"}`}
                  >
                    {count}
                  </span>
                  {isActive && (
                    <X className="h-3 w-3 ml-0.5 text-white/40 group-hover:text-white/70" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ═══ FILTERS BAR ═══ */}
        <div className="mb-4 rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/20" />
              <Input
                placeholder="Search subreddits..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white/[0.03] border-white/10 text-white pl-9 placeholder:text-white/20 focus:border-[#7C3AED]/50 focus:ring-[#7C3AED]/20"
              />
            </div>

            {/* Subscriber Range */}
            <div className="flex items-center gap-2">
              <Input
                placeholder="Min subs"
                value={minSubscribers}
                onChange={(e) => setMinSubscribers(e.target.value)}
                className="w-24 bg-white/[0.03] border-white/10 text-white text-xs placeholder:text-white/20 focus:border-[#7C3AED]/50"
              />
              <span className="text-white/20 text-xs">—</span>
              <Input
                placeholder="Max subs"
                value={maxSubscribers}
                onChange={(e) => setMaxSubscribers(e.target.value)}
                className="w-24 bg-white/[0.03] border-white/10 text-white text-xs placeholder:text-white/20 focus:border-[#7C3AED]/50"
              />
            </div>

            {/* Strictness Filter */}
            <Select
              value={strictnessFilter}
              onValueChange={setStrictnessFilter}
            >
              <SelectTrigger className="w-[140px] bg-white/[0.03] border-white/10 text-white/60 text-xs">
                <Shield className="h-3 w-3 mr-1" />
                <SelectValue placeholder="Mod strictness" />
              </SelectTrigger>
              <SelectContent className="bg-[#0d0a1f] border-white/10">
                <SelectItem value="all" className="text-white/60 text-xs">
                  All Strictness
                </SelectItem>
                <SelectItem value="Low" className="text-emerald-400 text-xs">
                  Low
                </SelectItem>
                <SelectItem value="Medium" className="text-yellow-400 text-xs">
                  Medium
                </SelectItem>
                <SelectItem value="High" className="text-orange-400 text-xs">
                  High
                </SelectItem>
                <SelectItem
                  value="Very High"
                  className="text-red-400 text-xs"
                >
                  Very High
                </SelectItem>
              </SelectContent>
            </Select>

            {/* Saturation Filter */}
            <Select
              value={saturationFilter}
              onValueChange={setSaturationFilter}
            >
              <SelectTrigger className="w-[130px] bg-white/[0.03] border-white/10 text-white/60 text-xs">
                <Eye className="h-3 w-3 mr-1" />
                <SelectValue placeholder="Saturation" />
              </SelectTrigger>
              <SelectContent className="bg-[#0d0a1f] border-white/10">
                <SelectItem value="all" className="text-white/60 text-xs">
                  All Saturation
                </SelectItem>
                <SelectItem value="Low" className="text-emerald-400 text-xs">
                  Low
                </SelectItem>
                <SelectItem value="Medium" className="text-yellow-400 text-xs">
                  Medium
                </SelectItem>
                <SelectItem value="High" className="text-red-400 text-xs">
                  High
                </SelectItem>
              </SelectContent>
            </Select>

            {/* Clear */}
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="text-white/30 hover:text-white/60 hover:bg-white/5 text-xs shrink-0"
              >
                <X className="h-3 w-3 mr-1" />
                Clear all
              </Button>
            )}
          </div>
        </div>

        {/* ═══ RESULTS COUNT ═══ */}
        <div className="mb-3 flex items-center justify-between px-1">
          <p className="text-sm text-white/30">
            <span className="text-[#FF4500] font-semibold">
              {filteredSubs.length}
            </span>{" "}
            subreddits
            {hasActiveFilters && (
              <span className="text-white/20">
                {" "}
                out of {totalSubs}
              </span>
            )}
          </p>
          {hasActiveFilters && selectedTags.length > 0 && (
            <div className="flex items-center gap-1 text-xs text-white/20">
              <span>Filtering by:</span>
              {selectedTags.map((tag) => (
                <Badge
                  key={tag}
                  className="bg-[#7C3AED]/15 text-purple-300/60 border-purple-500/20 text-[10px] px-1.5"
                >
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* ═══ TABLE ═══ */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-white/5 hover:bg-transparent">
                  <TableHead className="w-[220px]">
                    <button
                      onClick={() => handleSort("name")}
                      className="flex items-center gap-1 text-white/40 hover:text-white transition-colors text-xs"
                    >
                      Subreddit <SortIcon column="name" />
                    </button>
                  </TableHead>
                  <TableHead>
                    <button
                      onClick={() => handleSort("subscribers")}
                      className="flex items-center gap-1 text-white/40 hover:text-white transition-colors text-xs"
                    >
                      Subscribers <SortIcon column="subscribers" />
                    </button>
                  </TableHead>
                  <TableHead className="hidden sm:table-cell">
                    <button
                      onClick={() => handleSort("postsPerDay")}
                      className="flex items-center gap-1 text-white/40 hover:text-white transition-colors text-xs"
                    >
                      Posts/Day <SortIcon column="postsPerDay" />
                    </button>
                  </TableHead>
                  <TableHead>
                    <button
                      onClick={() => handleSort("avgUpvotes")}
                      className="flex items-center gap-1 text-white/40 hover:text-white transition-colors text-xs"
                    >
                      Avg ↑ <SortIcon column="avgUpvotes" />
                    </button>
                  </TableHead>
                  <TableHead className="hidden md:table-cell">
                    <button
                      onClick={() => handleSort("topPostScore")}
                      className="flex items-center gap-1 text-white/40 hover:text-white transition-colors text-xs"
                    >
                      Top Post <SortIcon column="topPostScore" />
                    </button>
                  </TableHead>
                  <TableHead className="hidden lg:table-cell">
                    <button
                      onClick={() => handleSort("uniquePosters30d")}
                      className="flex items-center gap-1 text-white/40 hover:text-white transition-colors text-xs"
                    >
                      Posters <SortIcon column="uniquePosters30d" />
                    </button>
                  </TableHead>
                  <TableHead>
                    <button
                      onClick={() => handleSort("modStrictness")}
                      className="flex items-center gap-1 text-white/40 hover:text-white transition-colors text-xs"
                    >
                      Mods <SortIcon column="modStrictness" />
                    </button>
                  </TableHead>
                  <TableHead className="hidden sm:table-cell">
                    <button
                      onClick={() => handleSort("removalRate")}
                      className="flex items-center gap-1 text-white/40 hover:text-white transition-colors text-xs"
                    >
                      Removal <SortIcon column="removalRate" />
                    </button>
                  </TableHead>
                  <TableHead>
                    <button
                      onClick={() => handleSort("saturation")}
                      className="flex items-center gap-1 text-white/40 hover:text-white transition-colors text-xs"
                    >
                      Saturation <SortIcon column="saturation" />
                    </button>
                  </TableHead>
                  <TableHead className="w-8" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSubs.map((sub) => {
                  const isExpanded = expandedRow === sub.name;
                  return (
                    <TableRow
                      key={sub.name}
                      className={`border-white/5 transition-colors cursor-pointer ${
                        isExpanded
                          ? "bg-white/[0.04]"
                          : "hover:bg-white/[0.02]"
                      }`}
                      onClick={() =>
                        setExpandedRow(isExpanded ? null : sub.name)
                      }
                    >
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#FF4500]/20 to-[#7C3AED]/20 text-[#FF4500] text-[10px] font-bold shrink-0">
                            r/
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-medium text-white truncate">
                                {sub.name}
                              </span>
                              {sub.isGatedOrDead && (
                                <AlertTriangle className="h-3 w-3 text-red-400 shrink-0" />
                              )}
                            </div>
                            <div className="flex gap-1 mt-0.5">
                              {sub.tags.slice(0, 3).map((tag) => (
                                <span
                                  key={tag}
                                  className="text-[9px] text-white/20"
                                >
                                  {getTagEmoji(tag)}
                                </span>
                              ))}
                              {sub.tags.length > 3 && (
                                <span className="text-[9px] text-white/15">
                                  +{sub.tags.length - 3}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="flex items-center gap-1 text-white/70 text-sm tabular-nums">
                          <Users className="h-3 w-3 text-white/20" />
                          {formatNumber(sub.subscribers)}
                        </span>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <span className="text-white/60 text-sm tabular-nums">
                          {sub.postsPerDay.toFixed(1)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="text-amber-400/80 text-sm tabular-nums font-medium">
                          {formatNumber(sub.avgUpvotes)}
                        </span>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <span className="text-white/50 text-sm tabular-nums">
                          {formatNumber(sub.topPostScore)}
                        </span>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <div className="flex items-center gap-1">
                          <span
                            className={`text-sm tabular-nums ${
                              sub.uniquePosters30d < 5
                                ? "text-red-400"
                                : sub.uniquePosters30d < 20
                                  ? "text-yellow-400"
                                  : "text-white/50"
                            }`}
                          >
                            {sub.uniquePosters30d}
                          </span>
                          {sub.isGatedOrDead && (
                            <Badge className="bg-red-500/10 text-red-400 border-red-500/20 text-[9px] px-1 py-0">
                              DEAD
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`text-[10px] py-0 px-1.5 ${strictnessColor(sub.modStrictness)}`}
                        >
                          {sub.modStrictness}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <span
                          className={`text-sm tabular-nums ${
                            sub.removalRate > 20
                              ? "text-red-400"
                              : sub.removalRate > 10
                                ? "text-yellow-400"
                                : "text-emerald-400"
                          }`}
                        >
                          {sub.removalRate}%
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`text-[10px] py-0 px-1.5 ${saturationColor(sub.saturation)}`}
                        >
                          {sub.saturation}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4 text-[#FF4500]" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-white/20" />
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
                {/* Expanded detail row */}
                {filteredSubs.map(
                  (sub) =>
                    expandedRow === sub.name && (
                      <TableRow
                        key={`${sub.name}-detail`}
                        className="border-white/5 bg-white/[0.02] hover:bg-white/[0.02]"
                      >
                        <TableCell colSpan={10} className="p-0">
                          <SubredditDetail sub={sub} />
                        </TableCell>
                      </TableRow>
                    )
                )}
                {filteredSubs.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={10}
                      className="text-center py-16"
                    >
                      <div className="flex flex-col items-center gap-3">
                        <div className="h-12 w-12 rounded-2xl bg-white/[0.03] flex items-center justify-center border border-white/5">
                          <Search className="h-5 w-5 text-white/20" />
                        </div>
                        <div>
                          <p className="text-white/40 text-sm font-medium">
                            No subreddits match your filters
                          </p>
                          <p className="text-white/20 text-xs mt-1">
                            Try removing some tags or adjusting your criteria
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={clearFilters}
                          className="text-[#FF4500]/60 hover:text-[#FF4500] hover:bg-[#FF4500]/10 text-xs mt-1"
                        >
                          Clear all filters
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* ═══ FOOTER NOTE ═══ */}
        <div className="mt-6 text-center">
          <p className="text-xs text-white/15">
            Data refreshed daily • {totalSubs} subreddits indexed •{" "}
            <span className="text-[#FF4500]/40">
              Full database of 25,000+ coming soon
            </span>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
