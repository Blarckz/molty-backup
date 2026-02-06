import { NextRequest, NextResponse } from "next/server";
import { getRedditClient } from "@/lib/reddit/client";
import { getRedgifsClient } from "@/lib/redgifs/client";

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
  scannedAt: string;
}

function generateMockData(username: string): ScanResult {
  console.log("[Scan API] No Reddit apps configured — using mock data");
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
    { id: "ghi789", subreddit: "TittyDrop", title: "Surprise drop for you 💕", score: 1654, numComments: 143, url: "https://redgifs.com/watch/mockgifid1", createdUtc: new Date(now.getTime() - 18 * 24 * 60 * 60 * 1000).toISOString(), permalink: "/r/TittyDrop/comments/ghi789", isNsfw: true },
    { id: "jkl012", subreddit: "nsfw", title: "Hope this brightens your day", score: 1432, numComments: 98, url: "https://i.redd.it/jkl.jpg", createdUtc: new Date(now.getTime() - 25 * 24 * 60 * 60 * 1000).toISOString(), permalink: "/r/nsfw/comments/jkl012", isNsfw: true },
    { id: "mno345", subreddit: "amateur", title: "Feeling confident today", score: 987, numComments: 76, url: "https://i.redd.it/mno.jpg", createdUtc: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString(), permalink: "/r/amateur/comments/mno345", isNsfw: true },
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
        { id: "mockgifid3", views: 198765, likes: 3847, tags: ["blonde", "curvy"] },
      ],
    },
    scannedAt: now.toISOString(),
  };
}

export async function GET(request: NextRequest) {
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
    const client = getRedditClient();
    const capacity = client.getCapacity();

    if (capacity.totalApps === 0) {
      const mockData = generateMockData(cleanUsername);
      scanCache.set(cleanUsername.toLowerCase(), { data: mockData, timestamp: Date.now() });
      return NextResponse.json({ ...mockData, mock: true });
    }

    // Fetch user profile
    const userAbout = await client.getUserAbout(cleanUsername);
    if (!userAbout) {
      return NextResponse.json({ error: "User not found or shadowbanned" }, { status: 404 });
    }
    if (userAbout.isSuspended) {
      return NextResponse.json({ error: "User is suspended" }, { status: 404 });
    }

    // Fetch posts (up to 100) and comments (up to 100) in parallel
    const [postsPage1, commentsPage1] = await Promise.all([
      client.getUserPosts(cleanUsername, 100),
      client.getUserComments(cleanUsername, 100),
    ]);

    const posts = postsPage1.posts;
    const comments = commentsPage1.comments;

    // Account age
    const accountCreated = userAbout.created;
    const accountAgeDays = accountCreated
      ? Math.max(1, Math.floor((Date.now() - accountCreated.getTime()) / (1000 * 60 * 60 * 24)))
      : 1;

    // Subreddit breakdown from posts + comments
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

    // Stats
    const avgPostScore = posts.length > 0 ? Math.round(posts.reduce((s: number, p: { score: number }) => s + p.score, 0) / posts.length) : 0;
    const avgCommentScore = comments.length > 0 ? Math.round(comments.reduce((s: number, c: { score: number }) => s + c.score, 0) / comments.length) : 0;

    // Most active subreddit
    const mostActiveSub = subredditBreakdown[0]?.subreddit || null;

    // Most active hour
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

    // RedGIFs stats — extract IDs from posts and fetch views
    let redgifsStats: RedgifsStats | null = null;
    const redgifsIds: string[] = posts
      .map((p: { redgifsId: string | null }) => p.redgifsId)
      .filter((id: string | null): id is string => id !== null);
    if (redgifsIds.length > 0) {
      try {
        const rgClient = getRedgifsClient();
        const viewData = await rgClient.batchGetViews(redgifsIds.slice(0, 20)); // Limit to 20
        let totalViews = 0;
        let totalLikes = 0;
        const topGifs: RedgifsStats["topGifs"] = [];
        for (const [id, data] of viewData) {
          totalViews += data.views;
          totalLikes += data.likes;
          topGifs.push({ id, views: data.views, likes: data.likes, tags: data.tags });
        }
        topGifs.sort((a, b) => b.views - a.views);
        redgifsStats = {
          totalViews,
          totalLikes,
          gifCount: viewData.size,
          topGifs: topGifs.slice(0, 5),
        };
      } catch (err) {
        console.error("[Scan API] RedGIFs fetch error:", err);
      }
    }

    const result: ScanResult = {
      profile: {
        name: userAbout.name ?? cleanUsername,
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
      scannedAt: new Date().toISOString(),
    };

    // Cache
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
