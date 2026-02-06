/**
 * Best Posting Times Analysis
 *
 * Analyze historical post performance to determine optimal posting windows:
 * - Per-subreddit best hours (UTC)
 * - Day of week analysis
 * - Competition avoidance (don't compete with top posters)
 * - Subreddit timezone bias detection
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface PostPerformance {
  subreddit: string;
  score: number;
  upvote_ratio: number;
  num_comments: number;
  created_utc: number;
  /** Username of the poster (for competition analysis) */
  username?: string;
}

export interface HeatmapCell {
  /** Day of week: 0 = Sunday, 6 = Saturday */
  day: number;
  /** Hour in UTC (0-23) */
  hour: number;
  /** Average post score for this slot */
  avgScore: number;
  /** Number of posts in this slot */
  postCount: number;
  /** Average upvote ratio for this slot */
  avgRatio: number;
}

export interface PostingTimesResult {
  /** Top 5 best hours to post (UTC, 0-23) */
  bestHours: number[];
  /** Top 3 best days to post (0=Sunday, 6=Saturday) */
  bestDays: number[];
  /** Full 7×24 heatmap of performance */
  heatmap: HeatmapCell[];
  /** Hours to avoid (low performance or high competition) */
  avoidHours: number[];
  /** Detected timezone bias of the subreddit audience */
  estimatedTimezone: string;
  /** Confidence in recommendations */
  confidence: 'low' | 'medium' | 'high';
}

