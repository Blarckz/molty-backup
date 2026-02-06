/**
 * RTS Score™ — RedditPulse Tracking Score (0-100)
 *
 * Proprietary composite score measuring account health and performance.
 *
 * Weights:
 *   Account Health    25%  — age, verified email, suspension history
 *   Karma Velocity    20%  — karma growth rate over 7/30 days
 *   Removal Rate      20%  — % posts removed, weighted by recency
 *   Subreddit Standing 15% — diversity, quality of subs, ban history
 *   Shadowban Risk    10%  — signals indicating potential shadowban
 *   Content Diversity  10% — content types, posting patterns
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface AccountProfile {
  username: string;
  /** Account age in days */
  accountAgeDays: number;
  /** Whether the account has a verified email */
  hasVerifiedEmail: boolean;
  /** Number of times the account has been suspended */
  suspensionCount: number;
  /** Total link + comment karma */
  totalKarma: number;
  /** Is the account currently suspended? */
  isSuspended: boolean;
}

export interface Post {
  title: string;
  subreddit: string;
  score: number;
  upvote_ratio: number;
  num_comments: number;
  url: string;
  created_utc: number;
  removed_by_category: string | null;
  over_18: boolean;
  is_crosspostable: boolean;
}

export interface RemovalDetail {
  subreddit: string;
  reason: string;
  title: string;
  score: number;
  url: string;
}

export interface KarmaSnapshot {
  timestamp: number;
  karma: number;
}

export interface RTSBreakdown {
  health: number;
  velocity: number;
  removal: number;
  standing: number;
  shadowban: number;
  diversity: number;
}

export interface RTSResult {
  /** Overall RTS Score 0-100 */
  score: number;
  /** Component scores, each 0-100 */
  breakdown: RTSBreakdown;
  /** Score trend: positive = improving, negative = declining */
  trend: number;
  /** Letter grade A-F */
  grade: string;
}

