/**
 * Job Scheduler
 * 
 * Cron-based scheduler that enqueues jobs for all active accounts.
 * Uses BullMQ repeatable jobs.
 * Respects plan limits: FREE = 1 account, CREATOR = 5, AGENCY = 30, ENTERPRISE = 100.
 */

import { Queue, type ConnectionOptions } from 'bullmq';
import { prisma } from '@/lib/db';
import {
  QUEUE_NAMES,
  PLAN_ACCOUNT_LIMITS,
  DEFAULT_JOB_OPTIONS,
  getRedisConnection,
  isRedisConfigured,
} from '@/lib/queue/config';
import { log } from './utils';

const COMPONENT = 'scheduler';

interface SchedulerQueues {
  karmaSync: Queue;
  postTracking: Queue;
  removalDetection: Queue;
  redgifsSync: Queue;
  accountHealth: Queue;
}

/**
 * Get active accounts for a user, respecting plan limits
 */
async function getActiveAccountsForUser(userId: string, plan: string): Promise<Array<{
  id: string;
  username: string;
}>> {
  const limit = PLAN_ACCOUNT_LIMITS[plan] ?? 1;

  return prisma.redditAccount.findMany({
    where: { userId },
    select: { id: true, username: true },
    take: limit,
    orderBy: { createdAt: 'asc' }, // Oldest first (first added = priority)
  });
}

/**
 * Get all active users and their accounts
 */
async function getAllActiveAccounts(): Promise<Array<{
  accountId: string;
  username: string;
  userId: string;
}>> {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      plan: true,
      redditAccounts: {
        select: { id: true, username: true },
        orderBy: { createdAt: 'asc' },
      },
    },
  });

  const accounts: Array<{ accountId: string; username: string; userId: string }> = [];

  for (const user of users) {
    const limit = PLAN_ACCOUNT_LIMITS[user.plan] ?? 1;
    const userAccounts = user.redditAccounts.slice(0, limit);

    for (const account of userAccounts) {
      accounts.push({
        accountId: account.id,
        username: account.username,
        userId: user.id,
      });
    }
  }

  return accounts;
}

/**
 * Enqueue jobs for all active accounts on a specific queue
 */
async function enqueueForAllAccounts(
  queue: Queue,
  queueName: string,
  accounts: Array<{ accountId: string; username: string; userId: string }>
): Promise<number> {
  let enqueued = 0;

  for (const { accountId, username, userId } of accounts) {
    const jobId = `${queueName}-${accountId}`;

    try {
      await queue.add(
        queueName,
        { accountId, username, userId },
        {
          jobId,
          // Deduplicate: don't add if same job is already waiting/active
          ...DEFAULT_JOB_OPTIONS,
        }
      );
      enqueued++;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      log({
        level: 'error',
        component: COMPONENT,
        message: `Failed to enqueue ${queueName} for ${username}: ${message}`,
        accountId,
        username,
        error: message,
      });
    }
  }

  return enqueued;
}

/**
 * Set up repeatable jobs (cron schedules)
 * These will fire at the specified intervals and trigger enqueuing.
 */
export async function setupRepeatableJobs(connection: ConnectionOptions): Promise<SchedulerQueues> {
  const queues: SchedulerQueues = {
    karmaSync: new Queue(QUEUE_NAMES.KARMA_SYNC, { connection, defaultJobOptions: DEFAULT_JOB_OPTIONS }),
    postTracking: new Queue(QUEUE_NAMES.POST_TRACKING, { connection, defaultJobOptions: DEFAULT_JOB_OPTIONS }),
    removalDetection: new Queue(QUEUE_NAMES.REMOVAL_DETECTION, { connection, defaultJobOptions: DEFAULT_JOB_OPTIONS }),
    redgifsSync: new Queue(QUEUE_NAMES.REDGIFS_SYNC, { connection, defaultJobOptions: DEFAULT_JOB_OPTIONS }),
    accountHealth: new Queue(QUEUE_NAMES.ACCOUNT_HEALTH, { connection, defaultJobOptions: DEFAULT_JOB_OPTIONS }),
  };

  // Define the scheduler queue — a separate queue that triggers the fan-out
  const schedulerQueue = new Queue('scheduler-triggers', {
    connection,
    defaultJobOptions: DEFAULT_JOB_OPTIONS,
  });

  // Remove existing repeatable jobs first (in case schedule changed)
  const existingRepeatables = await schedulerQueue.getRepeatableJobs();
  for (const job of existingRepeatables) {
    await schedulerQueue.removeRepeatableByKey(job.key);
  }

  // Add repeatable scheduler triggers
  await schedulerQueue.add(
    'trigger-karma-sync',
    { queueName: QUEUE_NAMES.KARMA_SYNC },
    { repeat: { pattern: '0 */6 * * *' }, jobId: 'trigger-karma-sync' } // Every 6 hours
  );

  await schedulerQueue.add(
    'trigger-post-tracking',
    { queueName: QUEUE_NAMES.POST_TRACKING },
    { repeat: { pattern: '0 */2 * * *' }, jobId: 'trigger-post-tracking' } // Every 2 hours
  );

  await schedulerQueue.add(
    'trigger-removal-detection',
    { queueName: QUEUE_NAMES.REMOVAL_DETECTION },
    { repeat: { pattern: '0 * * * *' }, jobId: 'trigger-removal-detection' } // Every 1 hour
  );

  await schedulerQueue.add(
    'trigger-redgifs-sync',
    { queueName: QUEUE_NAMES.REDGIFS_SYNC },
    { repeat: { pattern: '0 */4 * * *' }, jobId: 'trigger-redgifs-sync' } // Every 4 hours
  );

  await schedulerQueue.add(
    'trigger-account-health',
    { queueName: QUEUE_NAMES.ACCOUNT_HEALTH },
    { repeat: { pattern: '0 0 * * *' }, jobId: 'trigger-account-health' } // Daily at 00:00 UTC
  );

  log({
    level: 'info',
    component: COMPONENT,
    message: 'Repeatable scheduler triggers configured',
    schedules: {
      'karma-sync': 'every 6h',
      'post-tracking': 'every 2h',
      'removal-detection': 'every 1h',
      'redgifs-sync': 'every 4h',
      'account-health': 'daily at 00:00 UTC',
    },
  });

  return queues;
}

