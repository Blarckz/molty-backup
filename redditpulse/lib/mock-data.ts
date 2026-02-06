// ============================================================
// RedditPulse — Mock Data for Dashboard
// ============================================================

// ---------- helpers ----------
function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

function hoursAgo(n: number): string {
  const d = new Date();
  d.setHours(d.getHours() - n);
  return d.toISOString();
}

function minutesAgo(n: number): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() - n);
  return d.toISOString();
}

// ---------- Types ----------
export interface MockRedditAccount {
  id: string;
  username: string;
  karma: number;
  linkKarma: number;
  commentKarma: number;
  accountAge: string; // e.g. "2y 3m"
  healthScore: number;
  isShadowbanned: boolean;
  isSuspended: boolean;
  lastSyncedAt: string;
  postCount: number;
  removalCount: number;
  avatarColor: string; // hex for placeholder
}

export interface KarmaSnapshot {
  date: string; // YYYY-MM-DD
  totalKarma: number;
  linkKarma: number;
  commentKarma: number;
}

export interface MockPost {
  id: string;
  accountUsername: string;
  redditPostId: string;
  subreddit: string;
  title: string;
  score: number;
  upvoteRatio: number;
  numComments: number;
  redgifsViews: number | null;
  isRemoved: boolean;
  isNsfw: boolean;
  postedAt: string;
}

export type RemovalType = "mod" | "automod" | "admin" | "spam" | "user_deleted";

export interface MockRemoval {
  id: string;
  postId: string;
  postTitle: string;
  subreddit: string;
  accountUsername: string;
  removalType: RemovalType;
  detectedAt: string;
  details: string;
}

export type AlertType =
  | "removal"
  | "shadowban"
  | "karma_drop"
  | "subreddit_change"
  | "account_suspended"
  | "ban_wave"
  | "health_warning";

