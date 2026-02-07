import { NextRequest, NextResponse } from "next/server";
import { getRedditClient } from "@/lib/reddit/client";
import { getCookieClient, type CookiePost, type RemovedPost, type ShadowbanStatus } from "@/lib/reddit/cookie-client";
import { getRedgifsRealClient } from "@/lib/redgifs/real-client";

// ============ RATE LIMITING ============
const rateLimits = new Map<string, number[]>();
const RATE_LIMIT_FREE = 5; // per hour
const RATE_LIMIT_PAID = 50; // per hour

function checkRateLimit(ip: string, isPaid: boolean): boolean {
  const now = Date.now();
  const hourAgo = now - 3600000;
  const requests = (rateLimits.get(ip) || []).filter(t => t > hourAgo);
  const limit = isPaid ? RATE_LIMIT_PAID : RATE_LIMIT_FREE;
  if (requests.length >= limit) return false;
  requests.push(now);
  rateLimits.set(ip, requests);
  return true;
}

// Simple in-memory cache: username -> { data, timestamp }
const scanCache = new Map<string, { data: ScanResult; timestamp: number }>();
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

interface SubredditBreakdown {
  subreddit: string;
  postCount: number;
  commentCount: number;
  totalScore: number;
  avgScore: number;
}

interface ActivityHeatmap {
  day: number; // 0-6 (Sun-Sat)
  hour: number; // 0-23
  count: number;
}

interface TopPost {
  id: string;
  subreddit: string;
  title: string;
  score: number;
  numComments: number;
  url: string;
  createdUtc: string;
  permalink: string;
  isNsfw: boolean;
}

interface RedgifsStats {
  totalViews: number;
  totalLikes: number;
  gifCount: number;
  topGifs: Array<{
    id: string;
    views: number;
    likes: number;
    tags: string[];
  }>;
}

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
  subredditBreakdown: SubredditBreakdown[];
  activityHeatmap: ActivityHeatmap[];
  topPosts: TopPost[];
  redgifsStats: RedgifsStats | null;
  // NEW fields
  removedPosts: RemovedPost[];
  removalRate: number;
  removalByReason: Record<string, number>;
  shadowbanStatus: ShadowbanStatus;
  rtsScore: number;
  percentileRank: number;
  redgifsViews: number;
  scannedAt: string;
}

// ============ RTS SCORE COMPUTATION ============

/**
 * Reddit Trustworthiness Score (RTS) — 0 to 1000
 * 
 * Components:
 * - Karma (20%): normalized karma score
 * - Account Age (10%): older = more trusted
 * - Post Frequency (15%): consistent posting
 * - Removal Rate Inverse (25%): fewer removals = better
 * - Average Post Score (15%): engagement quality
 * - Subreddit Diversity (15%): posting across many subs
 */
function computeRtsScore(params: {
  totalKarma: number;
  accountAgeDays: number;
  postsPerDay: number;
  removalRate: number;
  avgPostScore: number;
  uniqueSubreddits: number;
}): number {
  const { totalKarma, accountAgeDays, postsPerDay, removalRate, avgPostScore, uniqueSubreddits } = params;

  // Karma score: 0-200 (20%)
  // 100k+ karma = max score
  const karmaScore = Math.min(200, (totalKarma / 100000) * 200);

  // Age score: 0-100 (10%)
  // 2+ years = max score
  const ageScore = Math.min(100, (accountAgeDays / 730) * 100);

  // Post frequency: 0-150 (15%)
  // 0.3-2 posts/day is ideal for NSFW creators
  let freqScore = 0;
  if (postsPerDay >= 0.1 && postsPerDay <= 5) {
    // Peak at ~0.5-1 posts/day
    if (postsPerDay <= 1) {
      freqScore = (postsPerDay / 1) * 150;
    } else if (postsPerDay <= 3) {
      freqScore = 150; // Sweet spot
    } else {
      freqScore = Math.max(50, 150 - (postsPerDay - 3) * 25); // Penalize spam
    }
  }
  freqScore = Math.min(150, freqScore);

  // Removal rate inverse: 0-250 (25%) — this is the biggest factor
  // 0% removed = perfect score, 50%+ = terrible
  const removalScore = Math.max(0, 250 * (1 - (removalRate / 50)));

  // Average post score: 0-150 (15%)
  // 500+ avg = great engagement
  const avgScoreNormalized = Math.min(150, (avgPostScore / 500) * 150);

  // Subreddit diversity: 0-150 (15%)
  // 10+ unique subs = good diversity
  const diversityScore = Math.min(150, (uniqueSubreddits / 10) * 150);

  const total = Math.round(karmaScore + ageScore + freqScore + removalScore + avgScoreNormalized + diversityScore);
  return Math.max(0, Math.min(1000, total));
}

