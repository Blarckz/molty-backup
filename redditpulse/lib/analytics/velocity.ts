/**
 * Velocity Tracking
 *
 * Track momentum and acceleration of account performance:
 * - Karma velocity (karma/day, moving averages)
 * - Post score velocity (trending up or down)
 * - Upvote acceleration curve (time-to-peak analysis)
 * - Growth indicators (accelerating vs decelerating vs stable)
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface KarmaSnapshot {
  timestamp: number;
  karma: number;
}

export interface ScoredPost {
  score: number;
  created_utc: number;
  num_comments: number;
  upvote_ratio: number;
}

export type VelocityTrend = 'accelerating' | 'stable' | 'decelerating';

export interface VelocityResult {
  /** Karma gained per day (7-day moving average) */
  karmaVelocity: number;
  /** Average post score trend (positive = improving, negative = declining) */
  scoreVelocity: number;
  /** Rate of change of velocity (second derivative) */
  acceleration: number;
  /** Overall trend classification */
  trend: VelocityTrend;
  /** Average hours until a post reaches peak score */
  peakTime: number;
  /** Detailed velocity over time windows */
  windows: VelocityWindows;
}

export interface VelocityWindows {
  /** Karma per day over last 24h */
  daily: number;
  /** Karma per day over last 7d */
  weekly: number;
  /** Karma per day over last 30d */
  monthly: number;
}

