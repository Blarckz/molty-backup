/**
 * Percentile Rankings
 *
 * Compare an account against all tracked accounts — globally, per subreddit,
 * and across different time windows.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AccountStats {
  username: string;
  totalKarma: number;
  totalPosts: number;
  removedCount: number;
  avgScore: number;
  topScore: number;
  subredditsPosted: string[];
  /** Posts with scores and timestamps for time-window analysis */
  posts: Array<{
    subreddit: string;
    score: number;
    created_utc: number;
    removed_by_category: string | null;
  }>;
}

export interface BenchmarkEntry {
  username: string;
  totalKarma: number;
  totalPosts: number;
  removedCount: number;
  avgScore: number;
  topScore: number;
  subredditsPosted: string[];
  posts: Array<{
    subreddit: string;
    score: number;
    created_utc: number;
    removed_by_category: string | null;
  }>;
}

export interface PostScorePercentiles {
  /** Percentile based on last 24h post scores */
  daily: number;
  /** Percentile based on last 7d post scores */
  weekly: number;
  /** Percentile based on last 30d post scores */
  monthly: number;
  /** Percentile based on all-time post scores */
  allTime: number;
}

export interface PercentileResult {
  /** Global percentile across all tracked accounts (0-100) */
  global: number;
  /** Percentile per subreddit the account posts in */
  perSubreddit: Record<string, number>;
  /** Post score percentiles across time windows */
  postScore: PostScorePercentiles;
  /** Removal rate percentile (higher = fewer removals = better) */
  removalRate: number;
  /** Activity percentile (posts per day) */
  activity: number;
  /** Global ranking among NSFW creators */
  nsfwRank: number;
}