/**
 * Estimate percentile rank based on typical NSFW account performance
 */
function computePercentileRank(params: {
  totalKarma: number;
  accountAgeDays: number;
  rtsScore: number;
}): number {
  const { totalKarma, accountAgeDays, rtsScore } = params;
  const karmaPerDay = accountAgeDays > 0 ? totalKarma / accountAgeDays : 0;

  // Percentile based on karma velocity (primary) and RTS (secondary)
  let percentile: number;

  if (karmaPerDay > 500) {
    percentile = 97; // Top 3%
  } else if (karmaPerDay > 200) {
    percentile = 93; // Top 7%
  } else if (karmaPerDay > 100) {
    percentile = 85; // Top 15%
  } else if (karmaPerDay > 50) {
    percentile = 75; // Top 25%
  } else if (karmaPerDay > 20) {
    percentile = 60; // Top 40%
  } else if (karmaPerDay > 10) {
    percentile = 45;
  } else if (karmaPerDay > 5) {
    percentile = 30;
  } else {
    percentile = 15;
  }

  // Adjust ±5% based on RTS score
  if (rtsScore > 800) percentile = Math.min(99, percentile + 3);
  else if (rtsScore > 600) percentile = Math.min(99, percentile + 1);
  else if (rtsScore < 300) percentile = Math.max(1, percentile - 3);

  return Math.max(1, Math.min(99, percentile));
}

// ============ MOCK DATA FALLBACK ============

