"use client";

import { useState } from "react";
import Navbar from "@/app/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, ShieldCheck, ShieldAlert, ShieldX, Loader2, Calendar, Award } from "lucide-react";
import Footer from "@/app/components/Footer";

interface ShadowbanResult {
  status: "active" | "shadowbanned" | "suspended" | "not_found" | "error";
  username: string;
  data?: {
    name: string;
    linkKarma?: number;
    commentKarma?: number;
    totalKarma?: number;
    created?: string;
    isVerified?: boolean;
    hasVerifiedEmail?: boolean;
    isSuspended?: boolean;
    iconUrl?: string | null;
  };
  error?: string;
  mock?: boolean;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

function accountAge(iso: string): string {
  const created = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - created.getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (days < 30) return `${days} days`;
  if (days < 365) return `${Math.floor(days / 30)} months`;
  const years = Math.floor(days / 365);
  const months = Math.floor((days % 365) / 30);
  return months > 0 ? `${years}y ${months}mo` : `${years} years`;
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return n.toString();
}

export default function ShadowbanCheckerPage() {
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ShadowbanResult | null>(null);

  const handleCheck = async () => {
    const clean = username.trim().replace(/^u\//, "");
    if (!clean) return;

    setLoading(true);
    setResult(null);

    try {
      const res = await fetch(`/api/reddit/shadowban?username=${encodeURIComponent(clean)}`);
      const data = await res.json();
      setResult(data);
    } catch {
      setResult({
        status: "error",
        username: clean,
        error: "Failed to connect to the server",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 pt-24 pb-24 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF4500]/20 to-[#7C3AED]/20 border border-white/10">
            <Shield className="h-8 w-8 text-[#FF4500]" />
          </div>
          <h1 className="text-3xl font-bold text-white">Shadowban Checker</h1>
          <p className="mt-2 text-zinc-400">
            Check if a Reddit account is shadowbanned, suspended, or active
          </p>
        </div>

        {/* Search */}
        <Card className="border-white/10 bg-white/5 backdrop-blur-sm">
          <CardContent className="pt-6">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 text-sm">u/</span>
                <Input
                  placeholder="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleCheck()}
                  className="bg-white/5 border-white/10 text-white pl-8 placeholder:text-zinc-600"
                />
              </div>
              <Button
                onClick={handleCheck}
                disabled={loading || !username.trim()}
                className="bg-[#FF4500] hover:bg-[#FF4500]/80 text-white min-w-[140px]"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Checking...
                  </>
                ) : (
                  <>
                    <Shield className="h-4 w-4" />
                    Check Status
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Result */}
        {result && (
          <div className="mt-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {result.status === "active" && result.data && (
              <Card className="border-green-500/30 bg-green-500/5 backdrop-blur-sm">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-500/20">
                      <ShieldCheck className="h-6 w-6 text-green-400" />
                    </div>
                    <div>
                      <CardTitle className="text-green-400">✅ Account is Active</CardTitle>
                      <CardDescription className="text-green-400/60">
                        u/{result.data.name} is not shadowbanned or suspended
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <div className="rounded-lg bg-white/5 p-3 text-center border border-white/5">
                      <Award className="mx-auto h-5 w-5 text-[#FF4500] mb-1" />
                      <p className="text-lg font-bold text-white">{formatNumber(result.data.totalKarma ?? 0)}</p>
                      <p className="text-xs text-zinc-500">Total Karma</p>
                    </div>
                    <div className="rounded-lg bg-white/5 p-3 text-center border border-white/5">
                      <p className="text-lg font-bold text-white">{formatNumber(result.data.linkKarma ?? 0)}</p>
                      <p className="text-xs text-zinc-500">Post Karma</p>
                    </div>
                    <div className="rounded-lg bg-white/5 p-3 text-center border border-white/5">
                      <p className="text-lg font-bold text-white">{formatNumber(result.data.commentKarma ?? 0)}</p>
                      <p className="text-xs text-zinc-500">Comment Karma</p>
                    </div>
                    <div className="rounded-lg bg-white/5 p-3 text-center border border-white/5">
                      <Calendar className="mx-auto h-5 w-5 text-[#7C3AED] mb-1" />
                      <p className="text-lg font-bold text-white">
                        {result.data.created ? accountAge(result.data.created) : "N/A"}
                      </p>
                      <p className="text-xs text-zinc-500">Account Age</p>
                    </div>
                  </div>
                  {result.data.created && (
                    <p className="mt-3 text-center text-sm text-zinc-500">
                      Created {formatDate(result.data.created)}
                      {result.data.hasVerifiedEmail && (
                        <Badge variant="outline" className="ml-2 border-green-500/30 text-green-400 text-xs">
                          Email Verified
                        </Badge>
                      )}
                    </p>
                  )}
                  {result.mock && (
                    <p className="mt-2 text-center text-xs text-zinc-600">
                      ⚠️ Mock data — Reddit API not configured
                    </p>
                  )}
                </CardContent>
              </Card>
            )}

            {result.status === "shadowbanned" && (
              <Card className="border-yellow-500/30 bg-yellow-500/5 backdrop-blur-sm">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-500/20">
                      <ShieldAlert className="h-6 w-6 text-yellow-400" />
                    </div>
                    <div>
                      <CardTitle className="text-yellow-400">⚠️ Account is Shadowbanned</CardTitle>
                      <CardDescription className="text-yellow-400/60">
                        u/{result.username} appears to be shadowbanned by Reddit
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg bg-yellow-500/10 border border-yellow-500/20 p-4">
                    <p className="text-sm text-yellow-300">
                      <strong>What does this mean?</strong> A shadowban means your posts and comments are
                      invisible to everyone except you. Reddit shows no indication that you&apos;re banned.
                    </p>
                    <ul className="mt-2 space-y-1 text-sm text-yellow-300/80">
                      <li>• Your posts won&apos;t appear in any subreddit feeds</li>
                      <li>• Your comments won&apos;t be visible to other users</li>
                      <li>• Visit <a href="https://www.reddit.com/appeals" target="_blank" rel="noopener noreferrer" className="underline text-yellow-300">reddit.com/appeals</a> to appeal</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            )}

            {result.status === "suspended" && (
              <Card className="border-red-500/30 bg-red-500/5 backdrop-blur-sm">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/20">
                      <ShieldX className="h-6 w-6 text-red-400" />
                    </div>
                    <div>
                      <CardTitle className="text-red-400">❌ Account is Suspended</CardTitle>
                      <CardDescription className="text-red-400/60">
                        u/{result.username} has been suspended by Reddit
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-4">
                    <p className="text-sm text-red-300">
                      This account has been suspended by Reddit administrators. Suspended accounts
                      cannot post, comment, or vote. The user profile shows a suspended notice.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {result.status === "error" && (
              <Card className="border-red-500/30 bg-red-500/5 backdrop-blur-sm">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/20">
                      <ShieldX className="h-6 w-6 text-red-400" />
                    </div>
                    <div>
                      <CardTitle className="text-red-400">Error</CardTitle>
                      <CardDescription className="text-red-400/60">
                        {result.error || "Something went wrong"}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            )}
          </div>
        )}

        {/* Info */}
        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <ShieldCheck className="h-6 w-6 text-green-400 mb-2" />
            <h3 className="font-semibold text-white text-sm">Active</h3>
            <p className="text-xs text-zinc-500 mt-1">Account is working normally. Posts and comments are visible.</p>
          </div>
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <ShieldAlert className="h-6 w-6 text-yellow-400 mb-2" />
            <h3 className="font-semibold text-white text-sm">Shadowbanned</h3>
            <p className="text-xs text-zinc-500 mt-1">Posts invisible to others. User doesn&apos;t know they&apos;re banned.</p>
          </div>
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <ShieldX className="h-6 w-6 text-red-400 mb-2" />
            <h3 className="font-semibold text-white text-sm">Suspended</h3>
            <p className="text-xs text-zinc-500 mt-1">Account fully suspended by Reddit admins. Profile shows notice.</p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