export interface PercentileInput {
  account: AccountStats;
  benchmarks: BenchmarkEntry[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Compute percentile rank of a value within a sorted array.
 * Uses the "percentage of values below" method.
 */
function percentileOf(value: number, values: number[]): number {
  if (values.length === 0) return 50;
  const below = values.filter(v => v < value).length;
  const equal = values.filter(v => v === value).length;
  // Use midpoint of equal values for fairer ranking
  return ((below + equal * 0.5) / values.length) * 100;
}

function getPostsInWindow(
  posts: Array<{ score: number; created_utc: number }>,
  windowSeconds: number
): number[] {
  const cutoff = Date.now() / 1000 - windowSeconds;
  return posts
    .filter(p => p.created_utc >= cutoff)
    .map(p => p.score);
}

function avgOfScores(scores: number[]): number {
  if (scores.length === 0) return 0;
  return scores.reduce((a, b) => a + b, 0) / scores.length;
}

// ---------------------------------------------------------------------------
// Component Calculators
// ---------------------------------------------------------------------------

/**
 * Global percentile: compare account's avg score against all benchmarks
 */
function computeGlobalPercentile(
  account: AccountStats,
  benchmarks: BenchmarkEntry[]
): number {
  const allAvgScores = benchmarks.map(b => b.avgScore);
  return Math.round(percentileOf(account.avgScore, allAvgScores) * 10) / 10;
}

/**
 * Per-subreddit percentile: compare post scores within each subreddit
 */
function computeSubredditPercentiles(
  account: AccountStats,
  benchmarks: BenchmarkEntry[]
): Record<string, number> {
  const result: Record<string, number> = {};

  // Build a map of subreddit -> all post scores from benchmarks
  const subredditScores = new Map<string, number[]>();
  for (const benchmark of benchmarks) {
    for (const post of benchmark.posts) {
      const scores = subredditScores.get(post.subreddit) || [];
      scores.push(post.score);
      subredditScores.set(post.subreddit, scores);
    }
  }

  // For each subreddit the account posts in, compute their percentile
  for (const sub of account.subredditsPosted) {
    const accountPostsInSub = account.posts
      .filter(p => p.subreddit === sub)
      .map(p => p.score);

    if (accountPostsInSub.length === 0) continue;

    const accountAvg = avgOfScores(accountPostsInSub);
    const allScoresInSub = subredditScores.get(sub) || [];

    // Compare account's average in this sub against all post scores
    const allAvgsPerAccount = new Map<string, number[]>();

    // Group benchmark posts by username per subreddit
    for (const benchmark of benchmarks) {
      const benchPosts = benchmark.posts
        .filter(p => p.subreddit === sub)
        .map(p => p.score);
      if (benchPosts.length > 0) {
        const existing = allAvgsPerAccount.get(benchmark.username) || [];
        existing.push(...benchPosts);
        allAvgsPerAccount.set(benchmark.username, existing);
      }
    }

    const avgScoresInSub = Array.from(allAvgsPerAccount.values()).map(avgOfScores);
    result[sub] = Math.round(percentileOf(accountAvg, avgScoresInSub) * 10) / 10;
  }

  return result;
}

/**
 * Post score percentiles across time windows
 */
function computePostScorePercentiles(
  account: AccountStats,
  benchmarks: BenchmarkEntry[]
): PostScorePercentiles {
  const DAY = 86400;

  const windows = {
    daily: 1 * DAY,
    weekly: 7 * DAY,
    monthly: 30 * DAY,
    allTime: Infinity,
  } as const;

  const result: Record<string, number> = {};

  for (const [windowName, windowSec] of Object.entries(windows)) {
    // Get account's avg post score in window
    const accountScores = windowSec === Infinity
      ? account.posts.map(p => p.score)
      : getPostsInWindow(account.posts, windowSec);
    const accountAvg = avgOfScores(accountScores);

    // Get all benchmark avgs in same window
    const benchmarkAvgs = benchmarks.map(b => {
      const scores = windowSec === Infinity
        ? b.posts.map(p => p.score)
        : getPostsInWindow(b.posts, windowSec);
      return avgOfScores(scores);
    });

    result[windowName] = Math.round(percentileOf(accountAvg, benchmarkAvgs) * 10) / 10;
  }

  return result as unknown as PostScorePercentiles;
}

/**
 * Removal rate percentile — inverted so lower removal rate = higher percentile
 */
function computeRemovalPercentile(
  account: AccountStats,
  benchmarks: BenchmarkEntry[]
): number {
  const accountRate = account.totalPosts > 0
    ? account.removedCount / account.totalPosts
    : 0;

  const benchmarkRates = benchmarks.map(b =>
    b.totalPosts > 0 ? b.removedCount / b.totalPosts : 0
  );

  // Invert: lower rate should give higher percentile
  // So we measure "% of accounts with WORSE (higher) removal rate"
  const betterThan = benchmarkRates.filter(r => r > accountRate).length;
  const equal = benchmarkRates.filter(r => r === accountRate).length;

  if (benchmarkRates.length === 0) return 50;
  return Math.round(((betterThan + equal * 0.5) / benchmarkRates.length) * 100 * 10) / 10;
}

/**
 * Activity percentile: posts per day
 */
function computeActivityPercentile(
  account: AccountStats,
  benchmarks: BenchmarkEntry[]
): number {
  const now = Date.now() / 1000;

  function postsPerDay(
    posts: Array<{ created_utc: number }>
  ): number {
    if (posts.length === 0) return 0;
    const timestamps = posts.map(p => p.created_utc);
    const earliest = Math.min(...timestamps);
    const days = Math.max(1, (now - earliest) / 86400);
    return posts.length / days;
  }

  const accountRate = postsPerDay(account.posts);
  const benchmarkRates = benchmarks.map(b => postsPerDay(b.posts));

  return Math.round(percentileOf(accountRate, benchmarkRates) * 10) / 10;
}

/**
 * NSFW creator ranking: composite of avg score, post volume, and engagement
 */
function computeNSFWRank(
  account: AccountStats,
  benchmarks: BenchmarkEntry[]
): number {
  // Composite metric: avg_score × log(total_posts + 1) × (1 - removal_rate)
  function nsfwMetric(stats: { avgScore: number; totalPosts: number; removedCount: number }): number {
    const removalRate = stats.totalPosts > 0 ? stats.removedCount / stats.totalPosts : 0;
    return stats.avgScore * Math.log2(stats.totalPosts + 1) * (1 - removalRate);
  }

  const accountMetric = nsfwMetric({
    avgScore: account.avgScore,
    totalPosts: account.totalPosts,
    removedCount: account.removedCount,
  });

  const benchmarkMetrics = benchmarks.map(b =>
    nsfwMetric({
      avgScore: b.avgScore,
      totalPosts: b.totalPosts,
      removedCount: b.removedCount,
    })
  );

  return Math.round(percentileOf(accountMetric, benchmarkMetrics) * 10) / 10;
}

// ---------------------------------------------------------------------------
// Main Calculator
// ---------------------------------------------------------------------------

/**
 * Compute percentile rankings for an account against benchmark data.
 *
 * Pure function — no side effects, no DB calls.
 */
export function computePercentiles(input: PercentileInput): PercentileResult {
  const { account, benchmarks } = input;

  return {
    global: computeGlobalPercentile(account, benchmarks),
    perSubreddit: computeSubredditPercentiles(account, benchmarks),
    postScore: computePostScorePercentiles(account, benchmarks),
    removalRate: computeRemovalPercentile(account, benchmarks),
    activity: computeActivityPercentile(account, benchmarks),
    nsfwRank: computeNSFWRank(account, benchmarks),
  };
}