function generateMockData(username: string): ScanResult {
  console.log("[Scan API] No Reddit apps or cookies configured — using mock data");
  const now = new Date();
  const accountCreated = new Date(now.getTime() - 547 * 24 * 60 * 60 * 1000);
  const ageDays = 547;

  const subs = ["gonewild", "RealGirls", "nsfw", "TittyDrop", "ass", "bodyperfection", "Nudes", "amateur"];
  const breakdown: SubredditBreakdown[] = subs.map((s, i) => ({
    subreddit: s,
    postCount: Math.max(1, 25 - i * 3),
    commentCount: Math.max(0, 15 - i * 2),
    totalScore: (25 - i * 3) * (150 + Math.floor(Math.random() * 200)),
    avgScore: 150 + Math.floor(Math.random() * 200),
  }));

  const heatmap: ActivityHeatmap[] = [];
  for (let day = 0; day < 7; day++) {
    for (let hour = 0; hour < 24; hour++) {
      const isPeak = (hour >= 9 && hour <= 11) || (hour >= 20 && hour <= 23);
      const isWeekend = day === 0 || day === 6;
      heatmap.push({
        day,
        hour,
        count: isPeak ? Math.floor(Math.random() * 8) + 3 : isWeekend ? Math.floor(Math.random() * 4) : Math.floor(Math.random() * 2),
      });
    }
  }

  const topPosts: TopPost[] = [
    { id: "abc123", subreddit: "gonewild", title: "First post here, be gentle 🙈", score: 2847, numComments: 312, url: "https://i.redd.it/abc.jpg", createdUtc: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(), permalink: "/r/gonewild/comments/abc123", isNsfw: true },
    { id: "def456", subreddit: "RealGirls", title: "Sunday vibes ☀️", score: 1923, numComments: 187, url: "https://i.redd.it/def.jpg", createdUtc: new Date(now.getTime() - 12 * 24 * 60 * 60 * 1000).toISOString(), permalink: "/r/RealGirls/comments/def456", isNsfw: true },
  ];

  return {
    profile: {
      name: username,
      iconUrl: null,
      linkKarma: 45231,
      commentKarma: 12847,
      totalKarma: 58078,
      created: accountCreated.toISOString(),
      isVerified: false,
      hasVerifiedEmail: true,
      accountAgeDays: ageDays,
    },
    stats: {
      totalPosts: 87,
      totalComments: 43,
      postsPerDay: +(87 / ageDays).toFixed(2),
      commentsPerDay: +(43 / ageDays).toFixed(2),
      avgPostScore: 342,
      avgCommentScore: 12,
      mostActiveSubreddit: "gonewild",
      mostActiveHour: 21,
      mostActiveDay: "Saturday",
    },
    subredditBreakdown: breakdown,
    activityHeatmap: heatmap,
    topPosts,
    redgifsStats: {
      totalViews: 1_847_293,
      totalLikes: 23_847,
      gifCount: 12,
      topGifs: [
        { id: "mockgifid1", views: 543210, likes: 8234, tags: ["amateur", "verified"] },
        { id: "mockgifid2", views: 321098, likes: 5102, tags: ["petite", "brunette"] },
      ],
    },
    removedPosts: [
      { title: "Mock removed post", subreddit: "gonewild", reason: "moderator", score: 5, url: "https://reddit.com/mock" },
    ],
    removalRate: 2.3,
    removalByReason: { moderator: 1 },
    shadowbanStatus: "clean",
    rtsScore: 720,
    percentileRank: 82,
    redgifsViews: 1_847_293,
    scannedAt: now.toISOString(),
  };
}

// ============ MAIN HANDLER ============

export async function GET(request: NextRequest) {
  // Rate limit check
  const ip = request.headers.get('x-forwarded-for') || 'unknown';
  if (!checkRateLimit(ip, false)) {
    return NextResponse.json({ error: 'Rate limit exceeded. Try again later or upgrade.' }, { status: 429 });
  }

  const username = request.nextUrl.searchParams.get("username");

  if (!username || username.trim().length === 0) {
    return NextResponse.json({ error: "Username is required" }, { status: 400 });
  }

  const cleanUsername = username.trim().replace(/^u\//, "");

  if (!/^[a-zA-Z0-9_-]{3,20}$/.test(cleanUsername)) {
    return NextResponse.json({ error: "Invalid Reddit username format" }, { status: 400 });
  }

  // Check cache
  const cached = scanCache.get(cleanUsername.toLowerCase());
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return NextResponse.json({ ...cached.data, cached: true });
  }

  try {
    // Try cookie client first (primary), then OAuth fallback, then mock
    const cookieClient = getCookieClient();

    if (cookieClient.isAvailable()) {
      console.log(`[Scan API] Using cookie-based client for ${cleanUsername}`);
      const result = await scanWithCookies(cleanUsername, cookieClient);
      if (result) {
        scanCache.set(cleanUsername.toLowerCase(), { data: result, timestamp: Date.now() });
        return NextResponse.json({ ...result, source: 'cookie-auth' });
      }
    }

    // Fallback to OAuth client
    const client = getRedditClient();
    const capacity = client.getCapacity();

    if (capacity.totalApps === 0) {
      const mockData = generateMockData(cleanUsername);
      scanCache.set(cleanUsername.toLowerCase(), { data: mockData, timestamp: Date.now() });
      return NextResponse.json({ ...mockData, mock: true });
    }

    // Use existing OAuth path (kept for backward compat)
    const result = await scanWithOAuth(cleanUsername, client);
    scanCache.set(cleanUsername.toLowerCase(), { data: result, timestamp: Date.now() });
    return NextResponse.json(result);
  } catch (error) {
    console.error("[Scan API] Error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Scan failed" },
      { status: 500 }
    );
  }
}

