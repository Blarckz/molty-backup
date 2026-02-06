/**
 * Worker Entry Point
 * 
 * Starts all workers and the scheduler.
 * Run as a separate process: `npx tsx lib/workers/index.ts`
 * 
 * Workers do NOT auto-start on import. This file is the explicit starter.
 */

import type { Worker, ConnectionOptions } from 'bullmq';
import { getRedisConnection, isRedisConfigured } from '@/lib/queue/config';
import { log } from './utils';

import { createWorker as createKarmaSyncWorker } from './karma-sync';
import { createWorker as createPostTrackingWorker } from './post-tracking';
import { createWorker as createRemovalDetectionWorker } from './removal-detection';
import { createWorker as createRedgifsSyncWorker } from './redgifs-sync';
import { createWorker as createAccountHealthWorker } from './account-health';
import { createSchedulerWorker } from './scheduler';

const COMPONENT = 'worker-main';

interface WorkerRegistry {
  workers: Worker[];
  schedulerClose: (() => Promise<void>) | null;
}

/**
 * Start all workers. Returns a registry for graceful shutdown.
 */
export function startAllWorkers(): WorkerRegistry {
  if (!isRedisConfigured()) {
    log({
      level: 'warn',
      component: COMPONENT,
      message: 'REDIS_URL not set — workers will not start. Set REDIS_URL to enable.',
    });
    return { workers: [], schedulerClose: null };
  }

  const connection: ConnectionOptions = getRedisConnection();
  const workers: Worker[] = [];

  log({
    level: 'info',
    component: COMPONENT,
    message: 'Starting all workers...',
    redis: process.env.REDIS_URL ? '(configured)' : 'localhost:6379',
    dryRun: process.env.DRY_RUN === 'true',
  });

  // Create workers
  workers.push(createKarmaSyncWorker(connection));
  log({ level: 'info', component: COMPONENT, message: '✓ karma-sync worker started' });

  workers.push(createPostTrackingWorker(connection));
  log({ level: 'info', component: COMPONENT, message: '✓ post-tracking worker started' });

  workers.push(createRemovalDetectionWorker(connection));
  log({ level: 'info', component: COMPONENT, message: '✓ removal-detection worker started' });

  workers.push(createRedgifsSyncWorker(connection));
  log({ level: 'info', component: COMPONENT, message: '✓ redgifs-sync worker started' });

  workers.push(createAccountHealthWorker(connection));
  log({ level: 'info', component: COMPONENT, message: '✓ account-health worker started' });

  // Create scheduler
  const scheduler = createSchedulerWorker(connection);
  log({ level: 'info', component: COMPONENT, message: '✓ scheduler started' });

  log({
    level: 'info',
    component: COMPONENT,
    message: `All ${workers.length} workers started successfully`,
    workerCount: workers.length,
  });

  return {
    workers,
    schedulerClose: scheduler.close,
  };
}

/**
 * Gracefully shut down all workers
 */
export async function shutdownAllWorkers(registry: WorkerRegistry): Promise<void> {
  log({
    level: 'info',
    component: COMPONENT,
    message: 'Shutting down workers...',
  });

  const closePromises = registry.workers.map(async (worker) => {
    try {
      await worker.close();
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      log({
        level: 'error',
        component: COMPONENT,
        message: `Error closing worker: ${message}`,
        error: message,
      });
    }
  });

  if (registry.schedulerClose) {
    closePromises.push(registry.schedulerClose());
  }

  await Promise.all(closePromises);

  log({
    level: 'info',
    component: COMPONENT,
    message: 'All workers shut down',
  });
}

// ============ Standalone Execution ============
// Run this file directly to start the worker process

const isMainModule = typeof require !== 'undefined'
  && require.main === module;

// Also detect tsx/ts-node execution via argv
const isDirectExecution = isMainModule
  || process.argv[1]?.includes('workers/index');

if (isDirectExecution) {
  const registry = startAllWorkers();

  // Graceful shutdown handlers
  const shutdown = async (signal: string) => {
    log({
      level: 'info',
      component: COMPONENT,
      message: `Received ${signal}, shutting down gracefully...`,
    });
    await shutdownAllWorkers(registry);
    process.exit(0);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  // Keep process alive
  log({
    level: 'info',
    component: COMPONENT,
    message: 'Worker process running. Press Ctrl+C or send SIGTERM to stop.',
  });
}

export { createWorker as createKarmaSyncWorker } from './karma-sync';
export { createWorker as createPostTrackingWorker } from './post-tracking';
export { createWorker as createRemovalDetectionWorker } from './removal-detection';
export { createWorker as createRedgifsSyncWorker } from './redgifs-sync';
export { createWorker as createAccountHealthWorker } from './account-health';
export { createSchedulerWorker } from './scheduler';