export interface VelocityInput {
  /** Time-series karma snapshots (at least 2 recommended) */
  karmaSnapshots: KarmaSnapshot[];
  /** Posts with scores and timestamps */
  posts: ScoredPost[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Compute a simple moving average over a sliding window.
 */
function movingAverage(values: number[], windowSize: number): number[] {
  if (values.length === 0) return [];
  const result: number[] = [];
  for (let i = 0; i < values.length; i++) {
    const start = Math.max(0, i - windowSize + 1);
    const window = values.slice(start, i + 1);
    result.push(window.reduce((a, b) => a + b, 0) / window.length);
  }
  return result;
}

/**
 * Compute linear regression slope over (x, y) pairs.
 * Returns the slope (rate of change per unit x).
 */
function linearSlope(points: Array<{ x: number; y: number }>): number {
  const n = points.length;
  if (n < 2) return 0;

  const sumX = points.reduce((s, p) => s + p.x, 0);
  const sumY = points.reduce((s, p) => s + p.y, 0);
  const sumXY = points.reduce((s, p) => s + p.x * p.y, 0);
  const sumX2 = points.reduce((s, p) => s + p.x * p.x, 0);

  const denominator = n * sumX2 - sumX * sumX;
  if (denominator === 0) return 0;

  return (n * sumXY - sumX * sumY) / denominator;
}

// ---------------------------------------------------------------------------
// Component Calculators
// ---------------------------------------------------------------------------

/**
 * Calculate karma velocity from snapshots.
 * Returns karma per day using 7-day moving average methodology.
 */
function computeKarmaVelocity(snapshots: KarmaSnapshot[]): {
  velocity: number;
  windows: VelocityWindows;
} {
  if (snapshots.length < 2) {
    return { velocity: 0, windows: { daily: 0, weekly: 0, monthly: 0 } };
  }

  const sorted = [...snapshots].sort((a, b) => a.timestamp - b.timestamp);
  const now = Date.now() / 1000;

  // Calculate velocity for different windows
  function velocityInWindow(windowSeconds: number): number {
    const cutoff = now - windowSeconds;
    const windowSnapshots = sorted.filter(s => s.timestamp >= cutoff);
    if (windowSnapshots.length < 2) {
      // Fall back to closest snapshots if not enough in window
      const closest = sorted.filter(s => s.timestamp >= cutoff - windowSeconds);
      if (closest.length < 2) return 0;
      const first = closest[0];
      const last = closest[closest.length - 1];
      const days = (last.timestamp - first.timestamp) / 86400;
      return days > 0 ? (last.karma - first.karma) / days : 0;
    }

    const first = windowSnapshots[0];
    const last = windowSnapshots[windowSnapshots.length - 1];
    const days = (last.timestamp - first.timestamp) / 86400;
    return days > 0 ? (last.karma - first.karma) / days : 0;
  }

  const windows: VelocityWindows = {
    daily: velocityInWindow(86400),
    weekly: velocityInWindow(7 * 86400),
    monthly: velocityInWindow(30 * 86400),
  };

  // Primary velocity = 7-day moving average
  // Compute daily karma deltas and smooth
  const dailyDeltas: number[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const days = (sorted[i].timestamp - sorted[i - 1].timestamp) / 86400;
    if (days > 0) {
      dailyDeltas.push((sorted[i].karma - sorted[i - 1].karma) / days);
    }
  }

  const smoothed = movingAverage(dailyDeltas, 7);
  const velocity = smoothed.length > 0 ? smoothed[smoothed.length - 1] : 0;

  return { velocity, windows };
}

/**
 * Calculate post score velocity: is the average post score trending up or down?
 */
function computeScoreVelocity(posts: ScoredPost[]): number {
  if (posts.length < 3) return 0;

  const sorted = [...posts].sort((a, b) => a.created_utc - b.created_utc);

  // Convert to (day_index, score) pairs for regression
  const baseTime = sorted[0].created_utc;
  const points = sorted.map(p => ({
    x: (p.created_utc - baseTime) / 86400, // days since first post
    y: p.score,
  }));

  // Linear regression slope = score change per day
  return Math.round(linearSlope(points) * 100) / 100;
}

/**
 * Calculate acceleration: is velocity itself changing?
 * Compares recent velocity to older velocity.
 */
function computeAcceleration(posts: ScoredPost[]): number {
  if (posts.length < 6) return 0;

  const sorted = [...posts].sort((a, b) => a.created_utc - b.created_utc);
  const midpoint = Math.floor(sorted.length / 2);

  const firstHalf = sorted.slice(0, midpoint);
  const secondHalf = sorted.slice(midpoint);

  const baseTimeFirst = firstHalf[0].created_utc;
  const firstSlope = linearSlope(
    firstHalf.map(p => ({
      x: (p.created_utc - baseTimeFirst) / 86400,
      y: p.score,
    }))
  );

  const baseTimeSecond = secondHalf[0].created_utc;
  const secondSlope = linearSlope(
    secondHalf.map(p => ({
      x: (p.created_utc - baseTimeSecond) / 86400,
      y: p.score,
    }))
  );

  return Math.round((secondSlope - firstSlope) * 100) / 100;
}

/**
 * Classify the overall trend.
 */
function classifyTrend(
  scoreVelocity: number,
  acceleration: number
): VelocityTrend {
  // Account for both velocity and acceleration
  const momentumSignal = scoreVelocity * 0.6 + acceleration * 0.4;

  if (momentumSignal > 0.5) return 'accelerating';
  if (momentumSignal < -0.5) return 'decelerating';
  return 'stable';
}

/**
 * Estimate average time-to-peak for posts.
 * Since we don't have time-series score data per post, we use a heuristic:
 * posts with higher upvote_ratio tend to peak faster.
 * We estimate peak time based on score magnitude and comment activity.
 */
function estimatePeakTime(posts: ScoredPost[]): number {
  if (posts.length === 0) return 0;

  // Heuristic model based on Reddit engagement patterns:
  // - Low score posts (1-10): peak in ~1-2 hours
  // - Medium score posts (10-100): peak in ~4-8 hours
  // - High score posts (100+): peak in ~12-24 hours
  // - Very high (1000+): peak in ~24-48 hours
  //
  // Adjusted by upvote_ratio (higher ratio = faster peak)
  const peakEstimates = posts.map(p => {
    let baseHours: number;
    if (p.score <= 10) baseHours = 1.5;
    else if (p.score <= 50) baseHours = 4;
    else if (p.score <= 200) baseHours = 8;
    else if (p.score <= 1000) baseHours = 18;
    else baseHours = 36;

    // Higher ratio = faster peak
    const ratioMultiplier = p.upvote_ratio > 0.9 ? 0.8 : p.upvote_ratio > 0.7 ? 1.0 : 1.3;
    // More comments = longer engagement window
    const commentMultiplier = p.num_comments > 10 ? 1.3 : p.num_comments > 3 ? 1.1 : 1.0;

    return baseHours * ratioMultiplier * commentMultiplier;
  });

  const avgPeakHours = peakEstimates.reduce((a, b) => a + b, 0) / peakEstimates.length;
  return Math.round(avgPeakHours * 10) / 10;
}

// ---------------------------------------------------------------------------
// Main Calculator
// ---------------------------------------------------------------------------

/**
 * Track velocity and acceleration of account performance.
 *
 * Pure function — no side effects, no DB calls.
 */
export function computeVelocity(input: VelocityInput): VelocityResult {
  const { karmaSnapshots, posts } = input;

  const { velocity: karmaVelocity, windows } = computeKarmaVelocity(karmaSnapshots);
  const scoreVelocity = computeScoreVelocity(posts);
  const acceleration = computeAcceleration(posts);
  const trend = classifyTrend(scoreVelocity, acceleration);
  const peakTime = estimatePeakTime(posts);

  return {
    karmaVelocity: Math.round(karmaVelocity * 100) / 100,
    scoreVelocity,
    acceleration,
    trend,
    peakTime,
    windows,
  };
}