// ============ COOKIE-BASED SCAN ============

async function scanWithCookies(username: string, cookieClient: ReturnType<typeof getCookieClient>): Promise<ScanResult | null> {
  // Fetch profile
  const userAbout = await cookieClient.getUserAbout(username);
  if (!userAbout) return null;
  if (userAbout.isSuspended) {
    throw new Error("User is suspended");
  }

  // Fetch posts and comments in sequence (rate limited, can't truly parallel)
  console.log(`[Scan API] Fetching posts for ${username}...`);
  const { posts } = await cookieClient.getUserPosts(username, 100);
  console.log(`[Scan API] Got ${posts.length} posts. Fetching comments...`);
  const { comments } = await cookieClient.getUserComments(username, 100);
  console.log(`[Scan API] Got ${comments.length} comments.`);

  // Account age
  const accountCreated = userAbout.created;
  const accountAgeDays = accountCreated
    ? Math.max(1, Math.floor((Date.now() - accountCreated.getTime()) / (1000 * 60 * 60 * 24)))
    : 1;

  // Removal analysis — THE GOLD DATA
  const removalData = cookieClient.getRemovalStatus(posts);
  console.log(`[Scan API] Removal analysis: ${removalData.removedPosts.length} removed (${removalData.removalRate}%), reasons:`, removalData.byReason);

  // Shadowban check (runs in parallel with data processing)
  console.log(`[Scan API] Checking shadowban status...`);
  const shadowbanStatus = await cookieClient.checkShadowban(username);
  console.log(`[Scan API] Shadowban status: ${shadowbanStatus}`);

  // Subreddit breakdown
  const subMap = new Map<string, SubredditBreakdown>();
  for (const post of posts) {
    const existing = subMap.get(post.subreddit) || {
      subreddit: post.subreddit,
      postCount: 0,
      commentCount: 0,
      totalScore: 0,
      avgScore: 0,
    };
    existing.postCount++;
    existing.totalScore += post.score;
    subMap.set(post.subreddit, existing);
  }
  for (const comment of comments) {
    const existing = subMap.get(comment.subreddit) || {
      subreddit: comment.subreddit,
      postCount: 0,
      commentCount: 0,
      totalScore: 0,
      avgScore: 0,
    };
    existing.commentCount++;
    existing.totalScore += comment.score;
    subMap.set(comment.subreddit, existing);
  }
  const subredditBreakdown = Array.from(subMap.values())
    .map((s) => ({ ...s, avgScore: s.postCount > 0 ? Math.round(s.totalScore / s.postCount) : 0 }))
    .sort((a, b) => b.postCount - a.postCount)
    .slice(0, 15);

  // Activity heatmap
  const heatmapGrid = new Map<string, number>();
  for (const post of posts) {
    const d = post.createdUtc;
    const key = `${d.getUTCDay()}-${d.getUTCHours()}`;
    heatmapGrid.set(key, (heatmapGrid.get(key) || 0) + 1);
  }
  for (const comment of comments) {
    const d = comment.createdUtc;
    const key = `${d.getUTCDay()}-${d.getUTCHours()}`;
    heatmapGrid.set(key, (heatmapGrid.get(key) || 0) + 1);
  }
  const activityHeatmap: ActivityHeatmap[] = [];
  for (let day = 0; day < 7; day++) {
    for (let hour = 0; hour < 24; hour++) {
      activityHeatmap.push({ day, hour, count: heatmapGrid.get(`${day}-${hour}`) || 0 });
    }
  }

  // Top posts
  const topPosts: TopPost[] = [...posts]
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map((p) => ({
      id: p.id,
      subreddit: p.subreddit,
      title: p.title,
      score: p.score,
      numComments: p.numComments,
      url: p.url,
      createdUtc: p.createdUtc.toISOString(),
      permalink: p.permalink,
      isNsfw: p.isNsfw,
    }));

  // Stats
  const avgPostScore = posts.length > 0
    ? Math.round(posts.reduce((s, p) => s + p.score, 0) / posts.length)
    : 0;
  const avgCommentScore = comments.length > 0
    ? Math.round(comments.reduce((s, c) => s + c.score, 0) / comments.length)
    : 0;

  // Most active subreddit
  const mostActiveSub = subredditBreakdown[0]?.subreddit || null;

  // Most active hour
  const hourCounts = new Map<number, number>();
  for (const entry of activityHeatmap) {
    hourCounts.set(entry.hour, (hourCounts.get(entry.hour) || 0) + entry.count);
  }
  let maxHourCount = 0;
  let mostActiveHour: number | null = null;
  for (const [hour, count] of hourCounts) {
    if (count > maxHourCount) {
      maxHourCount = count;
      mostActiveHour = hour;
    }
  }

  // Most active day
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const dayCounts = new Map<number, number>();
  for (const entry of activityHeatmap) {
    dayCounts.set(entry.day, (dayCounts.get(entry.day) || 0) + entry.count);
  }
  let maxDayCount = 0;
  let mostActiveDay: string | null = null;
  for (const [day, count] of dayCounts) {
    if (count > maxDayCount) {
      maxDayCount = count;
      mostActiveDay = dayNames[day];
    }
  }

  // Unique subreddits for diversity score
  const uniqueSubreddits = new Set(posts.map(p => p.subreddit)).size;

  // RedGIFs stats — extract IDs and fetch real data
  let redgifsStats: RedgifsStats | null = null;
  let redgifsViews = 0;
  const redgifsIds = posts
    .map(p => p.redgifsId)
    .filter((id): id is string => id !== null);

  if (redgifsIds.length > 0) {
    console.log(`[Scan API] Found ${redgifsIds.length} RedGIFs links. Fetching stats...`);
    try {
      const rgClient = getRedgifsRealClient();
      const stats = await rgClient.getAggregateStats(redgifsIds, 20);
      redgifsStats = stats;
      redgifsViews = stats.totalViews;
      console.log(`[Scan API] RedGIFs: ${stats.gifCount} gifs, ${stats.totalViews.toLocaleString()} total views`);
    } catch (err) {
      console.error("[Scan API] RedGIFs fetch error:", err);
    }
  }

  // Compute RTS score
  const rtsScore = computeRtsScore({
    totalKarma: userAbout.totalKarma,
    accountAgeDays,
    postsPerDay: posts.length > 0 ? +(posts.length / accountAgeDays).toFixed(2) : 0,
    removalRate: removalData.removalRate,
    avgPostScore,
    uniqueSubreddits,
  });

  // Compute percentile
  const percentileRank = computePercentileRank({
    totalKarma: userAbout.totalKarma,
    accountAgeDays,
    rtsScore,
  });

  console.log(`[Scan API] RTS Score: ${rtsScore}/1000, Percentile: ${percentileRank}%`);

  const result: ScanResult = {
    profile: {
      name: userAbout.name ?? username,
      iconUrl: userAbout.iconUrl,
      linkKarma: userAbout.linkKarma,
      commentKarma: userAbout.commentKarma,
      totalKarma: userAbout.totalKarma,
      created: accountCreated?.toISOString() ?? null,
      isVerified: userAbout.isVerified,
      hasVerifiedEmail: userAbout.hasVerifiedEmail,
      accountAgeDays,
    },
    stats: {
      totalPosts: posts.length,
      totalComments: comments.length,
      postsPerDay: +(posts.length / accountAgeDays).toFixed(2),
      commentsPerDay: +(comments.length / accountAgeDays).toFixed(2),
      avgPostScore,
      avgCommentScore,
      mostActiveSubreddit: mostActiveSub,
      mostActiveHour,
      mostActiveDay,
    },
    subredditBreakdown,
    activityHeatmap,
    topPosts,
    redgifsStats,
    // NEW fields
    removedPosts: removalData.removedPosts,
    removalRate: removalData.removalRate,
    removalByReason: removalData.byReason,
    shadowbanStatus,
    rtsScore,
    percentileRank,
    redgifsViews,
    scannedAt: new Date().toISOString(),
  };

  return result;
}

