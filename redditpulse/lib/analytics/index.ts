/**
 * RedditPulse Analytics Engine
 *
 * Core algorithms for scoring, ranking, and intelligence.
 */

// RTS Score™ — Proprietary composite account health score
export { computeRTSScore } from './rts-score';
export type {
  AccountProfile,
  Post,
  RemovalDetail,
  KarmaSnapshot as RTSKarmaSnapshot,
  RTSBreakdown,
  RTSResult,
  RTSInput,
} from './rts-score';

// Percentile Rankings — Compare accounts against benchmarks
export { computePercentiles } from './percentile';
export type {
  AccountStats,
  BenchmarkEntry,
  PostScorePercentiles,
  PercentileResult,
  PercentileInput,
} from './percentile';

// Velocity Tracking — Momentum and acceleration
export { computeVelocity } from './velocity';
export type {
  KarmaSnapshot,
  ScoredPost,
  VelocityTrend,
  VelocityResult,
  VelocityWindows,
  VelocityInput,
} from './velocity';

// Revenue Estimation — Funnel-based revenue modeling
export { estimateRevenue } from './revenue';
export type {
  RevenueInput,
  RevenueBreakdown,
  RevenueAssumptions,
  ConfidenceLevel,
  RevenueResult,
} from './revenue';

// Ban Wave Detection — Mass removal event detection
export { detectBanWave } from './ban-wave';
export type {
  RemovalEvent,
  BanWaveSeverity,
  BanWaveType,
  SubredditWaveDetail,
  BanWaveResult,
  BanWaveInput,
} from './ban-wave';

// Best Posting Times — Engagement timing optimization
export { analyzeBestPostingTimes } from './posting-times';
export type {
  PostPerformance,
  HeatmapCell,
  PostingTimesResult,
  PostingTimesInput,
} from './posting-times';

// Subreddit Intelligence — Deep subreddit analysis
export { analyzeSubreddit } from './subreddit-intelligence';
export type {
  SubredditPost,
  SubredditStats,
  ContentType,
  ContentPreference,
  RemovalPattern,
  PostingWindow,
  SaturationLevel,
  ModStrictnessLevel,
  GrowthTrendDirection,
  SubredditIntelResult,
  SubredditIntelInput,
} from './subreddit-intelligence';
