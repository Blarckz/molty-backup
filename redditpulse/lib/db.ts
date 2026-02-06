/**
 * Prisma Client Singleton
 * 
 * Prevents multiple instances in development (Next.js hot reload).
 * Falls back to a no-op mock when DATABASE_URL is not set.
 */

import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient(): PrismaClient {
  if (!process.env.DATABASE_URL) {
    console.warn('[DB] DATABASE_URL not set — using mock Prisma client');
    // Return a proxy that logs calls instead of crashing
    return new Proxy({} as PrismaClient, {
      get(_target, prop) {
        if (prop === '$connect' || prop === '$disconnect') {
          return async () => { /* no-op */ };
        }
        if (typeof prop === 'string' && !prop.startsWith('$')) {
          return new Proxy({}, {
            get(_t, method) {
              return async (...args: unknown[]) => {
                console.log(JSON.stringify({
                  level: 'debug',
                  component: 'db-mock',
                  message: `Mock DB call: ${String(prop)}.${String(method)}`,
                  args: args.length > 0 ? args : undefined,
                }));
                // Return sensible defaults
                if (method === 'findMany') return [];
                if (method === 'findFirst' || method === 'findUnique') return null;
                if (method === 'count') return 0;
                if (method === 'create') return { id: 'mock-id', ...((args[0] as Record<string, unknown>)?.data ?? {}) };
                if (method === 'update') return { id: 'mock-id' };
                if (method === 'upsert') return { id: 'mock-id' };
                return null;
              };
            },
          });
        }
        return undefined;
      },
    });
  }

  return new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