export interface PostingTimesInput {
  /** Post performance data with timestamps */
  posts: PostPerformance[];
  /** Optional: limit analysis to specific subreddit */
  subreddit?: string;
  /** Optional: posts from competing accounts (for competition avoidance) */
  competitorPosts?: PostPerformance[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Get day of week and hour from Unix timestamp.
 */
function getTimeSlot(utcTimestamp: number): { day: number; hour: number } {
  const date = new Date(utcTimestamp * 1000);
  return {
    day: date.getUTCDay(), // 0 = Sunday
    hour: date.getUTCHours(),
  };
}

/**
 * Initialize empty 7×24 grid.
 */
function createEmptyGrid(): Map<string, { scores: number[]; ratios: number[] }> {
  const grid = new Map<string, { scores: number[]; ratios: number[] }>();
  for (let day = 0; day < 7; day++) {
    for (let hour = 0; hour < 24; hour++) {
      grid.set(`${day}-${hour}`, { scores: [], ratios: [] });
    }
  }
  return grid;
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

// ---------------------------------------------------------------------------
// Analysis Functions
// ---------------------------------------------------------------------------

/**
 * Build performance heatmap from posts.
 */
function buildHeatmap(posts: PostPerformance[]): HeatmapCell[] {
  const grid = createEmptyGrid();

  for (const post of posts) {
    const { day, hour } = getTimeSlot(post.created_utc);
    const key = `${day}-${hour}`;
    const cell = grid.get(key);
    if (cell) {
      cell.scores.push(post.score);
      cell.ratios.push(post.upvote_ratio);
    }
  }

  const heatmap: HeatmapCell[] = [];
  for (let day = 0; day < 7; day++) {
    for (let hour = 0; hour < 24; hour++) {
      const key = `${day}-${hour}`;
      const cell = grid.get(key)!;
      const postCount = cell.scores.length;

      // Use median instead of mean to reduce impact of viral outliers
      const avgScore = postCount > 0 ? median(cell.scores) : 0;
      const avgRatio = postCount > 0
        ? cell.ratios.reduce((a, b) => a + b, 0) / postCount
        : 0;

      heatmap.push({ day, hour, avgScore, postCount, avgRatio });
    }
  }

  return heatmap;
}

/**
 * Find the best hours to post based on heatmap performance.
 * Considers both score AND data volume (more data = more confidence).
 */
function findBestHours(heatmap: HeatmapCell[]): number[] {
  // Aggregate across all days for each hour
  const hourStats = new Map<number, { totalScore: number; totalPosts: number; avgRatio: number }>();

  for (let h = 0; h < 24; h++) {
    hourStats.set(h, { totalScore: 0, totalPosts: 0, avgRatio: 0 });
  }

  for (const cell of heatmap) {
    const stats = hourStats.get(cell.hour)!;
    stats.totalScore += cell.avgScore * cell.postCount; // weighted by volume
    stats.totalPosts += cell.postCount;
    stats.avgRatio += cell.avgRatio;
  }

  // Score each hour: weighted average performance with confidence bonus
  const hourRankings: Array<{ hour: number; score: number }> = [];
  for (const [hour, stats] of hourStats) {
    if (stats.totalPosts === 0) {
      hourRankings.push({ hour, score: 0 });
      continue;
    }

    const avgPerformance = stats.totalScore / stats.totalPosts;
    const avgRatio = stats.avgRatio / 7; // normalize across days

    // Confidence bonus: more data points = more trustworthy
    const confidenceMultiplier = Math.min(1, Math.log2(stats.totalPosts + 1) / 4);

    const finalScore = avgPerformance * confidenceMultiplier * (0.7 + avgRatio * 0.3);
    hourRankings.push({ hour, score: finalScore });
  }

  return hourRankings
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map(r => r.hour);
}

/**
 * Find the best days of the week to post.
 */
function findBestDays(heatmap: HeatmapCell[]): number[] {
  const dayStats = new Map<number, { totalScore: number; totalPosts: number }>();

  for (let d = 0; d < 7; d++) {
    dayStats.set(d, { totalScore: 0, totalPosts: 0 });
  }

  for (const cell of heatmap) {
    const stats = dayStats.get(cell.day)!;
    stats.totalScore += cell.avgScore * cell.postCount;
    stats.totalPosts += cell.postCount;
  }

  const dayRankings: Array<{ day: number; score: number }> = [];
  for (const [day, stats] of dayStats) {
    const avgScore = stats.totalPosts > 0 ? stats.totalScore / stats.totalPosts : 0;
    dayRankings.push({ day, score: avgScore });
  }

  return dayRankings
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(r => r.day);
}

/**
 * Determine hours to avoid:
 * - Hours with consistently poor performance
 * - Hours with high competition (if competitor data available)
 */
function findAvoidHours(
  heatmap: HeatmapCell[],
  competitorPosts?: PostPerformance[]
): number[] {
  const avoidSet = new Set<number>();

  // Low performance hours: bottom 25% by average score (with sufficient data)
  const hourAvgs: Array<{ hour: number; avg: number; count: number }> = [];
  for (let h = 0; h < 24; h++) {
    const cells = heatmap.filter(c => c.hour === h);
    const totalScore = cells.reduce((s, c) => s + c.avgScore * c.postCount, 0);
    const totalPosts = cells.reduce((s, c) => s + c.postCount, 0);
    hourAvgs.push({
      hour: h,
      avg: totalPosts > 0 ? totalScore / totalPosts : 0,
      count: totalPosts,
    });
  }

  // Only consider hours with some data
  const withData = hourAvgs.filter(h => h.count > 0);
  if (withData.length > 0) {
    const sorted = [...withData].sort((a, b) => a.avg - b.avg);
    const bottomQuartile = sorted.slice(0, Math.max(1, Math.floor(sorted.length * 0.25)));
    for (const h of bottomQuartile) {
      avoidSet.add(h.hour);
    }
  }

  // Competition hours: when top competitors post most frequently
  if (competitorPosts && competitorPosts.length > 0) {
    const competitorHourCounts = new Array(24).fill(0);
    for (const post of competitorPosts) {
      const { hour } = getTimeSlot(post.created_utc);
      competitorHourCounts[hour]++;
    }

    const maxCompetitorPosts = Math.max(...competitorHourCounts);
    const threshold = maxCompetitorPosts * 0.7;

    for (let h = 0; h < 24; h++) {
      if (competitorHourCounts[h] >= threshold && competitorHourCounts[h] > 2) {
        avoidSet.add(h);
      }
    }
  }

  return [...avoidSet].sort((a, b) => a - b);
}

/**
 * Estimate the primary timezone of a subreddit's audience
 * based on when posts get the most engagement.
 */
function estimateSubredditTimezone(heatmap: HeatmapCell[]): string {
  // Find the peak engagement hour in UTC
  const hourAvgs = new Array(24).fill(0);
  const hourCounts = new Array(24).fill(0);

  for (const cell of heatmap) {
    hourAvgs[cell.hour] += cell.avgScore * cell.postCount;
    hourCounts[cell.hour] += cell.postCount;
  }

  let peakHour = 0;
  let peakValue = 0;
  for (let h = 0; h < 24; h++) {
    const avg = hourCounts[h] > 0 ? hourAvgs[h] / hourCounts[h] : 0;
    if (avg > peakValue) {
      peakValue = avg;
      peakHour = h;
    }
  }

  // Peak engagement on Reddit NSFW subs typically happens in evening
  // (18:00-23:00 local time). If peak is at UTC X, the audience is
  // likely in timezone where X maps to ~20:00 local.
  const estimatedOffset = (20 - peakHour + 24) % 24;
  const offsetHours = estimatedOffset > 12 ? estimatedOffset - 24 : estimatedOffset;

  // Map to common timezone names
  if (offsetHours >= -5 && offsetHours <= -4) return 'US/Eastern (UTC-5)';
  if (offsetHours >= -8 && offsetHours <= -7) return 'US/Pacific (UTC-8)';
  if (offsetHours >= -6 && offsetHours <= -5) return 'US/Central (UTC-6)';
  if (offsetHours >= 0 && offsetHours <= 1) return 'Europe/London (UTC+0)';
  if (offsetHours >= 1 && offsetHours <= 2) return 'Europe/Berlin (UTC+1)';
  if (offsetHours >= 5 && offsetHours <= 6) return 'Asia/Kolkata (UTC+5:30)';
  if (offsetHours >= 8 && offsetHours <= 9) return 'Asia/Tokyo (UTC+9)';
  if (offsetHours >= 10 && offsetHours <= 11) return 'Australia/Sydney (UTC+10)';

  return `UTC${offsetHours >= 0 ? '+' : ''}${offsetHours}`;
}

/**
 * Assess confidence in the analysis.
 */
function assessConfidence(posts: PostPerformance[]): 'low' | 'medium' | 'high' {
  if (posts.length >= 100) return 'high';
  if (posts.length >= 30) return 'medium';
  return 'low';
}

// ---------------------------------------------------------------------------
// Main Analyzer
// ---------------------------------------------------------------------------

/**
 * Analyze posting times for maximum engagement.
 *
 * Pure function — no side effects, no DB calls.
 */
export function analyzeBestPostingTimes(input: PostingTimesInput): PostingTimesResult {
  const { posts, subreddit, competitorPosts } = input;

  // Filter to specific subreddit if requested
  const filteredPosts = subreddit
    ? posts.filter(p => p.subreddit === subreddit)
    : posts;

  if (filteredPosts.length === 0) {
    return {
      bestHours: [],
      bestDays: [],
      heatmap: buildHeatmap([]),
      avoidHours: [],
      estimatedTimezone: 'Unknown',
      confidence: 'low',
    };
  }

  const heatmap = buildHeatmap(filteredPosts);
  const bestHours = findBestHours(heatmap);
  const bestDays = findBestDays(heatmap);
  const avoidHours = findAvoidHours(heatmap, competitorPosts);
  const estimatedTimezone = estimateSubredditTimezone(heatmap);
  const confidence = assessConfidence(filteredPosts);

  return {
    bestHours,
    bestDays,
    heatmap,
    avoidHours,
    estimatedTimezone,
    confidence,
  };
}
