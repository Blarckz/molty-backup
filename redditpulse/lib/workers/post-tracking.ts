/**
 * Post Tracking Worker
 * 
 * Runs every 2 hours per account.
 * Fetches user's recent posts, creates Post records for new ones,
 * creates PostScore snapshots for existing ones, detects RedGIFs links,
 * calculates score velocity.
 */

import { Worker, type Job, type ConnectionOptions } from 'bullmq';
import { prisma } from '@/lib/db';
import { getRedditClient } from '@/lib/reddit/client';
import { QUEUE_NAMES } from '@/lib/queue/config';
import { log, isDryRun, withRetry } from './utils';

const COMPONENT = 'post-tracking';

export interface PostTrackingJobData {
  accountId: string;
  username: string;
  userId: string;
}

/**
 * Process a single post tracking job
 */
export async function processor(job: Job<PostTrackingJobData>): Promise<void> {
  const { accountId, username, userId } = job.data;

  log({
    level: 'info',
    component: COMPONENT,
    message: `Starting post tracking for u/${username}`,
    jobId: job.id,
    accountId,
    username,
  });

  if (isDryRun) {
    log({
      level: 'info',
      component: COMPONENT,
      message: `[DRY_RUN] Would fetch posts for u/${username} and update tracking`,
      jobId: job.id,
      accountId,
    });
    return;
  }

  const reddit = getRedditClient();

  // Fetch recent posts (up to 100)
  const result = await withRetry(
    () => reddit.getUserPosts(username, 100),
    { component: COMPONENT }
  );

  if (!result.posts || result.posts.length === 0) {
    log({
      level: 'info',
      component: COMPONENT,
      message: `No posts found for u/${username}`,
      jobId: job.id,
      accountId,
    });
    return;
  }

  log({
    level: 'info',
    component: COMPONENT,
    message: `Fetched ${result.posts.length} posts for u/${username}`,
    jobId: job.id,
    accountId,
  });

  // Get existing tracked posts for this account
  const existingPosts = await prisma.post.findMany({
    where: { redditAccountId: accountId },
    select: { redditPostId: true, id: true },
  });
  const existingPostMap = new Map(existingPosts.map((p: { redditPostId: string; id: string }) => [p.redditPostId, p.id]));

  let newPostCount = 0;
  let updatedPostCount = 0;

  for (const post of result.posts) {
    const redditPostId = `t3_${post.id}`;
    const existingPostId = existingPostMap.get(redditPostId);

    if (!existingPostId) {
      // New post — create record
      try {
        const created = await prisma.post.create({
          data: {
            redditAccountId: accountId,
            redditPostId,
            subreddit: post.subreddit,
            title: post.title ?? null,
            url: post.url ?? null,
            isNsfw: post.isNsfw ?? false,
            redgifsId: post.redgifsId ?? null,
            postedAt: post.createdUtc,
          },
        });

        // Create initial score snapshot
        await prisma.postScore.create({
          data: {
            postId: created.id,
            score: post.score ?? 0,
            upvoteRatio: post.upvoteRatio ?? null,
            numComments: post.numComments ?? null,
          },
        });

        newPostCount++;

        log({
          level: 'debug',
          component: COMPONENT,
          message: `New post tracked: ${redditPostId} in r/${post.subreddit}`,
          jobId: job.id,
          accountId,
          redditPostId,
          subreddit: post.subreddit,
          redgifsId: post.redgifsId ?? undefined,
        });
      } catch (err) {
        // Unique constraint violation = already exists (race condition)
        const message = err instanceof Error ? err.message : String(err);
        if (message.includes('Unique constraint')) {
          log({
            level: 'debug',
            component: COMPONENT,
            message: `Post ${redditPostId} already exists (race condition)`,
            jobId: job.id,
          });
        } else {
          throw err;
        }
      }
    } else {
      // Existing post — create score snapshot
      const lastScore = await prisma.postScore.findFirst({
        where: { postId: existingPostId },
        orderBy: { snapshotAt: 'desc' },
      });

      // Calculate velocity if we have a previous snapshot
      let velocity: number | undefined;
      if (lastScore) {
        const hoursElapsed = (Date.now() - lastScore.snapshotAt.getTime()) / (1000 * 60 * 60);
        if (hoursElapsed > 0) {
          velocity = ((post.score ?? 0) - lastScore.score) / hoursElapsed;
        }
      }

      await prisma.postScore.create({
        data: {
          postId: existingPostId,
          score: post.score ?? 0,
          upvoteRatio: post.upvoteRatio ?? null,
          numComments: post.numComments ?? null,
        },
      });

      updatedPostCount++;

      if (velocity !== undefined) {
        log({
          level: 'debug',
          component: COMPONENT,
          message: `Score snapshot for ${redditPostId}: ${post.score} (velocity: ${velocity.toFixed(2)}/hr)`,
          jobId: job.id,
          redditPostId,
          score: post.score,
          velocity,
        });
      }

      // Update redgifsId if newly detected
      if (post.redgifsId && !existingPostMap.get(redditPostId)) {
        await prisma.post.update({
          where: { id: existingPostId },
          data: { redgifsId: post.redgifsId },
        });
      }
    }
  }

  // Update last synced
  await prisma.redditAccount.update({
    where: { id: accountId },
    data: { lastSyncedAt: new Date() },
  });

  log({
    level: 'info',
    component: COMPONENT,
    message: `Post tracking complete for u/${username}: ${newPostCount} new, ${updatedPostCount} updated`,
    jobId: job.id,
    accountId,
    newPostCount,
    updatedPostCount,
    totalFetched: result.posts.length,
  });
}

/**
 * Create the BullMQ Worker instance
 */
export function createWorker(connection: ConnectionOptions): Worker<PostTrackingJobData> {
  const worker = new Worker<PostTrackingJobData>(
    QUEUE_NAMES.POST_TRACKING,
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
