/**
 * Ban Wave Detection
 *
 * Detect mass removal events across subreddits by monitoring removal
 * counts per subreddit per time window and alerting when spikes occur.
 *
 * Classification types:
 *   - mod_crackdown:     Moderators manually removing many posts
 *   - admin_action:      Reddit admin intervention (site-wide)
 *   - automod_rule:      Automod rule change catching existing posts
 *   - spam_wave:         Mass spam triggering aggressive filtering
 *   - verification_sweep: Verification requirement enforcement
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface RemovalEvent {
  /** Account username */
  username: string;
  /** Subreddit where removal occurred */
  subreddit: string;
  /** Reason for removal */
  reason: string;
  /** When the removal was detected (Unix timestamp) */
  detectedAt: number;
  /** Original post title */
  title: string;
  /** Post score at time of removal */
  score: number;
}

export type BanWaveSeverity = 'low' | 'medium' | 'high';

export type BanWaveType =
  | 'mod_crackdown'
  | 'admin_action'
  | 'automod_rule'
  | 'spam_wave'
  | 'verification_sweep'
  | 'unknown';

export interface SubredditWaveDetail {
  subreddit: string;
  removalCount: number;
  /** Ratio of current removals vs baseline */
  spikeMultiplier: number;
  affectedAccounts: string[];
  primaryReason: string;
}

export interface BanWaveResult {
  /** Whether a ban wave is currently detected */
  isActive: boolean;
  /** Subreddits affected by the wave */
  affectedSubreddits: string[];
  /** Overall severity */
  severity: BanWaveSeverity;
  /** Classified type of the wave */
  type: BanWaveType;
  /** When the wave started (ISO string) */
  startedAt: string;
  /** Per-subreddit details */
  details: SubredditWaveDetail[];
  /** Number of accounts affected */
  affectedAccountCount: number;
  /** Recommended actions */
  recommendations: string[];
}

export interface BanWaveInput {
  /** All removal events across tracked accounts */
  removalEvents: RemovalEvent[];
  /** Time window in hours to analyze (default: 24) */
  windowHours?: number;
  /** Historical average removals per subreddit per day (baseline) */
  baselineRemovals?: Record<string, number>;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Group events by a key function.
 */
function groupBy<T>(items: T[], keyFn: (item: T) => string): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = keyFn(item);
    const group = groups.get(key) || [];
    group.push(item);
    groups.set(key, group);
  }
  return groups;
}

/**
 * Get the most common value in an array.
 */
function mode(values: string[]): string {
  const counts = new Map<string, number>();
  for (const v of values) {
    counts.set(v, (counts.get(v) || 0) + 1);
  }
  let maxCount = 0;
  let maxValue = values[0] || 'unknown';
  for (const [value, count] of counts) {
    if (count > maxCount) {
      maxCount = count;
      maxValue = value;
    }
  }
  return maxValue;
}

// ---------------------------------------------------------------------------
// Detection Logic
// ---------------------------------------------------------------------------

/**
 * Compute per-subreddit removal stats within the analysis window.
 */
function analyzeSubreddits(
  events: RemovalEvent[],
  windowSeconds: number,
  baselineRemovals: Record<string, number>
): SubredditWaveDetail[] {
  const now = Date.now() / 1000;
  const windowStart = now - windowSeconds;

  // Filter to events within window
  const recentEvents = events.filter(e => e.detectedAt >= windowStart);
  if (recentEvents.length === 0) return [];

  // Group by subreddit
  const bySubreddit = groupBy(recentEvents, e => e.subreddit);
  const details: SubredditWaveDetail[] = [];

  for (const [subreddit, subEvents] of bySubreddit) {
    const removalCount = subEvents.length;
    const windowDays = windowSeconds / 86400;

    // Calculate spike multiplier against baseline
    const baselinePerDay = baselineRemovals[subreddit] ?? estimateBaseline(events, subreddit);
    const currentRate = removalCount / windowDays;
    const spikeMultiplier = baselinePerDay > 0
      ? currentRate / baselinePerDay
      : removalCount > 2 ? 3 : 1;

    const affectedAccounts = [...new Set(subEvents.map(e => e.username))];
    const primaryReason = mode(subEvents.map(e => e.reason));

    details.push({
      subreddit,
      removalCount,
      spikeMultiplier: Math.round(spikeMultiplier * 10) / 10,
      affectedAccounts,
      primaryReason,
    });
  }

  // Sort by spike multiplier descending
  return details.sort((a, b) => b.spikeMultiplier - a.spikeMultiplier);
}

/**
 * Estimate baseline removal rate for a subreddit from historical data.
 */
function estimateBaseline(allEvents: RemovalEvent[], subreddit: string): number {
  const subEvents = allEvents.filter(e => e.subreddit === subreddit);
  if (subEvents.length < 2) return 1; // Default to 1/day baseline

  const timestamps = subEvents.map(e => e.detectedAt);
  const earliest = Math.min(...timestamps);
  const latest = Math.max(...timestamps);
  const daySpan = Math.max(1, (latest - earliest) / 86400);

  return subEvents.length / daySpan;
}

/**
 * Classify the type of ban wave based on patterns.
 */
