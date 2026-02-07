// Simple in-memory rate limiter for API routes
// Replace with Redis-backed limiter when scaling

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const limits = new Map<string, RateLimitEntry>();

// Clean up expired entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of limits) {
    if (entry.resetAt < now) limits.delete(key);
  }
}, 5 * 60 * 1000);

export interface RateLimitConfig {
  windowMs: number;  // Time window in ms
  max: number;       // Max requests per window
}

export const RATE_LIMITS = {
  // Public endpoints
  scan: { windowMs: 3600000, max: 5 },          // 5 scans/hour free
  scanPaid: { windowMs: 3600000, max: 50 },      // 50 scans/hour paid
  shadowban: { windowMs: 60000, max: 10 },        // 10/min
  
  // Data endpoints
  subreddits: { windowMs: 60000, max: 30 },       // 30/min
  modNetwork: { windowMs: 60000, max: 20 },        // 20/min
  subRules: { windowMs: 60000, max: 20 },          // 20/min
  
  // Heavy endpoints
  metadataClean: { windowMs: 60000, max: 5 },      // 5/min
  titles: { windowMs: 60000, max: 20 },             // 20/min
  clickTracking: { windowMs: 60000, max: 10 },      // 10/min
  
  // Auth
  login: { windowMs: 900000, max: 10 },             // 10/15min
  register: { windowMs: 3600000, max: 3 },           // 3/hour

  // Default
  default: { windowMs: 60000, max: 60 },             // 60/min
} as const;

export function getClientIP(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  const real = request.headers.get('x-real-ip');
  if (real) return real;
  return 'unknown';
}

export function rateLimit(
  ip: string,
  endpoint: string,
  config: RateLimitConfig = RATE_LIMITS.default
): { allowed: boolean; remaining: number; resetAt: number } {
  const key = `${ip}:${endpoint}`;
  const now = Date.now();
  const entry = limits.get(key);

  if (!entry || entry.resetAt < now) {
    limits.set(key, { count: 1, resetAt: now + config.windowMs });
    return { allowed: true, remaining: config.max - 1, resetAt: now + config.windowMs };
  }

  entry.count++;
  if (entry.count > config.max) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt };
  }

  return { allowed: true, remaining: config.max - entry.count, resetAt: entry.resetAt };
}

export function rateLimitResponse(resetAt: number): Response {
  return new Response(
    JSON.stringify({ error: 'Too many requests. Please try again later.' }),
    {
      status: 429,
      headers: {
        'Content-Type': 'application/json',
        'Retry-After': String(Math.ceil((resetAt - Date.now()) / 1000)),
        'X-RateLimit-Reset': String(Math.ceil(resetAt / 1000)),
      },
    }
  );
}
