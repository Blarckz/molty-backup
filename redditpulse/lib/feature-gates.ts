// Feature gating by plan tier
export type PlanTier = 'FREE' | 'CREATOR' | 'AGENCY';

export const FEATURE_GATES: Record<string, PlanTier> = {
  // Free features
  'scan_basic': 'FREE',
  'shadowban_check': 'FREE',
  'subreddit_browse': 'FREE',
  
  // Creator features ($49/mo)
  'dashboard_full': 'CREATOR',
  'removal_detection': 'CREATOR',
  'rts_score': 'CREATOR',
  'redgifs_analytics': 'CREATOR',
  'velocity_tracking': 'CREATOR',
  'alerts': 'CREATOR',
  'subreddit_rules': 'CREATOR',
  'mod_network': 'CREATOR',
  
  // Agency features ($99/mo)
  'revenue_attribution': 'AGENCY',
  'api_access': 'AGENCY',
  'team_management': 'AGENCY',
  'competitor_tracking': 'AGENCY',
};

const TIER_ORDER: Record<PlanTier, number> = {
  FREE: 0,
  CREATOR: 1,
  AGENCY: 2,
};

export function hasAccess(userTier: PlanTier, feature: string): boolean {
  const required = FEATURE_GATES[feature];
  if (!required) return true; // Unknown features default to allowed
  return TIER_ORDER[userTier] >= TIER_ORDER[required];
}

export function getUpgradeTarget(feature: string): PlanTier | null {
  return FEATURE_GATES[feature] || null;
}
