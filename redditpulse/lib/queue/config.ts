/**
 * Queue Configuration
 * 
 * Redis connection, queue names, and default job options for BullMQ.
 * All queues use the same Redis instance.
 */

import { Queue, type ConnectionOptions, type DefaultJobOptions } from 'bullmq';

// ============ Redis Connection ============

function parseRedisUrl(url: string): ConnectionOptions {
  try {
    const parsed = new URL(url);
    return {
      host: parsed.hostname || 'localhost',
      port: parseInt(parsed.port || '6379', 10),
      password: parsed.password || undefined,
      username: parsed.username || undefined,
      db: parsed.pathname ? parseInt(parsed.pathname.slice(1) || '0', 10) : 0,
    };
  } catch {
    return { host: 'localhost', port: 6379 };
  }
}

export function getRedisConnection(): ConnectionOptions {
  const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
  return parseRedisUrl(redisUrl);
}

/**
 * Check if Redis is configured (not just using default localhost)
 */
export function isRedisConfigured(): boolean {
  return !!process.env.REDIS_URL;
}

// ============ Queue Names ============

export const QUEUE_NAMES = {
  KARMA_SYNC: 'karma-sync',
  POST_TRACKING: 'post-tracking',
  REMOVAL_DETECTION: 'removal-detection',
  REDGIFS_SYNC: 'redgifs-sync',
  ACCOUNT_HEALTH: 'account-health',
} as const;

export type QueueName = (typeof QUEUE_NAMES)[keyof typeof QUEUE_NAMES];

// ============ Default Job Options ============

export const DEFAULT_JOB_OPTIONS: DefaultJobOptions = {
  attempts: 3,
  backoff: {
    type: 'exponential',
    delay: 30_000, // 30s base, then 60s, 120s
  },
  removeOnComplete: {
    age: 86_400, // 24 hours in seconds
  },
  removeOnFail: {
    age: 604_800, // 7 days in seconds
  },
};

// ============ Plan Limits ============

export const PLAN_ACCOUNT_LIMITS: Record<string, number> = {
  FREE: 1,
  CREATOR: 5,
  AGENCY: 30,
  ENTERPRISE: 100,
};

// ============ Queue Factory ============

const queueInstances = new Map<string, Queue>();

export function getQueue(name: QueueName): Queue {
  if (!queueInstances.has(name)) {
    const connection = getRedisConnection();
    const queue = new Queue(name, {
      connection,
      defaultJobOptions: DEFAULT_JOB_OPTIONS,
    });
    queueInstances.set(name, queue);
  }
  return queueInstances.get(name)!;
}

/**
 * Get all queues (for status checks)
 */
export function getAllQueues(): Map<string, Queue> {
  for (const name of Object.values(QUEUE_NAMES)) {
    getQueue(name); // Ensure all are instantiated
  }
  return queueInstances;
}

/**
 * Close all queue connections gracefully
 */
export async function closeAllQueues(): Promise<void> {
  const closePromises: Promise<void>[] = [];
  for (const [name, queue] of queueInstances) {
    console.log(JSON.stringify({ level: 'info', component: 'queue', message: `Closing queue: ${name}` }));
    closePromises.push(queue.close());
  }
  await Promise.all(closePromises);
  queueInstances.clear();
}
