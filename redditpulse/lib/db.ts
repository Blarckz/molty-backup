import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

function createPrismaClient(): PrismaClient {
  try {
    return new PrismaClient();
  } catch (e) {
    // During build time, return a proxy that doesn't connect
    console.warn("PrismaClient initialization failed, using build-time stub");
    return new Proxy({} as PrismaClient, {
      get: (_target, prop) => {
        if (prop === "$connect" || prop === "$disconnect") return () => Promise.resolve();
        return new Proxy(() => {}, {
          get: () => () => Promise.resolve(null),
          apply: () => Promise.resolve(null),
        });
      },
    });
  }
}

export const prisma: PrismaClient =
  globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
