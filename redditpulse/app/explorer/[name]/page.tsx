"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/app/components/Navbar";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  Eye,
  Shield,
  Clock,
  ArrowLeft,
  TrendingUp,
  FileText,
  MessageSquare,
  AlertTriangle,
  CheckCircle,
  XCircle,
} from "lucide-react";
import Footer from "@/app/components/Footer";

// ========== Mock data for detail pages ==========
interface SubredditDetail {
  name: string;
  title: string;
  description: string;
  subscribers: number;
  activeUsers: number;
  isNsfw: boolean;
  postsPerDay: number;
  avgScore: number;
  modStrictness: "Low" | "Medium" | "High" | "Very High";
  modStrictnessScore: number;
  requirements: string;
  rules: Array<{ shortName: string; description: string }>;
  postingRequirements: {
    minKarma: number | null;
    minAgeDays: number | null;
    verificationRequired: boolean;
    flairRequired: boolean;
    titleFormat: string | null;
  };
  bestPostingHours: number[];
  recentTopPosts: Array<{
    title: string;
    score: number;
    comments: number;
    age: string;
  }>;
}

function getMockDetail(name: string): SubredditDetail {
  // Return realistic mock data based on sub name
  const defaults: SubredditDetail = {
    name,
    title: `r/${name}`,
    description: `Welcome to r/${name}! A community for sharing and discussing content.`,
    subscribers: 1_500_000,
    activeUsers: 5_200,
    isNsfw: true,
    postsPerDay: 87.4,
    avgScore: 312,
    modStrictness: "Medium",
    modStrictnessScore: 0.5,
    requirements: "Standard posting rules apply",
    rules: [
      { shortName: "Be Respectful", description: "Treat all users with respect. No harassment, bullying, or hate speech." },
      { shortName: "Original Content Only", description: "All posts must be original content. No reposts or stolen content." },
      { shortName: "Proper Titles", description: "Titles must include appropriate tags. Follow the title format guide." },
      { shortName: "No Spam", description: "No spam, self-promotion, or excessive posting. Max 3 posts per day." },
      { shortName: "Verification", description: "Creators may be asked to verify. See wiki for verification process." },
    ],
    postingRequirements: {
      minKarma: 100,
      minAgeDays: 14,
      verificationRequired: false,
      flairRequired: true,
      titleFormat: "[Gender] Title here",
    },
    bestPostingHours: [9, 10, 11, 20, 21, 22, 23],
    recentTopPosts: [
      { title: "First time posting here!", score: 3_421, comments: 287, age: "2h" },
      { title: "Sunday Funday 🌞", score: 2_847, comments: 198, age: "5h" },
      { title: "New here, hope you like 💕", score: 2_103, comments: 156, age: "8h" },
      { title: "Mirror selfie energy", score: 1_892, comments: 134, age: "12h" },
      { title: "Good morning Reddit!", score: 1_654, comments: 112, age: "18h" },
    ],
  };

  // Customize for known subs
  if (name === "gonewild") {
    defaults.subscribers = 3_420_000;
    defaults.activeUsers = 12_500;
    defaults.postsPerDay = 385.2;
    defaults.avgScore = 287;
    defaults.modStrictness = "High";
    defaults.modStrictnessScore = 0.8;
    defaults.description = "A place for open and honest nudity in all forms. Verification available for extra credibility.";
    defaults.postingRequirements.verificationRequired = false;
    defaults.postingRequirements.titleFormat = "[F], [M], [NB], or combo tags required";
    defaults.postingRequirements.minKarma = null;
    defaults.postingRequirements.minAgeDays = 0;
  } else if (name === "bodyperfection" || name === "GodPussy") {
    defaults.modStrictness = "Very High";
    defaults.modStrictnessScore = 0.9;
    defaults.requirements = "High quality only, strict aesthetic standards";
  }

  return defaults;
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return n.toString();
}

