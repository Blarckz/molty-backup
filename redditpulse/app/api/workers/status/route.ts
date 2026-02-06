/**
 * Worker Status API Route
 * 
 * GET /api/workers/status
 * 
 * Returns queue health information: job counts (waiting, active, completed, failed),
 * last run times, and overall system status.
 * 
 * Protected: requires Authorization header or valid session.
 */

import { NextResponse } from 'next/server';
import { Queue } from 'bullmq';
import { QUEUE_NAMES, getRedisConnection, isRedisConfigured } from '@/lib/queue/config';

interface QueueStatus {
  name: string;
  counts: {
    waiting: number;
    active: number;
    completed: number;
    failed: number;
    delayed: number;
    paused: number;
  };
  isPaused: boolean;
}

export async function GET(request: Request): Promise<Response> {
  // Basic auth check — in production, use proper session/JWT validation
  const authHeader = request.headers.get('authorization');
  const apiKey = process.env.WORKER_STATUS_API_KEY;

  if (apiKey && authHeader !== `Bearer ${apiKey}`) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  if (!isRedisConfigured()) {
    return NextResponse.json({
      status: 'offline',
      message: 'REDIS_URL not configured — workers are not running',
      queues: [],
      timestamp: new Date().toISOString(),
    });
  }

  const connection = getRedisConnection();
  const queueStatuses: QueueStatus[] = [];
  const queuesToClose: Queue[] = [];

  try {
    for (const queueName of Object.values(QUEUE_NAMES)) {
      const queue = new Queue(queueName, { connection });
      queuesToClose.push(queue);

      const counts = await queue.getJobCounts(
        'waiting', 'active', 'completed', 'failed', 'delayed', 'paused'
      );
      const isPaused = await queue.isPaused();

      queueStatuses.push({
        name: queueName,
        counts: {
          waiting: counts.waiting ?? 0,
          active: counts.active ?? 0,
          completed: counts.completed ?? 0,
          failed: counts.failed ?? 0,
          delayed: counts.delayed ?? 0,
          paused: counts.paused ?? 0,
        },
        isPaused,
      });
    }

    // Also check the scheduler-triggers queue
    const schedulerQueue = new Queue('scheduler-triggers', { connection });
    queuesToClose.push(schedulerQueue);

    const schedulerCounts = await schedulerQueue.getJobCounts(
      'waiting', 'active', 'completed', 'failed', 'delayed'
    );
    const repeatableJobs = await schedulerQueue.getRepeatableJobs();

    const totalFailed = queueStatuses.reduce((sum, q) => sum + q.counts.failed, 0);
    const totalActive = queueStatuses.reduce((sum, q) => sum + q.counts.active, 0);

    const overallStatus = totalFailed > 10 ? 'degraded' : totalActive > 0 ? 'healthy' : 'idle';

    return NextResponse.json({
      status: overallStatus,
      queues: queueStatuses,
      scheduler: {
        name: 'scheduler-triggers',
        counts: {
          waiting: schedulerCounts.waiting ?? 0,
          active: schedulerCounts.active ?? 0,
          completed: schedulerCounts.completed ?? 0,
          failed: schedulerCounts.failed ?? 0,
          delayed: schedulerCounts.delayed ?? 0,
        },
        repeatableJobs: repeatableJobs.map(j => ({
          name: j.name,
          pattern: j.pattern,
          next: j.next ? new Date(j.next).toISOString() : null,
        })),
      },
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);

    return NextResponse.json(
      {
        status: 'error',
        message: `Failed to fetch queue status: ${message}`,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  } finally {
    // Clean up queue connections
    await Promise.allSettled(queuesToClose.map(q => q.close()));
  }
}
