/**
 * Prisma Client Singleton — Mock Mode
 * 
 * No DATABASE_URL configured yet. Returns a mock proxy for all DB calls.
 * When ready for production, set DATABASE_URL and replace with real PrismaClient.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

function createMockClient(): any {
  return new Proxy({} as any, {
    get(_target: any, prop: string | symbol) {
      if (prop === '$connect' || prop === '$disconnect') {
        return async () => {};
      }
      if (prop === 'then' || prop === 'catch' || prop === 'finally') {
        return undefined;
      }
      if (typeof prop === 'string' && !prop.startsWith('$')) {
        return new Proxy({}, {
          get(_t: any, method: string | symbol) {
            return async (...args: any[]) => {
              if (method === 'findMany') return [];
              if (method === 'findFirst' || method === 'findUnique') return null;
              if (method === 'count') return 0;
              if (method === 'create') return { id: 'mock-id', plan: 'free', email: '', name: '', ...(args[0]?.data ?? {}) };
              if (method === 'update') return { id: 'mock-id' };
              if (method === 'upsert') return { id: 'mock-id' };
              if (method === 'delete') return { id: 'mock-id' };
              if (method === 'deleteMany') return { count: 0 };
              if (method === 'updateMany') return { count: 0 };
              return null;
            };
          },
        });
      }
      return undefined;
    },
  });
}

const globalForPrisma = globalThis as unknown as { prisma: any };
export const prisma: any = globalForPrisma.prisma ?? createMockClient();
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
