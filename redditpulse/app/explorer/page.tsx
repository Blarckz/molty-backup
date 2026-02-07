"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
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
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Compass,
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Users,
  Eye,
  Shield,
  ChevronRight,
} from "lucide-react";
import Footer from "@/app/components/Footer";

// ========== Mock Data ==========
interface MockSubreddit {
  name: string;
  subscribers: number;
  activeUsers: number;
  isNsfw: boolean;
  postsPerDay: number;
  avgScore: number;
  modStrictness: "Low" | "Medium" | "High" | "Very High";
  modStrictnessScore: number;
  requirements: string;
}

const MOCK_SUBREDDITS: MockSubreddit[] = [
  { name: "gonewild", subscribers: 3_420_000, activeUsers: 12_500, isNsfw: true, postsPerDay: 385.2, avgScore: 287, modStrictness: "High", modStrictnessScore: 0.8, requirements: "Verification required for [F] tag" },
  { name: "RealGirls", subscribers: 2_100_000, activeUsers: 8_200, isNsfw: true, postsPerDay: 142.5, avgScore: 452, modStrictness: "Medium", modStrictnessScore: 0.5, requirements: "Must be amateur, no watermarks" },
  { name: "nsfw", subscribers: 2_850_000, activeUsers: 9_100, isNsfw: true, postsPerDay: 210.3, avgScore: 195, modStrictness: "Low", modStrictnessScore: 0.2, requirements: "None specific" },
  { name: "TittyDrop", subscribers: 1_980_000, activeUsers: 7_400, isNsfw: true, postsPerDay: 98.7, avgScore: 523, modStrictness: "Medium", modStrictnessScore: 0.5, requirements: "Must be a drop/reveal, GIF/video only" },
  { name: "ass", subscribers: 2_450_000, activeUsers: 6_800, isNsfw: true, postsPerDay: 175.4, avgScore: 312, modStrictness: "Low", modStrictnessScore: 0.2, requirements: "None specific" },
  { name: "bodyperfection", subscribers: 890_000, activeUsers: 3_200, isNsfw: true, postsPerDay: 45.3, avgScore: 687, modStrictness: "Very High", modStrictnessScore: 0.9, requirements: "High quality only, strict rule enforcement" },
  { name: "Nudes", subscribers: 1_560_000, activeUsers: 5_100, isNsfw: true, postsPerDay: 132.8, avgScore: 243, modStrictness: "Low", modStrictnessScore: 0.2, requirements: "Must be nudes" },
  { name: "amateur", subscribers: 1_240_000, activeUsers: 4_300, isNsfw: true, postsPerDay: 87.4, avgScore: 198, modStrictness: "Medium", modStrictnessScore: 0.5, requirements: "Amateur content only, no pros" },
  { name: "petitegonewild", subscribers: 1_100_000, activeUsers: 3_800, isNsfw: true, postsPerDay: 62.1, avgScore: 378, modStrictness: "High", modStrictnessScore: 0.8, requirements: "Petite body type, verification available" },
  { name: "BustyPetite", subscribers: 1_670_000, activeUsers: 5_900, isNsfw: true, postsPerDay: 78.5, avgScore: 445, modStrictness: "Medium", modStrictnessScore: 0.5, requirements: "Must fit both criteria" },
  { name: "GoneWildCouples", subscribers: 620_000, activeUsers: 2_100, isNsfw: true, postsPerDay: 34.2, avgScore: 312, modStrictness: "High", modStrictnessScore: 0.8, requirements: "Couples only, verification required" },
  { name: "OnOff", subscribers: 1_890_000, activeUsers: 6_200, isNsfw: true, postsPerDay: 95.6, avgScore: 567, modStrictness: "Medium", modStrictnessScore: 0.5, requirements: "Must show clothed and unclothed" },
  { name: "AsianHotties", subscribers: 780_000, activeUsers: 2_800, isNsfw: true, postsPerDay: 52.3, avgScore: 289, modStrictness: "Medium", modStrictnessScore: 0.5, requirements: "Asian ethnicity" },
  { name: "curvy", subscribers: 1_340_000, activeUsers: 4_500, isNsfw: true, postsPerDay: 88.9, avgScore: 267, modStrictness: "Low", modStrictnessScore: 0.2, requirements: "Curvy body type" },
  { name: "GodPussy", subscribers: 1_450_000, activeUsers: 4_900, isNsfw: true, postsPerDay: 56.7, avgScore: 534, modStrictness: "Very High", modStrictnessScore: 0.9, requirements: "High quality, strict aesthetic standards" },
  { name: "collegesluts", subscribers: 1_120_000, activeUsers: 3_600, isNsfw: true, postsPerDay: 72.1, avgScore: 321, modStrictness: "Low", modStrictnessScore: 0.2, requirements: "College-age theme" },
  { name: "BreedingMaterial", subscribers: 950_000, activeUsers: 3_100, isNsfw: true, postsPerDay: 68.2, avgScore: 345, modStrictness: "Low", modStrictnessScore: 0.2, requirements: "Breeding-themed content" },
  { name: "Stacked", subscribers: 720_000, activeUsers: 2_400, isNsfw: true, postsPerDay: 41.5, avgScore: 412, modStrictness: "Medium", modStrictnessScore: 0.5, requirements: "Must be stacked/busty" },
  { name: "LegalTeens", subscribers: 1_380_000, activeUsers: 4_700, isNsfw: true, postsPerDay: 82.3, avgScore: 298, modStrictness: "High", modStrictnessScore: 0.8, requirements: "Must be 18+, ID verification available" },
  { name: "SlimThick", subscribers: 680_000, activeUsers: 2_200, isNsfw: true, postsPerDay: 37.8, avgScore: 378, modStrictness: "Medium", modStrictnessScore: 0.5, requirements: "Slim waist, thick assets" },
  { name: "AskReddit", subscribers: 47_000_000, activeUsers: 124_000, isNsfw: false, postsPerDay: 12_430, avgScore: 87, modStrictness: "High", modStrictnessScore: 0.8, requirements: "Open-ended questions only" },
  { name: "pics", subscribers: 30_200_000, activeUsers: 45_000, isNsfw: false, postsPerDay: 2_340, avgScore: 234, modStrictness: "Medium", modStrictnessScore: 0.5, requirements: "No screenshots, original titles" },
];

