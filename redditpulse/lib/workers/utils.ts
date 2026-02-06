/**
 * Shared worker utilities
 * 
 * Structured logging, dry-run checks, common types.
 */

export const isDryRun = process.env.DRY_RUN === 'true';

export interface StructuredLog {
  level: 'info' | 'warn' | 'error' | 'debug';
  component: string;
  message: string;
  jobId?: string;
  accountId?: string;
  username?: string;
  [key: string]: unknown;
}

export function log(entry: StructuredLog): void {
  const timestamp = new Date().toISOString();
  console.log(JSON.stringify({ timestamp, ...entry }));
}

/**
 * Map Reddit's removed_by_category to our RemovalType enum
 */
export function mapRemovalType(removedByCategory: string | null): 'MOD' | 'AUTOMOD' | 'ADMIN' | 'SPAM_FILTER' | 'USER_DELETED' | 'UNKNOWN' {
  if (!removedByCategory) return 'UNKNOWN';

  switch (removedByCategory) {
    case 'moderator':
    case 'community_ops':
      return 'MOD';
    case 'automod_filtered':
      return 'AUTOMOD';
    case 'admin':
    case 'anti_evil_ops':
    case 'content_takedown':
    case 'copyright_takedown':
      return 'ADMIN';
    case 'deleted':
      return 'USER_DELETED';
    default:
      return 'UNKNOWN';
  }
}

/**
 * Sleep helper for rate limit backoff
 */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Retry wrapper that handles Reddit 429s
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  options: { maxRetries?: number; baseDelayMs?: number; component?: string } = {}
): Promise<T> {
  const { maxRetries = 3, baseDelayMs = 5000, component = 'worker' } = options;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const isRateLimit = message.includes('429') || message.includes('Rate limited');

      if (attempt === maxRetries) {
        throw err;
      }

      const delayMs = isRateLimit
        ? baseDelayMs * Math.pow(2, attempt) // Exponential for rate limits
        : baseDelayMs * (attempt + 1);       // Linear for other errors

      log({
        level: 'warn',
        component,
        message: `Attempt ${attempt + 1}/${maxRetries + 1} failed, retrying in ${delayMs}ms`,
        error: message,
        isRateLimit,
      });

      await sleep(delayMs);
    }
  }

  // TypeScript: unreachable but satisfies return type
  throw new Error('withRetry: exhausted retries');
}