/**
 * Run a full scheduling cycle (enqueue jobs for all accounts on all queues).
 * Called by the scheduler trigger worker or manually.
 */
export async function runSchedulingCycle(
  queues: SchedulerQueues,
  targetQueue?: string
): Promise<void> {
  const accounts = await getAllActiveAccounts();

  log({
    level: 'info',
    component: COMPONENT,
    message: `Scheduling cycle: ${accounts.length} active accounts`,
    totalAccounts: accounts.length,
    targetQueue: targetQueue ?? 'all',
  });

  if (accounts.length === 0) {
    log({
      level: 'info',
      component: COMPONENT,
      message: 'No active accounts — skipping scheduling cycle',
    });
    return;
  }

  const results: Record<string, number> = {};

  if (!targetQueue || targetQueue === QUEUE_NAMES.KARMA_SYNC) {
    results[QUEUE_NAMES.KARMA_SYNC] = await enqueueForAllAccounts(
      queues.karmaSync, QUEUE_NAMES.KARMA_SYNC, accounts
    );
  }

  if (!targetQueue || targetQueue === QUEUE_NAMES.POST_TRACKING) {
    results[QUEUE_NAMES.POST_TRACKING] = await enqueueForAllAccounts(
      queues.postTracking, QUEUE_NAMES.POST_TRACKING, accounts
    );
  }

  if (!targetQueue || targetQueue === QUEUE_NAMES.REMOVAL_DETECTION) {
    results[QUEUE_NAMES.REMOVAL_DETECTION] = await enqueueForAllAccounts(
      queues.removalDetection, QUEUE_NAMES.REMOVAL_DETECTION, accounts
    );
  }

  if (!targetQueue || targetQueue === QUEUE_NAMES.REDGIFS_SYNC) {
    results[QUEUE_NAMES.REDGIFS_SYNC] = await enqueueForAllAccounts(
      queues.redgifsSync, QUEUE_NAMES.REDGIFS_SYNC, accounts
    );
  }

  if (!targetQueue || targetQueue === QUEUE_NAMES.ACCOUNT_HEALTH) {
    results[QUEUE_NAMES.ACCOUNT_HEALTH] = await enqueueForAllAccounts(
      queues.accountHealth, QUEUE_NAMES.ACCOUNT_HEALTH, accounts
    );
  }

  log({
    level: 'info',
    component: COMPONENT,
    message: 'Scheduling cycle complete',
    enqueued: results,
  });
}

/**
 * Create the scheduler trigger worker.
 * This worker listens on the 'scheduler-triggers' queue
 * and fans out jobs to the appropriate worker queues.
 */
export function createSchedulerWorker(connection: ConnectionOptions): {
  queues: Promise<SchedulerQueues>;
  close: () => Promise<void>;
} {
  if (!isRedisConfigured()) {
    log({
      level: 'warn',
      component: COMPONENT,
      message: 'REDIS_URL not set — scheduler running in mock mode (no jobs will be enqueued)',
    });
    return {
      queues: Promise.resolve({
        karmaSync: {} as Queue,
        postTracking: {} as Queue,
        removalDetection: {} as Queue,
        redgifsSync: {} as Queue,
        accountHealth: {} as Queue,
      }),
      close: async () => { /* no-op */ },
    };
  }

  const queuesPromise = setupRepeatableJobs(connection);

  // Dynamic import to avoid circular deps
  const { Worker } = require('bullmq') as typeof import('bullmq');

  const triggerWorker = new Worker(
    'scheduler-triggers',
    async (job) => {
      const queues = await queuesPromise;
      const targetQueue = job.data?.queueName as string | undefined;

      log({
        level: 'info',
        component: COMPONENT,
        message: `Scheduler trigger fired: ${job.name}`,
        jobId: job.id,
        targetQueue,
      });

      await runSchedulingCycle(queues, targetQueue);
    },
    { connection, concurrency: 1 }
  );

  triggerWorker.on('failed', (job, err) => {
    log({
      level: 'error',
      component: COMPONENT,
      message: `Scheduler trigger failed: ${job?.name}`,
      jobId: job?.id,
      error: err.message,
    });
  });

  return {
    queues: queuesPromise,
    close: async () => {
      await triggerWorker.close();
      const queues = await queuesPromise;
      await Promise.all([
        queues.karmaSync.close(),
        queues.postTracking.close(),
        queues.removalDetection.close(),
        queues.redgifsSync.close(),
        queues.accountHealth.close(),
      ]);
    },
  };
}
