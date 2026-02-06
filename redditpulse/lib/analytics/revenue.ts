/**
 * Revenue Estimation Model
 *
 * Estimate monthly revenue from Reddit → OnlyFans/Fansly funnel:
 *   RedGIFs views → bio clicks → landing page → subscription
 *
 * Industry benchmarks (NSFW creator economy):
 *   - CTR from RedGIFs to bio:     2-5%
 *   - CTR from bio to link:        30-50%
 *   - Conversion (clicker → sub):  5-15%
 *   - Avg OF subscription price:   $8-15/mo
 *   - Avg Reddit post → RedGIFs views: 5-20x post score
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface RevenueInput {
  /** Total estimated RedGIFs views (from RedGIFs analytics if available) */
  redgifsViews?: number;
  /** Number of RedGIFs links posted */
  redgifsLinkCount: number;
  /** Average post score across all posts */
  avgPostScore: number;
  /** Total post karma */
  totalPostKarma: number;
  /** Number of posts in the estimation period (default: 30 days) */
  postCount: number;
  /** Average upvote ratio */
  avgUpvoteRatio: number;
  /** Number of unique subreddits posted to */
  subredditCount: number;
  /** Top post score (indicates viral potential) */
  topPostScore: number;
  /** Optional: known subscriber count */
  knownSubscriberCount?: number;
  /** Optional: known subscription price */
  knownSubPrice?: number;
}

export interface RevenueBreakdown {
  /** Estimated total RedGIFs views */
  estimatedViews: number;
  /** Estimated clicks to bio/profile */
  estimatedProfileClicks: number;
  /** Estimated clicks on linktree/OF link */
  estimatedLinkClicks: number;
  /** Estimated new subscribers gained */
  estimatedNewSubs: number;
  /** Revenue range */
  revenueRange: {
    low: number;
    mid: number;
    high: number;
  };
  /** Model parameters used */
  assumptions: RevenueAssumptions;
}

export interface RevenueAssumptions {
  viewMultiplier: number;
  profileClickRate: number;
  linkClickRate: number;
  conversionRate: number;
  avgSubPrice: number;
  churnRate: number;
}

export type ConfidenceLevel = 'low' | 'medium' | 'high';

export interface RevenueResult {
  /** Mid-range estimated monthly revenue in USD */
  estimatedMonthlyRevenue: number;
  /** Confidence in the estimate */
  confidence: ConfidenceLevel;
  /** Detailed breakdown */
  breakdown: RevenueBreakdown;
  /** Monthly recurring revenue estimate (accounting for churn) */
  estimatedMRR: number;
}

// ---------------------------------------------------------------------------
// Constants & Benchmarks
// ---------------------------------------------------------------------------

/** Multiplier from post karma to estimated RedGIFs views */
const VIEW_MULTIPLIERS = {
  low: 5,
  mid: 10,
  high: 20,
} as const;

/** Rate at which RedGIFs viewers click through to bio/profile */
const PROFILE_CLICK_RATES = {
  low: 0.02,
  mid: 0.035,
  high: 0.05,
} as const;

/** Rate at which profile visitors click the OF/Fansly link */
const LINK_CLICK_RATES = {
  low: 0.30,
  mid: 0.40,
  high: 0.50,
} as const;

/** Rate at which link clickers subscribe */
const CONVERSION_RATES = {
  low: 0.05,
  mid: 0.10,
  high: 0.15,
} as const;

/** Average subscription price range */
const SUB_PRICES = {
  low: 8,
  mid: 11,
  high: 15,
} as const;

/** Monthly subscriber churn rate */
const CHURN_RATE = 0.25; // 25% churn per month is typical

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Determine the appropriate view multiplier based on account signals.
 * Higher engagement accounts get higher multipliers.
 */
function estimateViewMultiplier(input: RevenueInput): number {
  let multiplier = VIEW_MULTIPLIERS.mid;

  // Higher upvote ratio → more visibility → more views
  if (input.avgUpvoteRatio > 0.9) multiplier += 3;
  else if (input.avgUpvoteRatio < 0.7) multiplier -= 3;

  // More subreddits → more exposure
  if (input.subredditCount > 20) multiplier += 2;
  else if (input.subredditCount < 5) multiplier -= 2;

  // High top score indicates viral potential
  if (input.topPostScore > 5000) multiplier += 5;
  else if (input.topPostScore > 1000) multiplier += 2;

  return clamp(multiplier, VIEW_MULTIPLIERS.low, VIEW_MULTIPLIERS.high);
}

/**
 * Estimate conversion rates based on account quality signals.
 */
