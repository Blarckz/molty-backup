/**
 * Karma Sync Worker
 * 
 * Runs every 6 hours per account.
 * Fetches user karma from Reddit API, creates KarmaSnapshot,
 * detects significant karma drops (>10% in 24h) → KARMA_DROP alert.
 */

import { Worker, type Job, type ConnectionOptions } from 'bullmq';
import { prisma } from '@/lib/db';
import { getRedditClient } from '@/lib/reddit/client';
import { QUEUE_NAMES } from '@/lib/queue/config';
import { log, isDryRun, withRetry } from './utils';

const COMPONENT = 'karma-sync';

export interface KarmaSyncJobData {
  accountId: string;
  username: string;
  userId: string;
}

/**
 * Process a single karma sync job
 */
export async function processor(job: Job<KarmaSyncJobData>): Promise<void> {
  const { accountId, username, userId } = job.data;

  log({
    level: 'info',
    component: COMPONENT,
    message: `Starting karma sync for u/${username}`,
    jobId: job.id,
    accountId,
    username,
  });

  if (isDryRun) {
    log({
      level: 'info',
      component: COMPONENT,
      message: `[DRY_RUN] Would fetch karma for u/${username} and create snapshot`,
      jobId: job.id,
      accountId,
    });
    return;
  }

  // Fetch current karma from Reddit
  const reddit = getRedditClient();
  const userInfo = await withRetry(
    () => reddit.getUserAbout(username),
    { component: COMPONENT }
  );

  if (!userInfo) {
    log({
      level: 'warn',
      component: COMPONENT,
      message: `User u/${username} not found — possibly shadowbanned or deleted`,
      jobId: job.id,
      accountId,
    });

    // Update account as potentially shadowbanned
    await prisma.redditAccount.update({
      where: { id: accountId },
      data: { isShadowbanned: true, lastSyncedAt: new Date() },
    });

    // Create alert
    await prisma.alert.create({
      data: {
        userId,
        type: 'SHADOWBAN',
        title: `Account u/${username} may be shadowbanned`,
        body: 'Reddit returned 404 when fetching account info. This usually means the account is shadowbanned or suspended.',
        metadata: { accountId, username },
      },
    });

    return;
  }

  const { linkKarma, commentKarma, totalKarma } = userInfo;

  // Create karma snapshot
  const snapshot = await prisma.karmaSnapshot.create({
    data: {
      redditAccountId: accountId,
      linkKarma,
      commentKarma,
      totalKarma,
    },
  });

  log({
    level: 'info',
    component: COMPONENT,
    message: `Karma snapshot created for u/${username}`,
    jobId: job.id,
    accountId,
    linkKarma,
    commentKarma,
    totalKarma,
    snapshotId: String(snapshot.id),
  });

  // Check for significant karma drop (>10% in 24h)
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const previousSnapshot = await prisma.karmaSnapshot.findFirst({
    where: {
      redditAccountId: accountId,
      snapshotAt: { lt: oneDayAgo },
    },
    orderBy: { snapshotAt: 'desc' },
  });

  if (previousSnapshot && previousSnapshot.totalKarma > 0) {
    const dropPercent = ((previousSnapshot.totalKarma - totalKarma) / previousSnapshot.totalKarma) * 100;

    if (dropPercent > 10) {
      log({
        level: 'warn',
        component: COMPONENT,
        message: `Significant karma drop detected for u/${username}: ${dropPercent.toFixed(1)}%`,
        jobId: job.id,
        accountId,
        previousKarma: previousSnapshot.totalKarma,
        currentKarma: totalKarma,
        dropPercent,
      });

      await prisma.alert.create({
        data: {
          userId,
          type: 'KARMA_DROP',
          title: `Karma dropped ${dropPercent.toFixed(0)}% for u/${username}`,
          body: `Total karma went from ${previousSnapshot.totalKarma.toLocaleString()} to ${totalKarma.toLocaleString()} in the last 24 hours. This could indicate mass downvoting or content removals.`,
          metadata: {
            accountId,
            username,
            previousKarma: previousSnapshot.totalKarma,
            currentKarma: totalKarma,
            dropPercent: Math.round(dropPercent),
          },
        },
      });
    }
  }

  // Update last synced timestamp
  await prisma.redditAccount.update({
    where: { id: accountId },
    data: {
      lastSyncedAt: new Date(),
      isShadowbanned: false, // Confirmed not shadowbanned since we got data
    },
  });
}

/**
 * Create the BullMQ Worker instance (does NOT auto-start until you call worker.run())
 */
export function createWorker(connection: ConnectionOptions): Worker<KarmaSyncJobData> {
  const worker = new Worker<KarmaSyncJobData>(
    QUEUE_NAMES.KARMA_SYNC,
    processor,
    {
      connection,
      concurrency: 5,
      limiter: {
        max: 10,
        duration: 60_000, // Max 10 jobs per minute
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