export interface MockAlert {
  id: string;
  type: AlertType;
  title: string;
  body: string;
  accountUsername: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface RedgifsDataPoint {
  date: string;
  views: number;
  likes: number;
}

export interface RedgifsContent {
  id: string;
  title: string;
  views: number;
  likes: number;
  tags: string[];
  postedAt: string;
}

export interface PostVelocityPoint {
  date: string;
  posts: number;
}

export interface SubredditBreakdown {
  name: string;
  posts: number;
  avgScore: number;
  color: string;
}

// ---------- Accounts ----------
export const mockAccounts: MockRedditAccount[] = [
  {
    id: "acc-1",
    username: "StellaRoseOF",
    karma: 48_720,
    linkKarma: 41_300,
    commentKarma: 7_420,
    accountAge: "1y 8m",
    healthScore: 87,
    isShadowbanned: false,
    isSuspended: false,
    lastSyncedAt: minutesAgo(12),
    postCount: 342,
    removalCount: 8,
    avatarColor: "#FF6B9D",
  },
  {
    id: "acc-2",
    username: "LunaVixenXO",
    karma: 31_480,
    linkKarma: 28_100,
    commentKarma: 3_380,
    accountAge: "2y 1m",
    healthScore: 62,
    isShadowbanned: false,
    isSuspended: false,
    lastSyncedAt: minutesAgo(45),
    postCount: 218,
    removalCount: 14,
    avatarColor: "#A78BFA",
  },
  {
    id: "acc-3",
    username: "MiaBellaFans",
    karma: 72_150,
    linkKarma: 65_400,
    commentKarma: 6_750,
    accountAge: "3y 4m",
    healthScore: 94,
    isShadowbanned: false,
    isSuspended: false,
    lastSyncedAt: minutesAgo(5),
    postCount: 521,
    removalCount: 3,
    avatarColor: "#F59E0B",
  },
  {
    id: "acc-4",
    username: "RubyRedContent",
    karma: 12_340,
    linkKarma: 10_200,
    commentKarma: 2_140,
    accountAge: "8m",
    healthScore: 34,
    isShadowbanned: true,
    isSuspended: false,
    lastSyncedAt: hoursAgo(2),
    postCount: 97,
    removalCount: 22,
    avatarColor: "#EF4444",
  },
  {
    id: "acc-5",
    username: "SophieStarXXX",
    karma: 5_810,
    linkKarma: 4_900,
    commentKarma: 910,
    accountAge: "4m",
    healthScore: 51,
    isShadowbanned: false,
    isSuspended: false,
    lastSyncedAt: hoursAgo(6),
    postCount: 64,
    removalCount: 9,
    avatarColor: "#06B6D4",
  },
];

// ---------- Karma Snapshots (30 days per account) ----------
function generateKarmaSnapshots(
  baseKarma: number,
  volatility: number,
): KarmaSnapshot[] {
  const snaps: KarmaSnapshot[] = [];
  let karma = baseKarma - volatility * 30;
  for (let i = 30; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const change = Math.round(
      volatility * (0.5 + Math.random()) + (Math.random() > 0.85 ? volatility * 3 : 0),
    );
    karma += change;
    const linkRatio = 0.7 + Math.random() * 0.15;
    snaps.push({
      date: d.toISOString().split("T")[0],
      totalKarma: karma,
      linkKarma: Math.round(karma * linkRatio),
      commentKarma: Math.round(karma * (1 - linkRatio)),
    });
  }
  return snaps;
}

export const karmaSnapshots: Record<string, KarmaSnapshot[]> = {
  StellaRoseOF: generateKarmaSnapshots(48_720, 180),
  LunaVixenXO: generateKarmaSnapshots(31_480, 120),
  MiaBellaFans: generateKarmaSnapshots(72_150, 250),
  RubyRedContent: generateKarmaSnapshots(12_340, 60),
  SophieStarXXX: generateKarmaSnapshots(5_810, 45),
};

// ---------- Subreddits used ----------
const nsfwSubreddits = [
  "gonewild",
  "RealGirls",
  "OnlyFans101",
  "adorableporn",
  "BustyPetite",
  "collegesluts",
  "BreedingMaterial",
  "Nudes",
  "LegalTeens",
  "booty",
  "OnlyFansPromotions",
  "Nude_Selfie",
  "ass",
  "TittyDrop",
  "Slut",
];

// ---------- Posts ----------
function generatePosts(): MockPost[] {
  const posts: MockPost[] = [];
  const titles = [
    "Hope you like my new set 💕",
    "First post here, be nice 🥺",
    "Good morning ☀️",
    "Anyone up late? 😈",
    "POV: I'm your new neighbor",
    "Trying something different today…",
    "My favorite outfit 💋",
    "Would you take me on a date?",
    "Just turned 21!! 🎂",
    "Beach day vibes 🏖️",
    "Do you prefer on or off?",
    "This got me banned from another sub 😅",
    "Mirror selfie kinda day",
    "Rate me? 1-10 👀",
    "New content dropping tonight",
    "Felt cute, might delete later",
    "Happy Friday! 🎉",
    "My OF is 50% off this week",
    "Verify me please! ✅",
    "Who wants to see more?",
    "Sundress season 🌸",
    "Post-gym selfie 💪",
    "Red looks good on me, right?",
    "Can't sleep so here's a pic",
    "This is my most revealing post yet 🙈",
  ];

  let postIdx = 0;
  for (const account of mockAccounts) {
    const numPosts = Math.min(account.postCount, 15); // 15 posts per account for the mock
    for (let i = 0; i < numPosts; i++) {
      const isRemoved = Math.random() < account.removalCount / account.postCount;
      const hasRedgifs = Math.random() > 0.6;
      posts.push({
        id: `post-${postIdx}`,
        accountUsername: account.username,
        redditPostId: `t3_${Math.random().toString(36).slice(2, 8)}`,
        subreddit: nsfwSubreddits[Math.floor(Math.random() * nsfwSubreddits.length)],
        title: titles[postIdx % titles.length],
        score: isRemoved
          ? Math.floor(Math.random() * 50)
          : Math.floor(Math.random() * 2500) + 10,
        upvoteRatio: isRemoved
          ? 0.4 + Math.random() * 0.3
          : 0.75 + Math.random() * 0.24,
        numComments: Math.floor(Math.random() * 180),
        redgifsViews: hasRedgifs
          ? Math.floor(Math.random() * 45_000) + 500
          : null,
        isRemoved,
        isNsfw: true,
        postedAt: hoursAgo(Math.floor(Math.random() * 720)),
      });
      postIdx++;
    }
  }
  return posts;
}

export const mockPosts: MockPost[] = generatePosts();

// ---------- Removals ----------
const removalTypes: RemovalType[] = ["mod", "automod", "admin", "spam", "user_deleted"];
const removalReasons = [
  "Violated Rule 3: No promotional content",
  "AutoMod: Account age too low for this subreddit",
  "Admin action: TOS violation flagged",
  "Spam filter triggered — low karma in subreddit",
  "Moderator removed: Watermark required",
  "AutoMod: Title does not match required format",
  "Mod removed: Verification required before posting",
  "Spam filter: Duplicate content detected",
  "Admin: Content policy warning",
  "AutoMod: Karma threshold not met (need 500+)",
  "Mod removed: Repost within 30 days",
  "Spam filter: Link flagged as suspicious",
  "AutoMod: Account must be 30+ days old",
];

export const mockRemovals: MockRemoval[] = (() => {
  const removals: MockRemoval[] = [];
  const removedPosts = mockPosts.filter((p) => p.isRemoved);
  for (let i = 0; i < Math.min(removedPosts.length, 18); i++) {
    const post = removedPosts[i];
    removals.push({
      id: `rem-${i}`,
      postId: post.id,
      postTitle: post.title,
      subreddit: post.subreddit,
      accountUsername: post.accountUsername,
      removalType: removalTypes[Math.floor(Math.random() * removalTypes.length)],
      detectedAt: hoursAgo(Math.floor(Math.random() * 168)),
      details: removalReasons[Math.floor(Math.random() * removalReasons.length)],
    });
  }
  return removals.sort(
    (a, b) => new Date(b.detectedAt).getTime() - new Date(a.detectedAt).getTime(),
  );
})();

// ---------- Alerts ----------
export const mockAlerts: MockAlert[] = [
  {
    id: "alert-1",
    type: "removal",
    title: "Post removed in r/gonewild",
    body: 'Your post "Hope you like my new set 💕" was removed by a moderator.',
    accountUsername: "StellaRoseOF",
    isRead: false,
    createdAt: minutesAgo(15),
  },
  {
    id: "alert-2",
    type: "shadowban",
    title: "Possible shadowban detected",
    body: "RubyRedContent may be shadowbanned — posts are not appearing in new feeds.",
    accountUsername: "RubyRedContent",
    isRead: false,
    createdAt: hoursAgo(1),
  },
  {
    id: "alert-3",
    type: "karma_drop",
    title: "Karma dropped 12% overnight",
    body: "LunaVixenXO lost ~3,800 karma in the last 24 hours. Possible mass downvote or removals.",
    accountUsername: "LunaVixenXO",
    isRead: false,
    createdAt: hoursAgo(3),
  },
  {
    id: "alert-4",
    type: "removal",
    title: "AutoMod removal in r/OnlyFans101",
    body: "Post was auto-removed: account age requirement not met.",
    accountUsername: "SophieStarXXX",
    isRead: false,
    createdAt: hoursAgo(5),
  },
  {
    id: "alert-5",
    type: "health_warning",
    title: "Health score critical: RubyRedContent",
    body: "Health score dropped to 34. High removal rate (22.7%) is the primary factor.",
    accountUsername: "RubyRedContent",
    isRead: false,
    createdAt: hoursAgo(6),
  },
  {
    id: "alert-6",
    type: "ban_wave",
    title: "Ban wave detected in r/gonewild",
    body: "Multiple accounts reporting removals in r/gonewild in the last hour. Possible new rule enforcement.",
    accountUsername: null,
    isRead: true,
    createdAt: hoursAgo(8),
  },
  {
    id: "alert-7",
    type: "subreddit_change",
    title: "Rule change in r/RealGirls",
    body: "r/RealGirls updated their posting rules. New minimum karma requirement: 1,000.",
    accountUsername: null,
    isRead: true,
    createdAt: hoursAgo(12),
  },
  {
    id: "alert-8",
    type: "removal",
    title: "Spam filter triggered in r/BustyPetite",
    body: 'Your post "POV: I\'m your new neighbor" was caught by the spam filter.',
    accountUsername: "LunaVixenXO",
    isRead: true,
    createdAt: hoursAgo(14),
  },
  {
    id: "alert-9",
    type: "karma_drop",
    title: "Unusual karma activity",
    body: "StellaRoseOF karma fluctuated by 800+ in a single hour.",
    accountUsername: "StellaRoseOF",
    isRead: true,
    createdAt: hoursAgo(18),
  },
  {
    id: "alert-10",
    type: "removal",
    title: "Post removed in r/collegesluts",
    body: "Verification required — post removed until verified.",
    accountUsername: "MiaBellaFans",
    isRead: true,
    createdAt: hoursAgo(20),
  },
  {
    id: "alert-11",
    type: "health_warning",
    title: "Health declining: LunaVixenXO",
    body: "Health score dropped from 78 to 62 in the past week. Review posting strategy.",
    accountUsername: "LunaVixenXO",
    isRead: true,
    createdAt: daysAgo(1),
  },
  {
    id: "alert-12",
    type: "account_suspended",
    title: "Account suspension risk",
    body: "RubyRedContent has received 3 admin warnings. Account may be at risk of suspension.",
    accountUsername: "RubyRedContent",
    isRead: true,
    createdAt: daysAgo(1),
  },
  {
    id: "alert-13",
    type: "removal",
    title: "Mod removal in r/adorableporn",
    body: "Post removed: watermark not matching username.",
    accountUsername: "StellaRoseOF",
    isRead: true,
    createdAt: daysAgo(2),
  },
  {
    id: "alert-14",
    type: "subreddit_change",
    title: "New posting schedule in r/Nudes",
    body: "r/Nudes now requires 48h between posts from the same account.",
    accountUsername: null,
    isRead: true,
    createdAt: daysAgo(2),
  },
  {
    id: "alert-15",
    type: "removal",
    title: "Multiple removals detected",
    body: "3 posts removed in the last 24 hours across different subreddits.",
    accountUsername: "RubyRedContent",
    isRead: true,
    createdAt: daysAgo(3),
  },
  {
    id: "alert-16",
    type: "karma_drop",
    title: "Weekly karma below average",
    body: "SophieStarXXX gained only 120 karma this week vs 450 average.",
    accountUsername: "SophieStarXXX",
    isRead: true,
    createdAt: daysAgo(3),
  },
  {
    id: "alert-17",
    type: "ban_wave",
    title: "Increased mod activity in r/OnlyFansPromotions",
    body: "Removal rate spiked to 45% in the last 12 hours.",
    accountUsername: null,
    isRead: true,
    createdAt: daysAgo(4),
  },
  {
    id: "alert-18",
    type: "removal",
    title: "Admin removal in r/BreedingMaterial",
    body: "Content policy violation flagged by Reddit admins.",
    accountUsername: "LunaVixenXO",
    isRead: true,
    createdAt: daysAgo(4),
  },
  {
    id: "alert-19",
    type: "health_warning",
    title: "Health score improving: SophieStarXXX",
    body: "Health score improved from 44 to 51. Keep up the clean posting streak!",
    accountUsername: "SophieStarXXX",
    isRead: true,
    createdAt: daysAgo(5),
  },
  {
    id: "alert-20",
    type: "removal",
    title: "AutoMod removal in r/LegalTeens",
    body: "Title format violation — must include [F] tag.",
    accountUsername: "MiaBellaFans",
    isRead: true,
    createdAt: daysAgo(5),
  },
  {
    id: "alert-21",
    type: "shadowban",
    title: "Shadowban cleared",
    body: "RubyRedContent appears to no longer be shadowbanned after appeal.",
    accountUsername: "RubyRedContent",
    isRead: true,
    createdAt: daysAgo(6),
  },
  {
    id: "alert-22",
    type: "subreddit_change",
    title: "New verification requirements",
    body: "r/gonewild now requires video verification for all new posters.",
    accountUsername: null,
    isRead: true,
    createdAt: daysAgo(7),
  },
];

// ---------- RedGIFs data ----------
function generateRedgifsTimeline(baseLine: number): RedgifsDataPoint[] {
  const points: RedgifsDataPoint[] = [];
  let views = baseLine;
  for (let i = 30; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    views += Math.floor(Math.random() * baseLine * 0.15);
    points.push({
      date: d.toISOString().split("T")[0],
      views,
      likes: Math.floor(views * (0.02 + Math.random() * 0.03)),
    });
  }
  return points;
}

export const redgifsTimelines: Record<string, RedgifsDataPoint[]> = {
  StellaRoseOF: generateRedgifsTimeline(8_500),
  LunaVixenXO: generateRedgifsTimeline(4_200),
  MiaBellaFans: generateRedgifsTimeline(15_000),
  RubyRedContent: generateRedgifsTimeline(1_800),
  SophieStarXXX: generateRedgifsTimeline(900),
};

export const redgifsContent: Record<string, RedgifsContent[]> = {
  StellaRoseOF: [
    { id: "rg-1", title: "Morning routine 🌅", views: 42_100, likes: 1_840, tags: ["blonde", "petite", "solo", "lingerie"], postedAt: daysAgo(2) },
    { id: "rg-2", title: "New lingerie try-on", views: 38_500, likes: 1_620, tags: ["lingerie", "tryon", "blonde", "curvy"], postedAt: daysAgo(5) },
    { id: "rg-3", title: "Shower time 🚿", views: 31_200, likes: 1_410, tags: ["shower", "wet", "solo", "blonde"], postedAt: daysAgo(8) },
    { id: "rg-4", title: "Lazy Sunday", views: 27_800, likes: 1_190, tags: ["casual", "blonde", "bedroom", "natural"], postedAt: daysAgo(12) },
    { id: "rg-5", title: "Beach photoshoot BTS", views: 24_300, likes: 1_050, tags: ["beach", "bikini", "outdoor", "blonde"], postedAt: daysAgo(18) },
  ],
  LunaVixenXO: [
    { id: "rg-6", title: "Cosplay reveal 🦊", views: 28_900, likes: 1_320, tags: ["cosplay", "fox", "redhead", "costume"], postedAt: daysAgo(3) },
    { id: "rg-7", title: "Gym fit check", views: 22_400, likes: 980, tags: ["gym", "fitness", "redhead", "athletic"], postedAt: daysAgo(7) },
    { id: "rg-8", title: "Red dress reveal", views: 19_600, likes: 870, tags: ["dress", "redhead", "elegant", "reveal"], postedAt: daysAgo(14) },
  ],
  MiaBellaFans: [
    { id: "rg-9", title: "Pool day compilation ☀️", views: 68_200, likes: 3_100, tags: ["pool", "bikini", "brunette", "summer"], postedAt: daysAgo(1) },
    { id: "rg-10", title: "Dancing video 💃", views: 55_400, likes: 2_680, tags: ["dance", "brunette", "fun", "music"], postedAt: daysAgo(4) },
    { id: "rg-11", title: "Kitchen adventures", views: 41_700, likes: 1_920, tags: ["kitchen", "cooking", "brunette", "fun"], postedAt: daysAgo(9) },
    { id: "rg-12", title: "Mirror selfie collection", views: 38_100, likes: 1_740, tags: ["mirror", "selfie", "brunette", "bedroom"], postedAt: daysAgo(15) },
  ],
  RubyRedContent: [
    { id: "rg-13", title: "First video ever!", views: 8_400, likes: 380, tags: ["debut", "redhead", "solo", "nervous"], postedAt: daysAgo(10) },
    { id: "rg-14", title: "Outfit of the day", views: 5_200, likes: 210, tags: ["ootd", "redhead", "fashion", "casual"], postedAt: daysAgo(20) },
  ],
  SophieStarXXX: [
    { id: "rg-15", title: "Debut clip ⭐", views: 4_100, likes: 190, tags: ["debut", "blonde", "petite", "new"], postedAt: daysAgo(6) },
    { id: "rg-16", title: "Trying on outfits", views: 3_200, likes: 140, tags: ["tryon", "fashion", "blonde", "fun"], postedAt: daysAgo(15) },
  ],
};

// ---------- Post velocity ----------
export function generatePostVelocity(): PostVelocityPoint[] {
  const points: PostVelocityPoint[] = [];
  for (let i = 30; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    points.push({
      date: d.toISOString().split("T")[0],
      posts: Math.floor(Math.random() * 5) + (i % 7 < 5 ? 1 : 0),
    });
  }
  return points;
}

// ---------- Subreddit breakdown per account ----------
export const subredditBreakdowns: Record<string, SubredditBreakdown[]> = {
  StellaRoseOF: [
    { name: "gonewild", posts: 85, avgScore: 420, color: "#FF4500" },
    { name: "RealGirls", posts: 62, avgScore: 380, color: "#7C3AED" },
    { name: "OnlyFans101", posts: 54, avgScore: 210, color: "#F59E0B" },
    { name: "adorableporn", posts: 48, avgScore: 560, color: "#06B6D4" },
    { name: "BustyPetite", posts: 41, avgScore: 340, color: "#EC4899" },
    { name: "Other", posts: 52, avgScore: 180, color: "#6B7280" },
  ],
  LunaVixenXO: [
    { name: "RealGirls", posts: 52, avgScore: 310, color: "#FF4500" },
    { name: "gonewild", posts: 44, avgScore: 280, color: "#7C3AED" },
    { name: "collegesluts", posts: 38, avgScore: 250, color: "#F59E0B" },
    { name: "BreedingMaterial", posts: 32, avgScore: 190, color: "#06B6D4" },
    { name: "Other", posts: 52, avgScore: 150, color: "#6B7280" },
  ],
  MiaBellaFans: [
    { name: "gonewild", posts: 120, avgScore: 680, color: "#FF4500" },
    { name: "adorableporn", posts: 95, avgScore: 520, color: "#7C3AED" },
    { name: "RealGirls", posts: 82, avgScore: 450, color: "#F59E0B" },
    { name: "OnlyFans101", posts: 68, avgScore: 290, color: "#06B6D4" },
    { name: "Nudes", posts: 56, avgScore: 380, color: "#EC4899" },
    { name: "Other", posts: 100, avgScore: 210, color: "#6B7280" },
  ],
  RubyRedContent: [
    { name: "OnlyFansPromotions", posts: 35, avgScore: 45, color: "#FF4500" },
    { name: "gonewild", posts: 22, avgScore: 120, color: "#7C3AED" },
    { name: "Nudes", posts: 18, avgScore: 80, color: "#F59E0B" },
    { name: "Other", posts: 22, avgScore: 60, color: "#6B7280" },
  ],
  SophieStarXXX: [
    { name: "gonewild", posts: 20, avgScore: 180, color: "#FF4500" },
    { name: "OnlyFans101", posts: 16, avgScore: 90, color: "#7C3AED" },
    { name: "collegesluts", posts: 14, avgScore: 150, color: "#F59E0B" },
    { name: "Other", posts: 14, avgScore: 70, color: "#6B7280" },
  ],
};

// ---------- All-tags cloud ----------
export const allTags = [
  { tag: "blonde", count: 82 },
  { tag: "brunette", count: 74 },
  { tag: "redhead", count: 45 },
  { tag: "petite", count: 68 },
  { tag: "curvy", count: 52 },
  { tag: "solo", count: 91 },
  { tag: "lingerie", count: 63 },
  { tag: "bikini", count: 41 },
  { tag: "shower", count: 28 },
  { tag: "cosplay", count: 19 },
  { tag: "outdoor", count: 34 },
  { tag: "bedroom", count: 56 },
  { tag: "mirror", count: 32 },
  { tag: "natural", count: 47 },
  { tag: "athletic", count: 22 },
  { tag: "reveal", count: 38 },
  { tag: "dance", count: 15 },
  { tag: "pool", count: 21 },
  { tag: "fashion", count: 26 },
  { tag: "debut", count: 8 },
];

// ---------- Summary stats ----------
export const dashboardSummary = {
  totalAccounts: mockAccounts.length,
  totalKarma: mockAccounts.reduce((s, a) => s + a.karma, 0),
  karmaTrend: 8.3, // percent increase
  postsTracked: mockAccounts.reduce((s, a) => s + a.postCount, 0),
  removalsDetected: mockAccounts.reduce((s, a) => s + a.removalCount, 0),
  avgHealthScore: Math.round(
    mockAccounts.reduce((s, a) => s + a.healthScore, 0) / mockAccounts.length,
  ),
  unreadAlerts: mockAlerts.filter((a) => !a.isRead).length,
};

// ---------- Recent activity (last 10 events) ----------
export interface ActivityEvent {
  id: string;
  type: "post" | "removal" | "alert" | "sync";
  title: string;
  description: string;
  accountUsername: string | null;
  timestamp: string;
}

export const recentActivity: ActivityEvent[] = [
  {
    id: "act-1",
    type: "post",
    title: "New post by StellaRoseOF",
    description: 'Posted "Hope you like my new set 💕" in r/gonewild',
    accountUsername: "StellaRoseOF",
    timestamp: minutesAgo(15),
  },
  {
    id: "act-2",
    type: "removal",
    title: "Post removed",
    description: "Mod removal in r/BustyPetite — watermark issue",
    accountUsername: "LunaVixenXO",
    timestamp: minutesAgo(42),
  },
  {
    id: "act-3",
    type: "alert",
    title: "Shadowban alert",
    description: "RubyRedContent may be shadowbanned",
    accountUsername: "RubyRedContent",
    timestamp: hoursAgo(1),
  },
  {
    id: "act-4",
    type: "sync",
    title: "Account synced",
    description: "MiaBellaFans data refreshed — 521 posts tracked",
    accountUsername: "MiaBellaFans",
    timestamp: minutesAgo(5),
  },
  {
    id: "act-5",
    type: "post",
    title: "New post by MiaBellaFans",
    description: 'Posted "Pool day compilation" in r/adorableporn — 1.2k upvotes',
    accountUsername: "MiaBellaFans",
    timestamp: hoursAgo(2),
  },
  {
    id: "act-6",
    type: "removal",
    title: "AutoMod removal",
    description: "Post auto-removed in r/OnlyFans101 — age requirement",
    accountUsername: "SophieStarXXX",
    timestamp: hoursAgo(5),
  },
  {
    id: "act-7",
    type: "alert",
    title: "Karma drop alert",
    description: "LunaVixenXO lost 3,800 karma overnight",
    accountUsername: "LunaVixenXO",
    timestamp: hoursAgo(3),
  },
  {
    id: "act-8",
    type: "post",
    title: "New post by SophieStarXXX",
    description: 'Posted "Debut clip ⭐" in r/gonewild — 280 upvotes',
    accountUsername: "SophieStarXXX",
    timestamp: hoursAgo(6),
  },
  {
    id: "act-9",
    type: "sync",
    title: "Full scan complete",
    description: "All 5 accounts scanned — 2 issues found",
    accountUsername: null,
    timestamp: hoursAgo(8),
  },
  {
    id: "act-10",
    type: "removal",
    title: "Spam filter",
    description: "Post caught in spam filter in r/Nudes",
    accountUsername: "RubyRedContent",
    timestamp: hoursAgo(10),
  },
];
