/**
 * Account Health Worker
 * 
 * Runs daily per account.
 * Calculates health score (0-100) based on:
 * - Shadowban status
 * - Removal rate (last 30 days)
 * - Karma trend
 * - Account age
 * - Post frequency
 * 
 * Updates RedditAccount.healthScore.
 * Creates HEALTH_WARNING alert if score drops below 40.
 */

import { Worker, type Job, type ConnectionOptions } from 'bullmq';
import { prisma } from '@/lib/db';
import { getRedditClient } from '@/lib/reddit/client';
import { QUEUE_NAMES } from '@/lib/queue/config';
import { log, isDryRun, withRetry } from './utils';

const COMPONENT = 'account-health';

/** Health score threshold for warning alert */
const HEALTH_WARNING_THRESHOLD = 40;

export interface AccountHealthJobData {
  accountId: string;
  username: string;
  userId: string;
}

interface HealthFactors {
  [key: string]: number;
  shadowbanPenalty: number;
  removalRatePenalty: number;
  karmaTrendPenalty: number;
  accountAgePenalty: number;
  postFrequencyPenalty: number;
}

/**
 * Calculate removal rate for an account over the last 30 days
 */
async function calculateRemovalRate(accountId: string): Promise<number> {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const totalPosts = await prisma.post.count({
    where: {
      redditAccountId: accountId,
      postedAt: { gte: thirtyDaysAgo },
    },
  });

  if (totalPosts === 0) return 0;

  const removedPosts = await prisma.postRemoval.count({
    where: {
      post: {
        redditAccountId: accountId,
        postedAt: { gte: thirtyDaysAgo },
      },
      // Don't count false positives or user deletions
      removalType: { notIn: ['USER_DELETED'] },
    },
  });

  return removedPosts / totalPosts;
}

/**
 * Calculate karma trend: positive = growing, negative = declining
 */
async function calculateKarmaTrend(accountId: string): Promise<number> {
  const snapshots = await prisma.karmaSnapshot.findMany({
    where: { redditAccountId: accountId },
    orderBy: { snapshotAt: 'desc' },
    take: 5, // Last 5 snapshots (~30h of data at 6h intervals)
    select: { totalKarma: true, snapshotAt: true },
  });

  if (snapshots.length < 2) return 0;

  const newest = snapshots[0];
  const oldest = snapshots[snapshots.length - 1];

  if (oldest.totalKarma === 0) return 0;

  // Return percentage change
  return ((newest.totalKarma - oldest.totalKarma) / oldest.totalKarma) * 100;
}

/**
 * Calculate post frequency (posts per day in last 7 days)
 */
async function calculatePostFrequency(accountId: string): Promise<number> {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const postCount = await prisma.post.count({
    where: {
      redditAccountId: accountId,
      postedAt: { gte: sevenDaysAgo },
    },
  });

  return postCount / 7;
}

/**
 * Calculate overall health score
 */
function calculateHealthScore(factors: HealthFactors): number {
  const base = 100;
  const score = base
    - factors.shadowbanPenalty
    - factors.removalRatePenalty
    - factors.karmaTrendPenalty
    - factors.accountAgePenalty
    - factors.postFrequencyPenalty;

  return Math.max(0, Math.min(100, Math.round(score)));
}

/**
 * Process a single account health job
 */