function classifyWaveType(details: SubredditWaveDetail[]): BanWaveType {
  if (details.length === 0) return 'unknown';

  const allReasons = details.flatMap(d =>
    Array(d.removalCount).fill(d.primaryReason)
  );
  const primaryReason = mode(allReasons);
  const affectedSubCount = details.filter(d => d.spikeMultiplier >= 2).length;
  const totalAffectedAccounts = new Set(
    details.flatMap(d => d.affectedAccounts)
  ).size;

  // Admin action: many subreddits affected simultaneously
  if (affectedSubCount >= 5 && totalAffectedAccounts >= 3) {
    return 'admin_action';
  }

  // Automod rule: primarily automod_filtered removals in 1-2 subs
  if (primaryReason === 'automod_filtered' && affectedSubCount <= 2) {
    return 'automod_rule';
  }

  // Verification sweep: specific pattern of mod removals across accounts
  if (
    primaryReason === 'moderator' &&
    affectedSubCount <= 3 &&
    totalAffectedAccounts >= 2
  ) {
    return 'verification_sweep';
  }

  // Spam wave: many accounts hit in same sub
  if (
    affectedSubCount === 1 &&
    details[0] &&
    details[0].affectedAccounts.length >= 3
  ) {
    return 'spam_wave';
  }

  // Default: mod crackdown
  if (primaryReason === 'moderator') {
    return 'mod_crackdown';
  }

  return 'unknown';
}

/**
 * Determine severity based on scale and impact.
 */
function assessSeverity(details: SubredditWaveDetail[]): BanWaveSeverity {
  const maxSpike = Math.max(0, ...details.map(d => d.spikeMultiplier));
  const totalRemovals = details.reduce((s, d) => s + d.removalCount, 0);
  const affectedSubs = details.filter(d => d.spikeMultiplier >= 2).length;

  if (maxSpike >= 5 || totalRemovals >= 20 || affectedSubs >= 5) return 'high';
  if (maxSpike >= 3 || totalRemovals >= 10 || affectedSubs >= 3) return 'medium';
  return 'low';
}

/**
 * Generate actionable recommendations based on wave type and severity.
 */
function generateRecommendations(
  type: BanWaveType,
  severity: BanWaveSeverity,
  details: SubredditWaveDetail[]
): string[] {
  const recommendations: string[] = [];

  switch (type) {
    case 'admin_action':
      recommendations.push('Pause all posting immediately — Reddit admin action detected');
      recommendations.push('Check Reddit announcements for policy changes');
      recommendations.push('Review account for potential site-wide violations');
      break;
    case 'automod_rule':
      recommendations.push('Check subreddit rules for recent changes');
      recommendations.push('Review removed post titles for common filtered words');
      recommendations.push('Wait 24-48h before reposting to affected subreddits');
      break;
    case 'mod_crackdown':
      recommendations.push('Avoid posting to affected subreddits for 48-72h');
      recommendations.push('Review subreddit rules — they may have updated');
      recommendations.push('Consider reaching out to mods for clarification');
      break;
    case 'verification_sweep':
      recommendations.push('Complete verification in affected subreddits ASAP');
      recommendations.push('Prepare verification photos/materials');
      recommendations.push('Check if other accounts need re-verification');
      break;
    case 'spam_wave':
      recommendations.push('Reduce posting frequency to affected subreddits');
      recommendations.push('Diversify content — avoid repetitive titles');
      recommendations.push('Space posts at least 4-6 hours apart');
      break;
    default:
      recommendations.push('Monitor the situation — pattern unclear');
      recommendations.push('Reduce posting frequency as a precaution');
  }

  if (severity === 'high') {
    recommendations.push('⚠️ HIGH SEVERITY — consider pausing all activity for 24h');
  }

  const affectedSubs = details
    .filter(d => d.spikeMultiplier >= 2)
    .map(d => d.subreddit);
  if (affectedSubs.length > 0) {
    recommendations.push(
      `Affected subreddits to avoid: ${affectedSubs.join(', ')}`
    );
  }

  return recommendations;
}

// ---------------------------------------------------------------------------
// Main Detector
// ---------------------------------------------------------------------------

/**
 * Detect ban waves across tracked accounts.
 *
 * Pure function — no side effects, no DB calls.
 */
export function detectBanWave(input: BanWaveInput): BanWaveResult {
  const {
    removalEvents,
    windowHours = 24,
    baselineRemovals = {},
  } = input;

  const windowSeconds = windowHours * 3600;

  // Analyze subreddit-level patterns
  const details = analyzeSubreddits(
    removalEvents,
    windowSeconds,
    baselineRemovals
  );

  // A wave is active if any subreddit shows >= 2x spike
  const spikedSubreddits = details.filter(d => d.spikeMultiplier >= 2);
  const isActive = spikedSubreddits.length > 0;

  const type = isActive ? classifyWaveType(spikedSubreddits) : 'unknown';
  const severity = isActive ? assessSeverity(spikedSubreddits) : 'low';

  // Find wave start time (earliest removal in spike subreddits)
  const now = Date.now() / 1000;
  const windowStart = now - windowSeconds;
  const spikedSubNames = new Set(spikedSubreddits.map(d => d.subreddit));
  const waveEvents = removalEvents.filter(
    e => spikedSubNames.has(e.subreddit) && e.detectedAt >= windowStart
  );
  const earliestEvent = waveEvents.length > 0
    ? Math.min(...waveEvents.map(e => e.detectedAt))
    : now;

  const affectedAccountCount = new Set(
    spikedSubreddits.flatMap(d => d.affectedAccounts)
  ).size;

  const recommendations = isActive
    ? generateRecommendations(type, severity, spikedSubreddits)
    : [];

  return {
    isActive,
    affectedSubreddits: spikedSubreddits.map(d => d.subreddit),
    severity,
    type,
    startedAt: new Date(earliestEvent * 1000).toISOString(),
    details,
    affectedAccountCount,
    recommendations,
  };
}