function strictnessColor(level: string): string {
  switch (level) {
    case "Low": return "text-green-400 border-green-500/30 bg-green-500/10";
    case "Medium": return "text-yellow-400 border-yellow-500/30 bg-yellow-500/10";
    case "High": return "text-orange-400 border-orange-500/30 bg-orange-500/10";
    case "Very High": return "text-red-400 border-red-500/30 bg-red-500/10";
    default: return "text-zinc-400 border-zinc-500/30 bg-zinc-500/10";
  }
}

export default function SubredditDetailPage() {
  const params = useParams();
  const name = params.name as string;
  const sub = getMockDetail(name);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 pt-24 pb-24 sm:px-6 lg:px-8">
        {/* Back link */}
        <Link
          href="/explorer"
          className="inline-flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explorer
        </Link>

        {/* Header */}
        <div className="flex items-start gap-4 mb-8">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FF4500]/20 text-[#FF4500] text-lg font-bold flex-shrink-0">
            r/
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-white">r/{sub.name}</h1>
              {sub.isNsfw && (
                <Badge variant="destructive" className="text-xs">NSFW</Badge>
              )}
              <Badge
                variant="outline"
                className={`text-xs ${strictnessColor(sub.modStrictness)}`}
              >
                <Shield className="h-3 w-3 mr-1" />
                {sub.modStrictness} Moderation
              </Badge>
            </div>
            <p className="mt-1 text-zinc-400 text-sm">{sub.description}</p>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 gap-3 mb-6 sm:grid-cols-5">
          <Card className="border-white/10 bg-white/5">
            <CardContent className="p-4 text-center">
              <Users className="mx-auto h-5 w-5 text-[#FF4500] mb-1" />
              <p className="text-xl font-bold text-white">{formatNumber(sub.subscribers)}</p>
              <p className="text-xs text-zinc-500">Subscribers</p>
            </CardContent>
          </Card>
          <Card className="border-white/10 bg-white/5">
            <CardContent className="p-4 text-center">
              <Eye className="mx-auto h-5 w-5 text-green-400 mb-1" />
              <p className="text-xl font-bold text-white">{formatNumber(sub.activeUsers)}</p>
              <p className="text-xs text-zinc-500">Online Now</p>
            </CardContent>
          </Card>
          <Card className="border-white/10 bg-white/5">
            <CardContent className="p-4 text-center">
              <FileText className="mx-auto h-5 w-5 text-[#7C3AED] mb-1" />
              <p className="text-xl font-bold text-white">{sub.postsPerDay.toFixed(0)}</p>
              <p className="text-xs text-zinc-500">Posts/Day</p>
            </CardContent>
          </Card>
          <Card className="border-white/10 bg-white/5">
            <CardContent className="p-4 text-center">
              <TrendingUp className="mx-auto h-5 w-5 text-[#F59E0B] mb-1" />
              <p className="text-xl font-bold text-white">{sub.avgScore}</p>
              <p className="text-xs text-zinc-500">Avg Score</p>
            </CardContent>
          </Card>
          <Card className="border-white/10 bg-white/5 col-span-2 sm:col-span-1">
            <CardContent className="p-4 text-center">
              <Shield className="mx-auto h-5 w-5 text-orange-400 mb-1" />
              <p className="text-xl font-bold text-white">{(sub.modStrictnessScore * 10).toFixed(0)}/10</p>
              <p className="text-xs text-zinc-500">Strictness</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Posting Requirements */}
          <Card className="border-white/10 bg-white/5 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white text-base flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
                Posting Requirements
              </CardTitle>
              <CardDescription>What you need to post here</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <RequirementRow
                  label="Minimum Karma"
                  value={sub.postingRequirements.minKarma !== null ? `${sub.postingRequirements.minKarma} karma` : "None"}
                  met={sub.postingRequirements.minKarma === null}
                />
                <RequirementRow
                  label="Minimum Account Age"
                  value={sub.postingRequirements.minAgeDays ? `${sub.postingRequirements.minAgeDays} days` : "None"}
                  met={!sub.postingRequirements.minAgeDays}
                />
                <RequirementRow
                  label="Verification Required"
                  value={sub.postingRequirements.verificationRequired ? "Yes" : "No"}
                  met={!sub.postingRequirements.verificationRequired}
                />
                <RequirementRow
                  label="Flair Required"
                  value={sub.postingRequirements.flairRequired ? "Yes" : "No"}
                  met={!sub.postingRequirements.flairRequired}
                />
                {sub.postingRequirements.titleFormat && (
                  <div className="rounded-lg bg-white/[0.03] border border-white/5 p-3">
                    <p className="text-xs text-zinc-500 mb-1">Title Format</p>
                    <code className="text-sm text-[#FF4500]">{sub.postingRequirements.titleFormat}</code>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Rules */}
          <Card className="border-white/10 bg-white/5 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white text-base flex items-center gap-2">
                <Shield className="h-4 w-4 text-[#7C3AED]" />
                Rules ({sub.rules.length})
              </CardTitle>
              <CardDescription>Community rules and guidelines</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {sub.rules.map((rule, i) => (
                  <div key={i} className="rounded-lg bg-white/[0.03] border border-white/5 p-3">
                    <p className="text-sm font-medium text-white">
                      <span className="text-[#FF4500] mr-1.5">#{i + 1}</span>
                      {rule.shortName}
                    </p>
                    <p className="text-xs text-zinc-500 mt-1">{rule.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Best Posting Times */}
          <Card className="border-white/10 bg-white/5 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white text-base flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#06B6D4]" />
                Best Posting Times
              </CardTitle>
              <CardDescription>Hours with highest engagement (UTC)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-1">
                {Array.from({ length: 24 }, (_, h) => {
                  const isBest = sub.bestPostingHours.includes(h);
                  return (
                    <div
                      key={h}
                      className={`flex h-10 w-10 items-center justify-center rounded-lg text-xs font-medium transition-colors ${
                        isBest
                          ? "bg-[#FF4500]/20 text-[#FF4500] border border-[#FF4500]/30"
                          : "bg-white/[0.03] text-zinc-600 border border-white/5"
                      }`}
                      title={`${h}:00 UTC${isBest ? " — Best time!" : ""}`}
                    >
                      {h}
                    </div>
                  );
                })}
              </div>
              <p className="mt-3 text-xs text-zinc-500">
                🔥 Best hours: {sub.bestPostingHours.map(h => `${h}:00`).join(", ")} UTC
              </p>
            </CardContent>
          </Card>

          {/* Recent Top Posts */}
          <Card className="border-white/10 bg-white/5 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white text-base flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[#F59E0B]" />
                Recent Top Posts
              </CardTitle>
              <CardDescription>Trending content right now</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {sub.recentTopPosts.map((post, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 rounded-lg bg-white/[0.03] border border-white/5 p-3"
                  >
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded bg-[#FF4500]/20 text-[#FF4500] text-xs font-bold">
                      {formatNumber(post.score)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white truncate">{post.title}</p>
                      <div className="flex items-center gap-2 text-xs text-zinc-500 mt-0.5">
                        <span className="flex items-center gap-0.5">
                          <MessageSquare className="h-3 w-3" />
                          {post.comments}
                        </span>
                        <span>{post.age} ago</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Mock data notice */}
        <div className="mt-6 text-center">
          <Badge variant="outline" className="border-yellow-500/30 text-yellow-400 text-xs">
            ⚠️ Sample data — real subreddit data will be populated by our seeder
          </Badge>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function RequirementRow({
  label,
  value,
  met,
}: {
  label: string;
  value: string;
  met: boolean;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-white/[0.03] border border-white/5 p-3">
      <div>
        <p className="text-sm text-white">{label}</p>
        <p className="text-xs text-zinc-500">{value}</p>
      </div>
      {met ? (
        <CheckCircle className="h-5 w-5 text-green-400 flex-shrink-0" />
      ) : (
        <XCircle className="h-5 w-5 text-yellow-500 flex-shrink-0" />
      )}
    </div>
  );
}