function estimateConversionRate(input: RevenueInput): number {
  let rate = CONVERSION_RATES.mid;

  // Higher avg scores suggest better content → better conversion
  if (input.avgPostScore > 200) rate += 0.02;
  else if (input.avgPostScore < 20) rate -= 0.02;

  // More posts → more touchpoints → higher conversion
  if (input.postCount > 50) rate += 0.01;

  return clamp(rate, CONVERSION_RATES.low, CONVERSION_RATES.high);
}

/**
 * Determine confidence level based on data quality.
 */
function assessConfidence(input: RevenueInput): ConfidenceLevel {
  let score = 0;

  // Have actual RedGIFs views data
  if (input.redgifsViews != null && input.redgifsViews > 0) score += 3;

  // Enough posts for statistical significance
  if (input.postCount >= 50) score += 2;
  else if (input.postCount >= 20) score += 1;

  // Known subscriber data
  if (input.knownSubscriberCount != null) score += 2;

  // Known pricing
  if (input.knownSubPrice != null) score += 1;

  // Diverse subreddit presence
  if (input.subredditCount >= 10) score += 1;

  if (score >= 6) return 'high';
  if (score >= 3) return 'medium';
  return 'low';
}

// ---------------------------------------------------------------------------
// Main Calculator
// ---------------------------------------------------------------------------

/**
 * Estimate monthly revenue from Reddit activity.
 *
 * Revenue funnel:
 *   Post karma → RedGIFs views → Profile clicks → Link clicks → Subscriptions
 *
 * Pure function — no side effects, no DB calls.
 */
export function estimateRevenue(input: RevenueInput): RevenueResult {
  const viewMultiplier = estimateViewMultiplier(input);
  const conversionRate = estimateConversionRate(input);
  const subPrice = input.knownSubPrice ?? SUB_PRICES.mid;

  // Step 1: Estimate views
  const estimatedViews = input.redgifsViews ??
    input.totalPostKarma * viewMultiplier;

  // Step 2: Profile clicks (viewers who check out the profile)
  const profileClickRate = PROFILE_CLICK_RATES.mid;
  const estimatedProfileClicks = Math.round(estimatedViews * profileClickRate);

  // Step 3: Link clicks (profile visitors who click the OF/Fansly link)
  const linkClickRate = LINK_CLICK_RATES.mid;
  const estimatedLinkClicks = Math.round(estimatedProfileClicks * linkClickRate);

  // Step 4: Conversions
  const estimatedNewSubs = Math.round(estimatedLinkClicks * conversionRate);

  // Step 5: Revenue calculation
  const midRevenue = estimatedNewSubs * subPrice;

  // Revenue range using low/high assumptions
  const lowViews = input.redgifsViews ?? input.totalPostKarma * VIEW_MULTIPLIERS.low;
  const lowClicks = Math.round(lowViews * PROFILE_CLICK_RATES.low);
  const lowLinkClicks = Math.round(lowClicks * LINK_CLICK_RATES.low);
  const lowSubs = Math.round(lowLinkClicks * CONVERSION_RATES.low);
  const lowRevenue = lowSubs * SUB_PRICES.low;

  const highViews = input.redgifsViews ?? input.totalPostKarma * VIEW_MULTIPLIERS.high;
  const highClicks = Math.round(highViews * PROFILE_CLICK_RATES.high);
  const highLinkClicks = Math.round(highClicks * LINK_CLICK_RATES.high);
  const highSubs = Math.round(highLinkClicks * CONVERSION_RATES.high);
  const highRevenue = highSubs * SUB_PRICES.high;

  // MRR estimate: account for accumulated subscribers with churn
  // Steady state: new_subs_per_month / churn_rate
  const steadyStateSubs = estimatedNewSubs / CHURN_RATE;
  const estimatedMRR = Math.round(steadyStateSubs * subPrice);

  const assumptions: RevenueAssumptions = {
    viewMultiplier,
    profileClickRate,
    linkClickRate,
    conversionRate,
    avgSubPrice: subPrice,
    churnRate: CHURN_RATE,
  };

  return {
    estimatedMonthlyRevenue: Math.round(midRevenue),
    confidence: assessConfidence(input),
    breakdown: {
      estimatedViews: Math.round(estimatedViews),
      estimatedProfileClicks,
      estimatedLinkClicks,
      estimatedNewSubs,
      revenueRange: {
        low: Math.round(lowRevenue),
        mid: Math.round(midRevenue),
        high: Math.round(highRevenue),
      },
      assumptions,
    },
    estimatedMRR,
  };
}
