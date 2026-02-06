/**
 * Removal Detection Worker
 * 
 * Runs every 1 hour per account.
 * Checks each tracked post for removal status using Reddit's removed_by_category field.
 * Creates PostRemoval records and REMOVAL alerts.
 * Tracks false positives (posts restored within 1h = automod queue, not real removal).
 */

import { Worker, type Job, type ConnectionOptions } from 'bullmq';
import { prisma } from '@/lib/db';
import { getRedditClient } from '@/lib/reddit/client';
import { QUEUE_NAMES } from '@/lib/queue/config';
import { log, isDryRun, withRetry, mapRemovalType, sleep } from './utils';

const COMPONENT = 'removal-detection';

/** Only check posts from the last 30 days */
const POST_AGE_LIMIT_DAYS = 30;

export interface RemovalDetectionJobData {
  accountId: string;
  username: string;
  userId: string;
}

/**
 * Process a single removal detection job
 */
export async function processor(job: Job<RemovalDetectionJobData>): Promise<void> {
  const { accountId, username, userId } = job.data;

  log({
    level: 'info',
    component: COMPONENT,
    message: `Starting removal detection for u/${username}`,
    jobId: job.id,
    accountId,
    username,
  });

  if (isDryRun) {
    log({
      level: 'info',
      component: COMPONENT,
      message: `[DRY_RUN] Would check removals for u/${username}`,
      jobId: job.id,
      accountId,
    });
    return;
  }

  const reddit = getRedditClient();
  const cutoffDate = new Date(Date.now() - POST_AGE_LIMIT_DAYS * 24 * 60 * 60 * 1000);

  // Get all tracked posts for this account (recent ones only)
  const trackedPosts = await prisma.post.findMany({
    where: {
      redditAccountId: accountId,
      postedAt: { gte: cutoffDate },
    },
    include: {
      removals: {
        orderBy: { detectedAt: 'desc' },
        take: 1,
      },
    },
  });

  if (trackedPosts.length === 0) {
    log({
      level: 'info',
      component: COMPONENT,
      message: `No recent posts to check for u/${username}`,
      jobId: job.id,
      accountId,
    });
    return;
  }

  log({
    level: 'info',
    component: COMPONENT,
    message: `Checking ${trackedPosts.length} posts for u/${username}`,
    jobId: job.id,
    accountId,
  });

  let newRemovals = 0;
  let restoredPosts = 0;

  for (const post of trackedPosts) {
    // Extract the bare post ID from t3_xxxxx
    const bareId = post.redditPostId.replace('t3_', '');

    try {
      const postInfo = await withRetry(
        () => reddit.getPostInfo(bareId),
        { component: COMPONENT, maxRetries: 2 }
      );

      const lastRemoval = post.removals[0] ?? null;
      const wasRemovedBefore = !!lastRemoval;

      if (!postInfo) {
        // Post not found at all — could be hard-deleted
        if (!wasRemovedBefore) {
          await prisma.postRemoval.create({
            data: {
              postId: post.id,
              removalType: 'UNKNOWN',
              details: { reason: 'Post not found via API (hard delete or severe action)' },
            },
          });

          await prisma.alert.create({
            data: {
              userId,
              type: 'REMOVAL',
              title: `Post removed in r/${post.subreddit}`,
              body: `"${post.title ?? 'Untitled'}" was removed. Post is no longer accessible via Reddit API.`,
              metadata: {
                accountId,
                username,
                postId: post.id,
                redditPostId: post.redditPostId,
                subreddit: post.subreddit,
                removalType: 'UNKNOWN',
              },
            },
          });

          newRemovals++;
        }
        continue;
      }

      const isRemoved = postInfo.isRemoved;
      const isDeleted = postInfo.isDeleted;
      const removedByCategory = postInfo.removedByCategory;

      if (isRemoved && !isDeleted && !wasRemovedBefore) {
        // New removal detected!
        const removalType = mapRemovalType(removedByCategory);

        await prisma.postRemoval.create({
          data: {
            postId: post.id,
            removalType,
            details: {
              removedByCategory,
              score: postInfo.score,
              numComments: postInfo.numComments,
            },
          },
        });

        await prisma.alert.create({
          data: {
            userId,
            type: 'REMOVAL',
            title: `Post removed by ${removedByCategory ?? 'unknown'} in r/${post.subreddit}`,
            body: `"${post.title ?? 'Untitled'}" was removed. Reason: ${removedByCategory ?? 'not specified'}. Score at removal: ${postInfo.score}.`,
            metadata: {
              accountId,
              username,
              postId: post.id,
              redditPostId: post.redditPostId,
              subreddit: post.subreddit,
              removalType,
              removedByCategory,
            },
          },
        });

        newRemovals++;

        log({
          level: 'warn',
          component: COMPONENT,
          message: `Removal detected: ${post.redditPostId} in r/${post.subreddit} by ${removedByCategory ?? 'unknown'}`,
          jobId: job.id,
          accountId,
          redditPostId: post.redditPostId,
          subreddit: post.subreddit,
          removedByCategory,
          removalType,
        });
      } else if (isDeleted && !wasRemovedBefore) {
        // User deleted their own post
        await prisma.postRemoval.create({
          data: {
            postId: post.id,
            removalType: 'USER_DELETED',
            details: { removedByCategory: 'deleted' },
          },
        });

        newRemovals++;
      } else if (!isRemoved && !isDeleted && wasRemovedBefore) {
        // Post was previously removed but is now visible = restored (false positive)
        // This happens with automod queue — post gets approved after review
        const hoursSinceRemoval = lastRemoval
          ? (Date.now() - lastRemoval.detectedAt.getTime()) / (1000 * 60 * 60)
          : 0;

        if (hoursSinceRemoval <= 1) {
          log({
            level: 'info',
            component: COMPONENT,
            message: `Post ${post.redditPostId} restored within 1h — likely automod queue (false positive)`,
            jobId: job.id,
            accountId,
            redditPostId: post.redditPostId,
            hoursSinceRemoval,
          });

          // Update the removal record to note it was a false positive
          await prisma.postRemoval.update({
            where: { id: lastRemoval!.id },
            data: {
              details: {
                ...(typeof lastRemoval!.details === 'object' && lastRemoval!.details !== null ? lastRemoval!.details : {}),
                restoredAt: new Date().toISOString(),
                falsePositive: true,
                hoursToRestore: hoursSinceRemoval,
              },
            },
          });

          restoredPosts++;
        }
      }

      // Small delay between API calls to be nice to Reddit
      await sleep(200);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      log({
        level: 'error',
        component: COMPONENT,
        message: `Error checking post ${post.redditPostId}: ${message}`,
        jobId: job.id,
        accountId,
        redditPostId: post.redditPostId,
        error: message,
      });
      // Continue checking other posts
    }
  }

  log({
    level: 'info',
    component: COMPONENT,
    message: `Removal detection complete for u/${username}: ${newRemovals} new removals, ${restoredPosts} restored`,
    jobId: job.id,
    accountId,
    newRemovals,
    restoredPosts,
    totalChecked: trackedPosts.length,
  });
}

/**
 * Create the BullMQ Worker instance
 */
export function createWorker(connection: ConnectionOptions): Worker<RemovalDetectionJobData> {
  const worker = new Worker<RemovalDetectionJobData>(
    QUEUE_NAMES.REMOVAL_DETECTION,
    processor,
    {
      connection,
      concurrency: 3,
      limiter: {
        max: 5,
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
