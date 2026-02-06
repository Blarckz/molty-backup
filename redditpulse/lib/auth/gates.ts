/**
 * Feature Gating
 *
 * Controls access to features based on user's subscription plan.
 */

type Plan = "FREE" | "CREATOR" | "AGENCY" | "ENTERPRISE";

interface UserWithPlan {
  id: string;
  plan: Plan | string;
}

// ── Feature Definitions ───────────────────────────────────────────

export type Feature =
  // Free features
  | "scan_daily"
  | "subreddit_explorer_limited"
  | "shadowban_checker"
  | "rts_preview"
  // Creator features
  | "multi_account_dashboard"
  | "percentile_rankings"
  | "karma_velocity"
  | "redgifs_analytics"
  | "removal_detection"
  | "real_time_alerts"
  | "subreddit_intelligence"
  // Agency features
  | "revenue_attribution"
  | "api_access"
  | "team_management"
  | "custom_reports"
  | "priority_support";

const PLAN_FEATURES: Record<Plan, Feature[]> = {
  FREE: [
    "scan_daily",
    "subreddit_explorer_limited",
    "shadowban_checker",
    "rts_preview",
  ],
  CREATOR: [
    "scan_daily",
    "subreddit_explorer_limited",
    "shadowban_checker",
    "rts_preview",
    "multi_account_dashboard",
    "percentile_rankings",
    "karma_velocity",
    "redgifs_analytics",
    "removal_detection",
    "real_time_alerts",
    "subreddit_intelligence",
  ],
  AGENCY: [
    "scan_daily",
    "subreddit_explorer_limited",
    "shadowban_checker",
    "rts_preview",
    "multi_account_dashboard",
    "percentile_rankings",
    "karma_velocity",
    "redgifs_analytics",
    "removal_detection",
    "real_time_alerts",
    "subreddit_intelligence",
    "revenue_attribution",
    "api_access",
    "team_management",
    "custom_reports",
    "priority_support",
  ],
  ENTERPRISE: [
    "scan_daily",
    "subreddit_explorer_limited",
    "shadowban_checker",
    "rts_preview",
    "multi_account_dashboard",
    "percentile_rankings",
    "karma_velocity",
    "redgifs_analytics",
    "removal_detection",
    "real_time_alerts",
    "subreddit_intelligence",
    "revenue_attribution",
    "api_access",
    "team_management",
    "custom_reports",
    "priority_support",
  ],
};

// ── Account Limits ────────────────────────────────────────────────

const PLAN_MAX_ACCOUNTS: Record<Plan, number> = {
  FREE: 0,       // 1 scan/day, no persistent tracking
  CREATOR: 5,
  AGENCY: 30,
  ENTERPRISE: 100,
};

// ── Daily Scan Limits ─────────────────────────────────────────────

const PLAN_DAILY_SCANS: Record<Plan, number> = {
  FREE: 1,
  CREATOR: 50,
  AGENCY: 200,
  ENTERPRISE: 1000,
};

// ── Gate Functions ─────────────────────────────────────────────────

/**
 * Returns the maximum number of tracked accounts for a user's plan.
 * Returns 0 for free tier (scan-only, no persistent tracking).
 */
export function canTrackAccounts(user: UserWithPlan): number {
  const plan = (user.plan as Plan) || "FREE";
  return PLAN_MAX_ACCOUNTS[plan] ?? 0;
}

/**
 * Check if a user can access a specific feature.
 */
export function canAccessFeature(user: UserWithPlan, feature: Feature): boolean {
  const plan = (user.plan as Plan) || "FREE";
  const features = PLAN_FEATURES[plan];
  if (!features) return false;
  return features.includes(feature);
}

/**
 * Returns the daily scan limit for a user's plan.
 */
export function getDailyScanLimit(user: UserWithPlan): number {
  const plan = (user.plan as Plan) || "FREE";
  return PLAN_DAILY_SCANS[plan] ?? 1;
}

/**
 * Check if user has at least a certain plan level.
 */
export function hasMinPlan(user: UserWithPlan, minPlan: Plan): boolean {
  const hierarchy: Plan[] = ["FREE", "CREATOR", "AGENCY", "ENTERPRISE"];
  const userLevel = hierarchy.indexOf((user.plan as Plan) || "FREE");
  const requiredLevel = hierarchy.indexOf(minPlan);
  return userLevel >= requiredLevel;
}

/**
 * Get all features available to a user's plan.
 */
export function getUserFeatures(user: UserWithPlan): Feature[] {
  const plan = (user.plan as Plan) || "FREE";
  return PLAN_FEATURES[plan] ?? PLAN_FEATURES.FREE;
}

/**
 * Check if user is on a paid plan.
 */
export function isPaidUser(user: UserWithPlan): boolean {
  return user.plan !== "FREE";
}
