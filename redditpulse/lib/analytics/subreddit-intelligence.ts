/**
 * Subreddit Intelligence
 *
 * Deep analysis of each subreddit to understand its ecosystem:
 * - Saturation: how crowded is the subreddit?
 * - Mod strictness: how aggressively are posts removed?
 * - Growth trend: is the subreddit growing or dying?
 * - Posting windows: when to post for max engagement
 * - Content preferences: what content types perform best
 * - Removal patterns: when and why posts get removed
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface SubredditPost {
  title: string;
  score: number;
  upvote_ratio: number;
  num_comments: number;
  url: string;
  created_utc: number;
  removed_by_category: string | null;
  over_18: boolean;
  is_crosspostable: boolean;
  /** Poster username */
  username?: string;
}

export interface SubredditStats {
  name: string;
  /** Subscriber count (if known) */
  subscribers?: number;
  /** Subscriber count snapshots over time */
  subscriberSnapshots?: Array<{ timestamp: number; count: number }>;
  /** Average posts per day */
  postsPerDay?: number;
}

export type ContentType = 'redgifs' | 'reddit_gallery' | 'direct_image' | 'video' | 'text' | 'other';

export interface ContentPreference {
  type: ContentType;
  avgScore: number;
  postCount: number;
  avgRatio: number;
  /** Relative performance vs other content types (1.0 = average) */
  performanceMultiplier: number;
}

export interface RemovalPattern {
  /** Hour distribution of removals (UTC) */
  hourDistribution: Record<number, number>;
  /** Primary removal reasons and their counts */
  reasonBreakdown: Record<string, number>;
  /** Average time from posting to removal (hours), or null if unknown */
  avgTimeToRemoval: number | null;
  /** Subreddit-specific removal rate */
  removalRate: number;
}

export interface PostingWindow {
  /** Best hours to post (UTC) */
  bestHours: number[];
  /** Best days (0=Sunday, 6=Saturday) */
  bestDays: number[];
  /** Worst hours to avoid */
  worstHours: number[];
}

export type SaturationLevel = 'low' | 'moderate' | 'high' | 'oversaturated';
export type ModStrictnessLevel = 'lenient' | 'moderate' | 'strict' | 'very_strict';
export type GrowthTrendDirection = 'growing' | 'stable' | 'declining' | 'unknown';

export interface SubredditIntelResult {
  /** Subreddit name */
  subreddit: string;
  /** How crowded the subreddit is (posts/day vs engagement) */
  saturation: {
    level: SaturationLevel;
    score: number; // 0-100, higher = more saturated
    postsPerDay: number;
    avgEngagement: number;
  };
  /** How strict the moderators are */
  modStrictness: {
    level: ModStrictnessLevel;
    score: number; // 0-100, higher = stricter
    removalRate: number;
    automodRate: number;
  };
  /** Subreddit growth direction */
  growthTrend: {
    direction: GrowthTrendDirection;
    /** Subscriber velocity (subs/day) if data available */
    velocity: number | null;
  };
  /** When to post for maximum engagement */
  bestTimes: PostingWindow;
  /** What content types perform best */
  contentPreferences: ContentPreference[];
  /** Patterns in post removals */
  removalPatterns: RemovalPattern;
  /** Overall recommendation score for posting here (0-100) */
  recommendationScore: number;
}