// ============ OAUTH FALLBACK SCAN ============

async function scanWithOAuth(username: string, client: ReturnType<typeof getRedditClient>): Promise<ScanResult> {
  const userAbout = await client.getUserAbout(username);
  if (!userAbout) {
    throw new Error("User not found or shadowbanned");
  }
  if (userAbout.isSuspended) {
    throw new Error("User is suspended");
  }

  const [postsPage1, commentsPage1] = await Promise.all([
    client.getUserPosts(username, 100),
    client.getUserComments(username, 100),
  ]);

  const posts = postsPage1.posts;
  const comments = commentsPage1.comments;

  const accountCreated = userAbout.created;
  const accountAgeDays = accountCreated
    ? Math.max(1, Math.floor((Date.now() - accountCreated.getTime()) / (1000 * 60 * 60 * 24)))
    : 1;

  // Subreddit breakdown
  const subMap = new Map<string, SubredditBreakdown>();
  for (const post of posts) {
    const existing = subMap.get(post.subreddit) || {
      subreddit: post.subreddit,
      postCount: 0,
      commentCount: 0,
      totalScore: 0,
      avgScore: 0,
    };
    existing.postCount++;
    existing.totalScore += post.score;
    subMap.set(post.subreddit, existing);
  }
  for (const comment of comments) {
    const existing = subMap.get(comment.subreddit) || {
      subreddit: comment.subreddit,
      postCount: 0,
      commentCount: 0,
      totalScore: 0,
      avgScore: 0,
    };
    existing.commentCount++;
    existing.totalScore += comment.score;
    subMap.set(comment.subreddit, existing);
  }
  const subredditBreakdown = Array.from(subMap.values())
    .map((s) => ({ ...s, avgScore: s.postCount > 0 ? Math.round(s.totalScore / s.postCount) : 0 }))
    .sort((a, b) => b.postCount - a.postCount)
    .slice(0, 15);

  // Activity heatmap
  const heatmapGrid = new Map<string, number>();
  for (const post of posts) {
    const d = new Date(post.createdUtc);
    const key = `${d.getUTCDay()}-${d.getUTCHours()}`;
    heatmapGrid.set(key, (heatmapGrid.get(key) || 0) + 1);
  }
  for (const comment of comments) {
    const d = new Date(comment.createdUtc);
    const key = `${d.getUTCDay()}-${d.getUTCHours()}`;
    heatmapGrid.set(key, (heatmapGrid.get(key) || 0) + 1);
  }
  const activityHeatmap: ActivityHeatmap[] = [];
  for (let day = 0; day < 7; day++) {
    for (let hour = 0; hour < 24; hour++) {
      activityHeatmap.push({ day, hour, count: heatmapGrid.get(`${day}-${hour}`) || 0 });
    }
  }

  // Top posts
  const topPosts: TopPost[] = [...posts]
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((p) => ({
      id: p.id,
      subreddit: p.subreddit,
      title: p.title,
      score: p.score,
      numComments: p.numComments,
      url: p.url,
      createdUtc: p.createdUtc.toISOString(),
      permalink: p.permalink,
      isNsfw: p.isNsfw,
    }));

  const avgPostScore = posts.length > 0 ? Math.round(posts.reduce((s: number, p: { score: number }) => s + p.score, 0) / posts.length) : 0;
  const avgCommentScore = comments.length > 0 ? Math.round(comments.reduce((s: number, c: { score: number }) => s + c.score, 0) / comments.length) : 0;
  const mostActiveSub = subredditBreakdown[0]?.subreddit || null;

  let maxHourCount = 0;
  let mostActiveHour: number | null = null;
  const hourCounts = new Map<number, number>();
  for (const entry of activityHeatmap) {
    hourCounts.set(entry.hour, (hourCounts.get(entry.hour) || 0) + entry.count);
  }
  for (const [hour, count] of hourCounts) {
    if (count > maxHourCount) {
      maxHourCount = count;
      mostActiveHour = hour;
    }
  }

  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const dayCounts = new Map<number, number>();
  for (const entry of activityHeatmap) {
    dayCounts.set(entry.day, (dayCounts.get(entry.day) || 0) + entry.count);
  }
  let maxDayCount = 0;
  let mostActiveDay: string | null = null;
  for (const [day, count] of dayCounts) {
    if (count > maxDayCount) {
      maxDayCount = count;
      mostActiveDay = dayNames[day];
    }
  }

  // Removal data from OAuth posts (if available)
  const removedPosts: RemovedPost[] = [];
  const removalByReason: Record<string, number> = {};
  for (const post of posts) {
    if (post.removedByCategory) {
      removedPosts.push({
        title: post.title,
        subreddit: post.subreddit,
        reason: post.removedByCategory,
        score: post.score,
        url: post.url,
      });
      removalByReason[post.removedByCategory] = (removalByReason[post.removedByCategory] || 0) + 1;
    }
  }
  const removalRate = posts.length > 0 ? +((removedPosts.length / posts.length) * 100).toFixed(1) : 0;

  const uniqueSubreddits = new Set(posts.map((p: any) => p.subreddit)).size;

  // RedGIFs
  let redgifsStats: RedgifsStats | null = null;
  let redgifsViews = 0;
  const redgifsIds: string[] = posts
    .map((p: { redgifsId: string | null }) => p.redgifsId)
    .filter((id: string | null): id is string => id !== null);

  if (redgifsIds.length > 0) {
    try {
      const rgClient = getRedgifsRealClient();
      const stats = await rgClient.getAggregateStats(redgifsIds, 20);
      redgifsStats = stats;
      redgifsViews = stats.totalViews;
    } catch (err) {
      console.error("[Scan API] RedGIFs fetch error:", err);
    }
  }

  const rtsScore = computeRtsScore({
    totalKarma: userAbout.totalKarma,
    accountAgeDays,
    postsPerDay: posts.length > 0 ? +(posts.length / accountAgeDays).toFixed(2) : 0,
    removalRate,
    avgPostScore,
    uniqueSubreddits,
  });

  const percentileRank = computePercentileRank({
    totalKarma: userAbout.totalKarma,
    accountAgeDays,
    rtsScore,
  });

  return {
    profile: {
      name: userAbout.name ?? username,
      iconUrl: userAbout.iconUrl,
      linkKarma: userAbout.linkKarma,
      commentKarma: userAbout.commentKarma,
      totalKarma: userAbout.totalKarma,
      created: accountCreated?.toISOString() ?? null,
      isVerified: userAbout.isVerified,
      hasVerifiedEmail: userAbout.hasVerifiedEmail,
      accountAgeDays,
    },
    stats: {
      totalPosts: posts.length,
      totalComments: comments.length,
      postsPerDay: +(posts.length / accountAgeDays).toFixed(2),
      commentsPerDay: +(comments.length / accountAgeDays).toFixed(2),
      avgPostScore,
      avgCommentScore,
      mostActiveSubreddit: mostActiveSub,
      mostActiveHour,
      mostActiveDay,
    },
    subredditBreakdown,
    activityHeatmap,
    topPosts,
    redgifsStats,
    removedPosts,
    removalRate,
    removalByReason,
    shadowbanStatus: 'unknown' as const, // Can't reliably check via OAuth
    rtsScore,
    percentileRank,
    redgifsViews,
    scannedAt: new Date().toISOString(),
  };
}