type SortKey = "subscribers" | "postsPerDay" | "avgScore" | "activeUsers";
type SortDir = "asc" | "desc";

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return n.toString();
}

function strictnessColor(level: string): string {
  switch (level) {
    case "Low": return "text-green-400 border-green-500/30";
    case "Medium": return "text-yellow-400 border-yellow-500/30";
    case "High": return "text-orange-400 border-orange-500/30";
    case "Very High": return "text-red-400 border-red-500/30";
    default: return "text-zinc-400 border-zinc-500/30";
  }
}

export default function ExplorerPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [nsfwOnly, setNsfwOnly] = useState(true);
  const [sortKey, setSortKey] = useState<SortKey>("subscribers");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(sortDir === "desc" ? "asc" : "desc");
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const SortIcon = ({ column }: { column: SortKey }) => {
    if (sortKey !== column) return <ArrowUpDown className="h-3 w-3 opacity-40" />;
    return sortDir === "desc" ? (
      <ArrowDown className="h-3 w-3 text-[#FF4500]" />
    ) : (
      <ArrowUp className="h-3 w-3 text-[#FF4500]" />
    );
  };

  const filteredSubs = useMemo(() => {
    let subs = [...MOCK_SUBREDDITS];

    // NSFW filter
    if (nsfwOnly) {
      subs = subs.filter((s) => s.isNsfw);
    }

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      subs = subs.filter((s) => s.name.toLowerCase().includes(q));
    }

    // Sort
    subs.sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      return sortDir === "desc" ? (bVal as number) - (aVal as number) : (aVal as number) - (bVal as number);
    });

    return subs;
  }, [searchQuery, nsfwOnly, sortKey, sortDir]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 pt-24 pb-24 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF4500]/20 to-[#7C3AED]/20 border border-white/10">
            <Compass className="h-8 w-8 text-[#06B6D4]" />
          </div>
          <h1 className="text-3xl font-bold text-white">Subreddit Explorer</h1>
          <p className="mt-2 text-zinc-400">
            Browse and research subreddits — find the best communities for your content
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-6 border-white/10 bg-white/5 backdrop-blur-sm">
          <CardContent className="pt-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                <Input
                  placeholder="Search subreddits..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-white/5 border-white/10 text-white pl-9 placeholder:text-zinc-600"
                />
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Switch
                    id="nsfw-toggle"
                    checked={nsfwOnly}
                    onCheckedChange={setNsfwOnly}
                  />
                  <Label htmlFor="nsfw-toggle" className="text-sm text-zinc-400 cursor-pointer">
                    NSFW Only
                  </Label>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results count */}
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm text-zinc-500">
            {filteredSubs.length} subreddits found
          </p>
          <Badge variant="outline" className="border-yellow-500/30 text-yellow-400 text-xs">
            Sample data — full database coming soon
          </Badge>
        </div>

        {/* Table */}
        <Card className="border-white/10 bg-white/5 backdrop-blur-sm overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-white/10 hover:bg-transparent">
                  <TableHead className="text-zinc-400">Name</TableHead>
                  <TableHead>
                    <button
                      onClick={() => handleSort("subscribers")}
                      className="flex items-center gap-1 text-zinc-400 hover:text-white transition-colors"
                    >
                      Subscribers <SortIcon column="subscribers" />
                    </button>
                  </TableHead>
                  <TableHead>
                    <button
                      onClick={() => handleSort("activeUsers")}
                      className="flex items-center gap-1 text-zinc-400 hover:text-white transition-colors"
                    >
                      Active <SortIcon column="activeUsers" />
                    </button>
                  </TableHead>
                  <TableHead className="text-zinc-400 hidden sm:table-cell">NSFW</TableHead>
                  <TableHead>
                    <button
                      onClick={() => handleSort("postsPerDay")}
                      className="flex items-center gap-1 text-zinc-400 hover:text-white transition-colors"
                    >
                      Posts/Day <SortIcon column="postsPerDay" />
                    </button>
                  </TableHead>
                  <TableHead>
                    <button
                      onClick={() => handleSort("avgScore")}
                      className="flex items-center gap-1 text-zinc-400 hover:text-white transition-colors"
                    >
                      Avg Score <SortIcon column="avgScore" />
                    </button>
                  </TableHead>
                  <TableHead className="text-zinc-400 hidden md:table-cell">Mod Strictness</TableHead>
                  <TableHead className="text-zinc-400 hidden lg:table-cell">Requirements</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSubs.map((sub) => (
                  <TableRow
                    key={sub.name}
                    className="border-white/5 hover:bg-white/[0.03] transition-colors"
                  >
                    <TableCell>
                      <Link
                        href={`/explorer/${sub.name}`}
                        className="flex items-center gap-2 text-white font-medium hover:text-[#FF4500] transition-colors"
                      >
                        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#FF4500]/20 text-[#FF4500] text-xs font-bold flex-shrink-0">
                          r/
                        </div>
                        {sub.name}
                      </Link>
                    </TableCell>
                    <TableCell className="text-zinc-300">
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3 text-zinc-500" />
                        {formatNumber(sub.subscribers)}
                      </span>
                    </TableCell>
                    <TableCell className="text-zinc-300">
                      <span className="flex items-center gap-1">
                        <Eye className="h-3 w-3 text-green-500" />
                        {formatNumber(sub.activeUsers)}
                      </span>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      {sub.isNsfw ? (
                        <Badge variant="destructive" className="text-xs px-1.5 py-0">
                          NSFW
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-xs border-zinc-500/30 text-zinc-500 px-1.5 py-0">
                          SFW
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-zinc-300 tabular-nums">
                      {sub.postsPerDay.toFixed(1)}
                    </TableCell>
                    <TableCell className="text-zinc-300 tabular-nums">
                      {sub.avgScore}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Badge
                        variant="outline"
                        className={`text-xs ${strictnessColor(sub.modStrictness)}`}
                      >
                        <Shield className="h-3 w-3 mr-1" />
                        {sub.modStrictness}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-xs text-zinc-500 max-w-[200px] truncate">
                      {sub.requirements}
                    </TableCell>
                    <TableCell>
                      <Link href={`/explorer/${sub.name}`}>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          className="text-zinc-500 hover:text-white"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredSubs.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={9}
                      className="text-center text-zinc-500 py-12"
                    >
                      No subreddits found matching your criteria
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
