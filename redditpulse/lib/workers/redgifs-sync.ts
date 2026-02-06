/**
 * RedGIFs Sync Worker
 * 
 * Runs every 4 hours for posts with a redgifsId.
 * Fetches current views, likes, tags from RedGIFs API.
 * Creates RedgifsSnapshot records.
 * Detects viral moments (>1000 views/hour).
 */

import { Worker, type Job, type ConnectionOptions } from 'bullmq';
import { prisma } from '@/lib/db';
import { getRedgifsClient } from '@/lib/redgifs/client';
import { QUEUE_NAMES } from '@/lib/queue/config';
import { log, isDryRun, withRetry } from './utils';

const COMPONENT = 'redgifs-sync';

/** Viral threshold: views per hour */
const VIRAL_VIEWS_PER_HOUR = 1000;

export interface RedgifsSyncJobData {
  accountId: string;
  username: string;
  userId: string;
}

/**
 * Process a single redgifs sync job
 */
export async function processor(job: Job<RedgifsSyncJobData>): Promise<void> {
  const { accountId, username, userId } = job.data;

  log({
    level: 'info',
    component: COMPONENT,
    message: `Starting RedGIFs sync for u/${username}`,
    jobId: job.id,
    accountId,
    username,
  });

  if (isDryRun) {
    log({
      level: 'info',
      component: COMPONENT,
      message: `[DRY_RUN] Would sync RedGIFs data for u/${username}`,
      jobId: job.id,
      accountId,
    });
    return;
  }

  // Get all posts with redgifsId for this account
  const postsWithRedgifs = await prisma.post.findMany({
    where: {
      redditAccountId: accountId,
      redgifsId: { not: null },
    },
    select: {
      id: true,
      redgifsId: true,
      redditPostId: true,
      subreddit: true,
      title: true,
    },
  });

  if (postsWithRedgifs.length === 0) {
    log({
      level: 'info',
      component: COMPONENT,
      message: `No RedGIFs posts found for u/${username}`,
      jobId: job.id,
      accountId,
    });
    return;
  }

  log({
    level: 'info',
    component: COMPONENT,
    message: `Syncing ${postsWithRedgifs.length} RedGIFs posts for u/${username}`,
    jobId: job.id,
    accountId,
  });

  const redgifs = getRedgifsClient();

  // Batch fetch all RedGIFs data
  const redgifsIds = postsWithRedgifs
    .map((p: { redgifsId: string | null }) => p.redgifsId)
    .filter((id: string | null): id is string => id !== null);

  const batchResults = await withRetry(
    () => redgifs.batchGetViews(redgifsIds),
    { component: COMPONENT }
  );

  let snapshotsCreated = 0;
  let viralDetected = 0;

  for (const post of postsWithRedgifs) {
    if (!post.redgifsId) continue;

    const data = batchResults.get(post.redgifsId);
    if (!data) {
      log({
        level: 'debug',
        component: COMPONENT,
        message: `No RedGIFs data found for ${post.redgifsId}`,
        jobId: job.id,
        redgifsId: post.redgifsId,
      });
      continue;
    }

    // Create snapshot
    await prisma.redgifsSnapshot.create({
      data: {
        postId: post.id,
        redgifsId: post.redgifsId,
        views: data.views,
        likes: data.likes,
        tags: data.tags,
      },
    });

    snapshotsCreated++;

    // Check for viral moment: compare with last snapshot
    const lastSnapshot = await prisma.redgifsSnapshot.findFirst({
      where: {
        postId: post.id,
        redgifsId: post.redgifsId,
      },
      orderBy: { snapshotAt: 'desc' },
      skip: 1, // Skip the one we just created
    });

    if (lastSnapshot) {
      const hoursElapsed = (Date.now() - lastSnapshot.snapshotAt.getTime()) / (1000 * 60 * 60);
      if (hoursElapsed > 0) {
        const viewsPerHour = (data.views - lastSnapshot.views) / hoursElapsed;

        if (viewsPerHour > VIRAL_VIEWS_PER_HOUR) {
          viralDetected++;

          log({
            level: 'info',
            component: COMPONENT,
            message: `🔥 Viral moment detected for ${post.redgifsId}: ${viewsPerHour.toFixed(0)} views/hr`,
            jobId: job.id,
            accountId,
            redgifsId: post.redgifsId,
            viewsPerHour,
            totalViews: data.views,
          });

          // Create alert — no specific AlertType for viral yet, 
          // but could use SUBREDDIT_CHANGE or a custom metadata flag
          // For now, log it. The schema doesn't have a VIRAL alert type.
        }

        log({
          level: 'debug',
          component: COMPONENT,
          message: `RedGIFs ${post.redgifsId}: ${data.views} views (+${(data.views - lastSnapshot.views)} in ${hoursElapsed.toFixed(1)}h), ${data.likes} likes`,
          jobId: job.id,
          redgifsId: post.redgifsId,
          views: data.views,
          viewsDelta: data.views - lastSnapshot.views,
          likes: data.likes,
          hoursElapsed,
          viewsPerHour,
        });
      }
    }
  }

  log({
    level: 'info',
    component: COMPONENT,
    message: `RedGIFs sync complete for u/${username}: ${snapshotsCreated} snapshots, ${viralDetected} viral`,
    jobId: job.id,
    accountId,
    snapshotsCreated,
    viralDetected,
    totalPosts: postsWithRedgifs.length,
  });
}

/**
 * Create the BullMQ Worker instance
 */
export function createWorker(connection: ConnectionOptions): Worker<RedgifsSyncJobData> {
  const worker = new Worker<RedgifsSyncJobData>(
    QUEUE_NAMES.REDGIFS_SYNC,
    processor,
    {
      connection,
      concurrency: 3,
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