export interface SubredditIntelInput {
  stats: SubredditStats;
  /** All posts from this subreddit (across tracked accounts) */
  posts: SubredditPost[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function classifyUrl(url: string): ContentType {
  if (url.includes('redgifs.com')) return 'redgifs';
  if (url.includes('reddit.com/gallery')) return 'reddit_gallery';
  if (/\.(jpg|jpeg|png|gif|webp)/i.test(url) || url.includes('i.redd.it')) return 'direct_image';
  if (/\.(mp4|mov|webm)/i.test(url) || url.includes('v.redd.it')) return 'video';
  if (url.includes('self.')) return 'text';
  return 'other';
}

// ---------------------------------------------------------------------------
// Component Analyzers
// ---------------------------------------------------------------------------

/**
 * Analyze subreddit saturation.
 * High saturation = lots of posts competing for attention.
 */
function analyzeSaturation(
  posts: SubredditPost[],
  stats: SubredditStats
): SubredditIntelResult['saturation'] {
  // Estimate posts per day from our data
  const activePosts = posts.filter(p => !p.removed_by_category);
  let postsPerDay: number;

  if (stats.postsPerDay != null) {
    postsPerDay = stats.postsPerDay;
  } else if (activePosts.length >= 2) {
    const timestamps = activePosts.map(p => p.created_utc);
    const earliest = Math.min(...timestamps);
    const latest = Math.max(...timestamps);
    const days = Math.max(1, (latest - earliest) / 86400);
    postsPerDay = activePosts.length / days;
  } else {
    postsPerDay = 0;
  }

  const avgEngagement = activePosts.length > 0
    ? activePosts.reduce((s, p) => s + p.score + p.num_comments, 0) / activePosts.length
    : 0;

  // Saturation = posts per day relative to engagement
  // Many posts + low engagement = oversaturated
  const engagementPerPost = avgEngagement;
  const saturationRatio = postsPerDay > 0
    ? postsPerDay / Math.max(1, engagementPerPost)
    : 0;

  const score = clamp(saturationRatio * 100, 0, 100);

  let level: SaturationLevel;
  if (score >= 75) level = 'oversaturated';
  else if (score >= 50) level = 'high';
  else if (score >= 25) level = 'moderate';
  else level = 'low';

  return {
    level,
    score: Math.round(score),
    postsPerDay: Math.round(postsPerDay * 10) / 10,
    avgEngagement: Math.round(avgEngagement * 10) / 10,
  };
}

/**
 * Analyze moderator strictness.
 */
function analyzeModStrictness(
  posts: SubredditPost[]
): SubredditIntelResult['modStrictness'] {
  if (posts.length === 0) {
    return { level: 'moderate', score: 50, removalRate: 0, automodRate: 0 };
  }

  const removed = posts.filter(p => p.removed_by_category != null);
  const removalRate = removed.length / posts.length;

  const automodRemoved = posts.filter(
    p => p.removed_by_category === 'automod_filtered'
  );
  const automodRate = automodRemoved.length / posts.length;

  // Mod removals are stricter than automod (automod is rules-based)
  const modRemoved = removed.length - automodRemoved.length;
  const modRate = modRemoved / posts.length;

  // Weighted strictness: manual mod removals weigh more
  const score = clamp((modRate * 1.5 + automodRate * 0.8) * 100, 0, 100);

  let level: ModStrictnessLevel;
  if (score >= 40 || removalRate >= 0.30) level = 'very_strict';
  else if (score >= 20 || removalRate >= 0.15) level = 'strict';
  else if (score >= 10 || removalRate >= 0.08) level = 'moderate';
  else level = 'lenient';

  return {
    level,
    score: Math.round(score),
    removalRate: Math.round(removalRate * 1000) / 10,
    automodRate: Math.round(automodRate * 1000) / 10,
  };
}

/**
 * Analyze subreddit growth trend from subscriber snapshots.
 */
function analyzeGrowthTrend(
  stats: SubredditStats
): SubredditIntelResult['growthTrend'] {
  if (!stats.subscriberSnapshots || stats.subscriberSnapshots.length < 2) {
    return { direction: 'unknown', velocity: null };
  }

  const sorted = [...stats.subscriberSnapshots].sort(
    (a, b) => a.timestamp - b.timestamp
  );
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const days = Math.max(1, (last.timestamp - first.timestamp) / 86400);
  const velocity = (last.count - first.count) / days;

  let direction: GrowthTrendDirection;
  const growthRate = first.count > 0 ? velocity / first.count : 0;
  if (growthRate > 0.001) direction = 'growing'; // >0.1%/day
  else if (growthRate < -0.001) direction = 'declining';
  else direction = 'stable';

  return {
    direction,
    velocity: Math.round(velocity * 10) / 10,
  };
}

/**
 * Find optimal posting windows.
 */
function findBestTimes(posts: SubredditPost[]): PostingWindow {
  const activePosts = posts.filter(p => !p.removed_by_category);
  if (activePosts.length === 0) {
    return { bestHours: [], bestDays: [], worstHours: [] };
  }

  // Build hour and day performance maps
  const hourPerf = new Map<number, number[]>();
  const dayPerf = new Map<number, number[]>();

  for (let h = 0; h < 24; h++) hourPerf.set(h, []);
  for (let d = 0; d < 7; d++) dayPerf.set(d, []);

  for (const post of activePosts) {
    const date = new Date(post.created_utc * 1000);
    const hour = date.getUTCHours();
    const day = date.getUTCDay();

    hourPerf.get(hour)!.push(post.score);
    dayPerf.get(day)!.push(post.score);
  }

  // Rank hours by average score
  const hourRanking: Array<{ hour: number; avg: number; count: number }> = [];
  for (const [hour, scores] of hourPerf) {
    const avg = scores.length > 0
      ? scores.reduce((a, b) => a + b, 0) / scores.length
      : 0;
    hourRanking.push({ hour, avg, count: scores.length });
  }
  hourRanking.sort((a, b) => b.avg - a.avg);

  // Rank days by average score
  const dayRanking: Array<{ day: number; avg: number }> = [];
  for (const [day, scores] of dayPerf) {
    const avg = scores.length > 0
      ? scores.reduce((a, b) => a + b, 0) / scores.length
      : 0;
    dayRanking.push({ day, avg });
  }
  dayRanking.sort((a, b) => b.avg - a.avg);

  const bestHours = hourRanking.filter(h => h.count > 0).slice(0, 5).map(h => h.hour);
  const worstHours = hourRanking
    .filter(h => h.count > 0)
    .slice(-3)
    .map(h => h.hour);
  const bestDays = dayRanking.slice(0, 3).map(d => d.day);

  return { bestHours, bestDays, worstHours };
}

/**
 * Analyze content type performance.
 */
function analyzeContentPreferences(
  posts: SubredditPost[]
): ContentPreference[] {
  const activePosts = posts.filter(p => !p.removed_by_category);
  if (activePosts.length === 0) return [];

  // Group by content type
  const typeGroups = new Map<ContentType, Array<{ score: number; ratio: number }>>();

  for (const post of activePosts) {
    const type = classifyUrl(post.url);
    const group = typeGroups.get(type) || [];
    group.push({ score: post.score, ratio: post.upvote_ratio });
    typeGroups.set(type, group);
  }

  const overallAvg = activePosts.reduce((s, p) => s + p.score, 0) / activePosts.length;

  const preferences: ContentPreference[] = [];
  for (const [type, entries] of typeGroups) {
    const avgScore = entries.reduce((s, e) => s + e.score, 0) / entries.length;
    const avgRatio = entries.reduce((s, e) => s + e.ratio, 0) / entries.length;
    const performanceMultiplier = overallAvg > 0
      ? Math.round((avgScore / overallAvg) * 100) / 100
      : 1;

    preferences.push({
      type,
      avgScore: Math.round(avgScore * 10) / 10,
      postCount: entries.length,
      avgRatio: Math.round(avgRatio * 100) / 100,
      performanceMultiplier,
    });
  }

  // Sort by performance
  return preferences.sort((a, b) => b.performanceMultiplier - a.performanceMultiplier);
}

/**
 * Analyze removal patterns.
 */
function analyzeRemovalPatterns(posts: SubredditPost[]): RemovalPattern {
  const removed = posts.filter(p => p.removed_by_category != null);

  // Hour distribution
  const hourDistribution: Record<number, number> = {};
  for (const post of removed) {
    const hour = new Date(post.created_utc * 1000).getUTCHours();
    hourDistribution[hour] = (hourDistribution[hour] || 0) + 1;
  }

  // Reason breakdown
  const reasonBreakdown: Record<string, number> = {};
  for (const post of removed) {
    const reason = post.removed_by_category || 'unknown';
    reasonBreakdown[reason] = (reasonBreakdown[reason] || 0) + 1;
  }

  const removalRate = posts.length > 0 ? removed.length / posts.length : 0;

  return {
    hourDistribution,
    reasonBreakdown,
    avgTimeToRemoval: null, // Would need removal timestamp data
    removalRate: Math.round(removalRate * 1000) / 10,
  };
}

/**
 * Calculate overall recommendation score for posting to this subreddit.
 * Considers: saturation, mod strictness, engagement potential, removal risk.
 */
function computeRecommendationScore(
  saturation: SubredditIntelResult['saturation'],
  modStrictness: SubredditIntelResult['modStrictness'],
  posts: SubredditPost[]
): number {
  const activePosts = posts.filter(p => !p.removed_by_category);
  if (activePosts.length === 0) return 50;

  // Engagement potential: higher avg score = better
  const avgScore = activePosts.reduce((s, p) => s + p.score, 0) / activePosts.length;
  const engagementScore = clamp(Math.log2(avgScore + 1) * 15, 0, 40);

  // Low saturation bonus
  const saturationBonus = clamp(30 - saturation.score * 0.3, 0, 30);

  // Low mod strictness bonus
  const modBonus = clamp(20 - modStrictness.score * 0.2, 0, 20);

  // Upvote ratio bonus
  const avgRatio = activePosts.reduce((s, p) => s + p.upvote_ratio, 0) / activePosts.length;
  const ratioBonus = avgRatio * 10;

  return Math.round(clamp(engagementScore + saturationBonus + modBonus + ratioBonus, 0, 100));
}

// ---------------------------------------------------------------------------
// Main Analyzer
// ---------------------------------------------------------------------------

/**
 * Deep analysis of a subreddit's ecosystem.
 *
 * Pure function — no side effects, no DB calls.
 */
export function analyzeSubreddit(input: SubredditIntelInput): SubredditIntelResult {
  const { stats, posts } = input;

  const saturation = analyzeSaturation(posts, stats);
  const modStrictness = analyzeModStrictness(posts);
  const growthTrend = analyzeGrowthTrend(stats);
  const bestTimes = findBestTimes(posts);
  const contentPreferences = analyzeContentPreferences(posts);
  const removalPatterns = analyzeRemovalPatterns(posts);
  const recommendationScore = computeRecommendationScore(saturation, modStrictness, posts);

  return {
    subreddit: stats.name,
    saturation,
    modStrictness,
    growthTrend,
    bestTimes,
    contentPreferences,
    removalPatterns,
    recommendationScore,
  };
}