export async function processor(job: Job<AccountHealthJobData>): Promise<void> {
  const { accountId, username, userId } = job.data;

  log({
    level: 'info',
    component: COMPONENT,
    message: `Starting health check for u/${username}`,
    jobId: job.id,
    accountId,
    username,
  });

  if (isDryRun) {
    log({
      level: 'info',
      component: COMPONENT,
      message: `[DRY_RUN] Would calculate health score for u/${username}`,
      jobId: job.id,
      accountId,
    });
    return;
  }

  const reddit = getRedditClient();
  const factors: HealthFactors = {
    shadowbanPenalty: 0,
    removalRatePenalty: 0,
    karmaTrendPenalty: 0,
    accountAgePenalty: 0,
    postFrequencyPenalty: 0,
  };

  // 1. Shadowban check
  const isShadowbanned = await withRetry(
    () => reddit.checkShadowban(username),
    { component: COMPONENT }
  );

  if (isShadowbanned === true) {
    factors.shadowbanPenalty = 100; // Instant zero
    log({
      level: 'warn',
      component: COMPONENT,
      message: `u/${username} appears to be shadowbanned!`,
      jobId: job.id,
      accountId,
    });

    await prisma.redditAccount.update({
      where: { id: accountId },
      data: { isShadowbanned: true },
    });
  } else if (isShadowbanned === false) {
    await prisma.redditAccount.update({
      where: { id: accountId },
      data: { isShadowbanned: false },
    });
  }

  // 2. Removal rate (last 30 days)
  const removalRate = await calculateRemovalRate(accountId);
  // 0-10% = fine, 10-25% = moderate, 25-50% = bad, >50% = terrible
  if (removalRate > 0.5) {
    factors.removalRatePenalty = 40;
  } else if (removalRate > 0.25) {
    factors.removalRatePenalty = 25;
  } else if (removalRate > 0.1) {
    factors.removalRatePenalty = 10;
  }

  // 3. Karma trend
  const karmaTrend = await calculateKarmaTrend(accountId);
  // Declining karma is bad
  if (karmaTrend < -20) {
    factors.karmaTrendPenalty = 20;
  } else if (karmaTrend < -10) {
    factors.karmaTrendPenalty = 10;
  } else if (karmaTrend < -5) {
    factors.karmaTrendPenalty = 5;
  }

  // 4. Account age (check from DB or Reddit)
  const account = await prisma.redditAccount.findUnique({
    where: { id: accountId },
    select: { accountCreatedAt: true },
  });

  if (account?.accountCreatedAt) {
    const ageDays = (Date.now() - account.accountCreatedAt.getTime()) / (1000 * 60 * 60 * 24);
    // Very new accounts are risky
    if (ageDays < 7) {
      factors.accountAgePenalty = 15;
    } else if (ageDays < 30) {
      factors.accountAgePenalty = 10;
    } else if (ageDays < 90) {
      factors.accountAgePenalty = 5;
    }
  }

  // 5. Post frequency
  const postsPerDay = await calculatePostFrequency(accountId);
  // Too many posts = spam risk
  if (postsPerDay > 20) {
    factors.postFrequencyPenalty = 20;
  } else if (postsPerDay > 10) {
    factors.postFrequencyPenalty = 10;
  } else if (postsPerDay > 5) {
    factors.postFrequencyPenalty = 5;
  }

  // Calculate final score
  const healthScore = calculateHealthScore(factors);
  const previousScore = account ? await prisma.redditAccount.findUnique({
    where: { id: accountId },
    select: { healthScore: true },
  }) : null;

  // Update health score
  await prisma.redditAccount.update({
    where: { id: accountId },
    data: {
      healthScore,
      lastSyncedAt: new Date(),
    },
  });

  log({
    level: 'info',
    component: COMPONENT,
    message: `Health score for u/${username}: ${healthScore}/100`,
    jobId: job.id,
    accountId,
    healthScore,
    factors,
    removalRate: (removalRate * 100).toFixed(1) + '%',
    karmaTrend: karmaTrend.toFixed(1) + '%',
    postsPerDay: postsPerDay.toFixed(1),
  });

  // Alert if score is critically low
  if (healthScore < HEALTH_WARNING_THRESHOLD) {
    const previousHealthScore = previousScore?.healthScore ?? 100;

    // Only alert if this is a new drop (don't spam alerts)
    if (previousHealthScore >= HEALTH_WARNING_THRESHOLD) {
      await prisma.alert.create({
        data: {
          userId,
          type: 'HEALTH_WARNING',
          title: `Account health critical: u/${username} (${healthScore}/100)`,
          body: buildHealthWarningBody(username, healthScore, factors, removalRate, karmaTrend, postsPerDay),
          metadata: {
            accountId,
            username,
            healthScore,
            previousHealthScore,
            factors,
          },
        },
      });

      log({
        level: 'warn',
        component: COMPONENT,
        message: `HEALTH_WARNING alert created for u/${username}: ${healthScore}/100`,
        jobId: job.id,
        accountId,
        healthScore,
      });
    }
  }
}

function buildHealthWarningBody(
  username: string,
  score: number,
  factors: HealthFactors,
  removalRate: number,
  karmaTrend: number,
  postsPerDay: number
): string {
  const issues: string[] = [];

  if (factors.shadowbanPenalty > 0) issues.push('⚠️ Account appears to be shadowbanned');
  if (factors.removalRatePenalty > 0) issues.push(`📛 High removal rate: ${(removalRate * 100).toFixed(0)}% of posts removed`);
  if (factors.karmaTrendPenalty > 0) issues.push(`📉 Karma declining: ${karmaTrend.toFixed(1)}% change`);
  if (factors.accountAgePenalty > 0) issues.push('🆕 Account is very new (higher scrutiny)');
  if (factors.postFrequencyPenalty > 0) issues.push(`🔄 High post frequency: ${postsPerDay.toFixed(1)}/day (spam risk)`);

  return `Account u/${username} health score dropped to ${score}/100.\n\nIssues detected:\n${issues.join('\n')}`;
}

/**
 * Create the BullMQ Worker instance
 */
export function createWorker(connection: ConnectionOptions): Worker<AccountHealthJobData> {
  const worker = new Worker<AccountHealthJobData>(
    QUEUE_NAMES.ACCOUNT_HEALTH,
    processor,
    {
      connection,
      concurrency: 5,
      limiter: {
        max: 10,
        duration: 60_000,
      },
    }
  );

  worker.on('completed', (job) => {
    log({
      level: 'info',
      component: COMPONENT,
      message: `Job completed: ${job.id}`,
      jobId: job.id,
      username: job.data.username,
    });
  });

  worker.on('failed', (job, err) => {
    log({
      level: 'error',
      component: COMPONENT,
      message: `Job failed: ${job?.id}`,
      jobId: job?.id,
      username: job?.data.username,
      error: err.message,
      stack: err.stack,
    });
  });

  return worker;
}