export interface RTSInput {
  profile: AccountProfile;
  posts: Post[];
  removals: RemovalDetail[];
  /** Optional karma snapshots for velocity calculation */
  karmaSnapshots?: KarmaSnapshot[];
  /** Optional list of subreddits the account is banned from */
  bannedSubreddits?: string[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function normalize(value: number, min: number, max: number): number {
  if (max === min) return 50;
  return clamp(((value - min) / (max - min)) * 100, 0, 100);
}

function scoreToGrade(score: number): string {
  if (score >= 90) return 'A+';
  if (score >= 80) return 'A';
  if (score >= 70) return 'B';
  if (score >= 60) return 'C';
  if (score >= 50) return 'D';
  return 'F';
}

// ---------------------------------------------------------------------------
// Component Calculators
// ---------------------------------------------------------------------------

/**
 * Account Health (25%)
 * Factors: account age, verified email, suspension history, current status
 */
function computeHealthScore(profile: AccountProfile): number {
  if (profile.isSuspended) return 0;

  let score = 0;

  // Account age: 0-40 points
  // Accounts >365 days get full marks, <30 days are very low
  const ageFactor = clamp(profile.accountAgeDays / 365, 0, 1);
  score += ageFactor * 40;

  // Verified email: 0 or 25 points
  if (profile.hasVerifiedEmail) {
    score += 25;
  }

  // Suspension history: 35 -> 0 based on count
  // 0 suspensions = 35, 1 = 20, 2 = 10, 3+ = 0
  const suspensionPenalty = Math.min(profile.suspensionCount, 3);
  score += Math.max(0, 35 - suspensionPenalty * 12);

  return clamp(score, 0, 100);
}

/**
 * Karma Velocity (20%)
 * Measures how fast karma is growing. Uses snapshots if available,
 * otherwise estimates from post scores.
 */
function computeVelocityScore(
  posts: Post[],
  karmaSnapshots?: KarmaSnapshot[]
): number {
  const now = Date.now() / 1000;

  if (karmaSnapshots && karmaSnapshots.length >= 2) {
    // Use real snapshots
    const sorted = [...karmaSnapshots].sort((a, b) => a.timestamp - b.timestamp);
    const latest = sorted[sorted.length - 1];
    const earliest = sorted[0];
    const daysDiff = (latest.timestamp - earliest.timestamp) / 86400;
    if (daysDiff < 1) return 50;

    const karmaPerDay = (latest.karma - earliest.karma) / daysDiff;
    // Benchmark: 100 karma/day = excellent, 10 = decent, <0 = bad
    return normalize(karmaPerDay, -10, 200);
  }

  // Estimate from posts: karma earned in last 7 days vs 30 days
  const sevenDaysAgo = now - 7 * 86400;
  const thirtyDaysAgo = now - 30 * 86400;

  const recentPosts = posts.filter(p => p.created_utc >= sevenDaysAgo);
  const monthPosts = posts.filter(p => p.created_utc >= thirtyDaysAgo);

  const recentKarma = recentPosts.reduce((sum, p) => sum + p.score, 0);
  const monthKarma = monthPosts.reduce((sum, p) => sum + p.score, 0);

  const recentDays = Math.max(1, (now - sevenDaysAgo) / 86400);
  const monthDays = Math.max(1, (now - thirtyDaysAgo) / 86400);

  const recentRate = recentKarma / recentDays;
  const monthRate = monthKarma / monthDays;

  // Acceleration bonus: if recent rate > monthly rate, account is growing
  const acceleration = monthRate > 0 ? recentRate / monthRate : 1;
  const baseScore = normalize(recentRate, 0, 200);
  const accelerationBonus = acceleration > 1.5 ? 15 : acceleration > 1 ? 5 : 0;

  return clamp(baseScore + accelerationBonus, 0, 100);
}

/**
 * Removal Rate (20%)
 * Lower removal rate = higher score. Recent removals weighted more heavily.
 */
function computeRemovalScore(posts: Post[], removals: RemovalDetail[]): number {
  if (posts.length === 0) return 50;

  const now = Date.now() / 1000;

  // Calculate weighted removal rate — recent removals hurt more
  let weightedRemovals = 0;
  let totalWeight = 0;

  for (const post of posts) {
    const ageInDays = (now - post.created_utc) / 86400;
    // Recency weight: posts from last 7 days weight 3x, 30 days 2x, older 1x
    const weight = ageInDays <= 7 ? 3 : ageInDays <= 30 ? 2 : 1;
    totalWeight += weight;

    if (post.removed_by_category) {
      weightedRemovals += weight;
    }
  }

  const weightedRate = totalWeight > 0 ? weightedRemovals / totalWeight : 0;

  // Also factor in automod vs moderator removals
  const automodRemovals = removals.filter(r => r.reason === 'automod_filtered').length;
  const modRemovals = removals.filter(r => r.reason === 'moderator').length;

  // Automod removals are slightly less concerning (often fixable rule violations)
  const severityMultiplier = removals.length > 0
    ? 1 - (automodRemovals / removals.length) * 0.2
    : 1;

  const adjustedRate = weightedRate * severityMultiplier;

  // Score: 0% removal = 100, 50%+ removal = 0
  return clamp(100 - adjustedRate * 200, 0, 100);
}

/**
 * Subreddit Standing (15%)
 * Diversity of subreddits, quality, and ban history
 */
function computeStandingScore(
  posts: Post[],
  bannedSubreddits: string[]
): number {
  if (posts.length === 0) return 50;

  // Subreddit diversity: count unique subreddits (excluding u_ profile posts)
  const subreddits = new Set(
    posts
      .filter(p => !p.subreddit.startsWith('u_'))
      .map(p => p.subreddit)
  );
  const diversityCount = subreddits.size;

  // Diversity score: 1-5 subs = low, 10-20 = good, 30+ = excellent
  const diversityScore = normalize(diversityCount, 1, 40);

  // Ban penalty: each banned subreddit reduces score
  const banPenalty = Math.min(bannedSubreddits.length * 10, 40);

  // Subreddit quality heuristic: average score per subreddit
  const subScores = new Map<string, number[]>();
  for (const post of posts) {
    if (post.subreddit.startsWith('u_')) continue;
    const scores = subScores.get(post.subreddit) || [];
    scores.push(post.score);
    subScores.set(post.subreddit, scores);
  }

  let qualitySum = 0;
  let qualityCount = 0;
  for (const [, scores] of subScores) {
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    qualitySum += avg;
    qualityCount++;
  }

  const avgSubQuality = qualityCount > 0 ? qualitySum / qualityCount : 0;
  const qualityScore = normalize(avgSubQuality, 0, 100);

  return clamp((diversityScore * 0.5 + qualityScore * 0.5) - banPenalty, 0, 100);
}

/**
 * Shadowban Risk (10%)
 * Detect signals that indicate potential shadowban:
 * - All recent posts at score 1 with 0 comments
 * - Not crosspostable
 * - High removal rate with no explicit mod reason
 */
function computeShadowbanScore(posts: Post[]): number {
  if (posts.length === 0) return 50;

  const now = Date.now() / 1000;
  const recentPosts = posts.filter(p => p.created_utc >= now - 7 * 86400);

  if (recentPosts.length === 0) return 70; // No recent activity, moderate risk

  let riskSignals = 0;

  // Signal 1: High percentage of posts with score=1 and 0 comments (ghost posts)
  const ghostPosts = recentPosts.filter(
    p => p.score <= 1 && p.num_comments === 0 && !p.removed_by_category
  );
  const ghostRate = ghostPosts.length / recentPosts.length;
  if (ghostRate > 0.8) riskSignals += 3;
  else if (ghostRate > 0.5) riskSignals += 2;
  else if (ghostRate > 0.3) riskSignals += 1;

  // Signal 2: Not crosspostable (can indicate restrictions)
  const nonCrosspostable = recentPosts.filter(p => !p.is_crosspostable);
  const nonCrosspostRate = nonCrosspostable.length / recentPosts.length;
  if (nonCrosspostRate > 0.5) riskSignals += 2;
  else if (nonCrosspostRate > 0.2) riskSignals += 1;

  // Signal 3: Upvote ratios consistently very low on non-removed posts
  const activePosts = recentPosts.filter(p => !p.removed_by_category);
  if (activePosts.length > 0) {
    const avgRatio = activePosts.reduce((s, p) => s + p.upvote_ratio, 0) / activePosts.length;
    if (avgRatio < 0.5) riskSignals += 2;
    else if (avgRatio < 0.7) riskSignals += 1;
  }

  // Signal 4: Sudden drop in engagement compared to historical
  const olderPosts = posts.filter(
    p => p.created_utc < now - 7 * 86400 && p.created_utc >= now - 30 * 86400
  );
  if (olderPosts.length > 0 && recentPosts.length > 0) {
    const recentAvgScore = recentPosts.reduce((s, p) => s + p.score, 0) / recentPosts.length;
    const olderAvgScore = olderPosts.reduce((s, p) => s + p.score, 0) / olderPosts.length;
    if (olderAvgScore > 5 && recentAvgScore < olderAvgScore * 0.1) {
      riskSignals += 3; // Dramatic drop = strong shadowban signal
    }
  }

  // Higher signals = higher risk = lower score
  // Max signals ~10, each signal = ~10 points off
  return clamp(100 - riskSignals * 10, 0, 100);
}

/**
 * Content Diversity (10%)
 * Variety in content types and posting patterns
 */
function computeDiversityScore(posts: Post[]): number {
  if (posts.length === 0) return 50;

  // Content type detection from URLs
  const types = {
    redgifs: 0,
    redditGallery: 0,
    directImage: 0,
    other: 0,
  };

  for (const post of posts) {
    if (post.url.includes('redgifs.com')) types.redgifs++;
    else if (post.url.includes('reddit.com/gallery')) types.redditGallery++;
    else if (/\.(jpg|jpeg|png|gif|webp)/i.test(post.url) || post.url.includes('i.redd.it')) types.directImage++;
    else types.other++;
  }

  // Calculate entropy-like diversity
  const total = posts.length;
  const typeCounts = Object.values(types).filter(v => v > 0);
  const numTypes = typeCounts.length;

  // Shannon entropy normalized to 0-1
  let entropy = 0;
  for (const count of typeCounts) {
    const p = count / total;
    if (p > 0) entropy -= p * Math.log2(p);
  }
  const maxEntropy = Math.log2(4); // 4 possible types
  const normalizedEntropy = maxEntropy > 0 ? entropy / maxEntropy : 0;

  // Posting pattern: don't want all posts in same hour
  const hourCounts = new Array(24).fill(0);
  for (const post of posts) {
    const hour = new Date(post.created_utc * 1000).getUTCHours();
    hourCounts[hour]++;
  }
  const activeHours = hourCounts.filter(c => c > 0).length;
  const hourDiversity = normalize(activeHours, 1, 18);

  // Title variety — check for repetitive titles
  const titleWords = new Set<string>();
  for (const post of posts) {
    for (const word of post.title.toLowerCase().split(/\s+/)) {
      if (word.length > 3) titleWords.add(word);
    }
  }
  const titleDiversity = normalize(titleWords.size / Math.max(1, posts.length), 0.5, 3);

  return clamp(
    normalizedEntropy * 30 +
    normalize(numTypes, 1, 4) * 20 +
    hourDiversity * 25 +
    titleDiversity * 25,
    0, 100
  );
}

// ---------------------------------------------------------------------------
// Trend Calculation
// ---------------------------------------------------------------------------

/**
 * Calculate score trend by comparing recent performance to historical.
 * Returns a number from -100 to +100.
 */
function computeTrend(posts: Post[]): number {
  const now = Date.now() / 1000;
  const recentPosts = posts.filter(p => p.created_utc >= now - 7 * 86400);
  const olderPosts = posts.filter(
    p => p.created_utc < now - 7 * 86400 && p.created_utc >= now - 30 * 86400
  );

  if (recentPosts.length === 0 || olderPosts.length === 0) return 0;

  const recentAvg = recentPosts.reduce((s, p) => s + p.score, 0) / recentPosts.length;
  const olderAvg = olderPosts.reduce((s, p) => s + p.score, 0) / olderPosts.length;

  if (olderAvg === 0) return recentAvg > 0 ? 10 : 0;

  const change = ((recentAvg - olderAvg) / olderAvg) * 100;
  return clamp(change, -100, 100);
}

// ---------------------------------------------------------------------------
// Main Calculator
// ---------------------------------------------------------------------------

const WEIGHTS = {
  health: 0.25,
  velocity: 0.20,
  removal: 0.20,
  standing: 0.15,
  shadowban: 0.10,
  diversity: 0.10,
} as const;

/**
 * Compute the RTS Score™ for an account.
 *
 * Pure function — no side effects, no DB calls.
 */
export function computeRTSScore(input: RTSInput): RTSResult {
  const { profile, posts, removals, karmaSnapshots, bannedSubreddits = [] } = input;

  const breakdown: RTSBreakdown = {
    health: computeHealthScore(profile),
    velocity: computeVelocityScore(posts, karmaSnapshots),
    removal: computeRemovalScore(posts, removals),
    standing: computeStandingScore(posts, bannedSubreddits),
    shadowban: computeShadowbanScore(posts),
    diversity: computeDiversityScore(posts),
  };

  const score = Math.round(
    breakdown.health * WEIGHTS.health +
    breakdown.velocity * WEIGHTS.velocity +
    breakdown.removal * WEIGHTS.removal +
    breakdown.standing * WEIGHTS.standing +
    breakdown.shadowban * WEIGHTS.shadowban +
    breakdown.diversity * WEIGHTS.diversity
  );

  const trend = computeTrend(posts);
  const grade = scoreToGrade(score);

  return {
    score: clamp(score, 0, 100),
    breakdown,
    trend: Math.round(trend * 10) / 10,
    grade,
  };
}
