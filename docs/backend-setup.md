# RedditPulse Backend Setup Documentation

**Date:** 2025-07-18
**Status:** ⏳ BLOCKED — needs sudo password for apt install

---

## Overview

RedditPulse needs PostgreSQL and Redis as backend infrastructure. Currently running with a **mock Prisma client** that returns empty/fake data for all DB operations.

## Current State

### What's Installed
- ❌ PostgreSQL — NOT installed
- ❌ Redis — NOT installed
- ✅ Prisma schema — 12 models, well-structured
- ✅ Node.js 22.22.0
- ✅ Prisma CLI available via npx

### Prisma Schema (12 models)
1. `User` — platform users, plans, payment info, alerts config
2. `RedditAccount` — tracked Reddit accounts per user
3. `KarmaSnapshot` — time-series karma data
4. `Post` — tracked Reddit posts
5. `PostScore` — time-series post scores
6. `RedgifsSnapshot` — RedGIFs view tracking
7. `PostRemoval` — removal events
8. `Subreddit` — subreddit research database
9. `SubredditStats` — weekly subreddit snapshots
10. `Alert` — user notifications
11. `ApiUsage` — rate limiting tracking
12. `AccountScan` — cached free scan results

### Enums
- `Plan`: FREE, CREATOR, AGENCY, ENTERPRISE
- `RemovalType`: MOD, AUTOMOD, ADMIN, SPAM_FILTER, USER_DELETED, UNKNOWN
- `AlertType`: REMOVAL, SHADOWBAN, KARMA_DROP, SUBREDDIT_CHANGE, ACCOUNT_SUSPENDED, BAN_WAVE, HEALTH_WARNING

---

## Step 1: Install PostgreSQL + Redis (NEEDS SUDO)

```bash
sudo apt update && sudo apt install -y postgresql postgresql-contrib redis-server
sudo systemctl enable postgresql redis-server
sudo systemctl start postgresql redis-server
```

## Step 2: Create Database & User

```bash
sudo -u postgres psql -c "CREATE USER redditpulse WITH PASSWORD 'rp_2026_prod';"
sudo -u postgres psql -c "CREATE DATABASE redditpulse OWNER redditpulse;"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE redditpulse TO redditpulse;"
```

## Step 3: Update .env

File: `/home/petar/clawd/redditpulse/.env`

Current contents:
```
DATABASE_URL="postgresql://johndoe:randompassword@localhost:5432/mydb?schema=public"
```

Replace with:
```
DATABASE_URL="postgresql://redditpulse:rp_2026_prod@localhost:5432/redditpulse"
REDIS_URL="redis://localhost:6379"
```

## Step 4: Run Prisma Migrations

```bash
cd /home/petar/clawd/redditpulse
npx prisma generate
npx prisma db push
```

## Step 5: Verify

```bash
# Test Postgres
psql -U redditpulse -d redditpulse -h localhost -c "SELECT 1;"

# Test Redis
redis-cli ping   # Should return PONG

# Test Prisma connection
cd /home/petar/clawd/redditpulse
npx prisma db pull
```

## Step 6: Switch from Mock to Real Prisma Client

### Current Mock: `lib/db.ts`

**What it does:**
The file creates a `Proxy`-based mock that intercepts ALL Prisma model calls:
- `findMany` → returns `[]`
- `findFirst` / `findUnique` → returns `null`
- `count` → returns `0`
- `create` → returns `{ id: 'mock-id', ...data }`
- `update` / `upsert` → returns `{ id: 'mock-id' }`
- `delete` → returns `{ id: 'mock-id' }`
- `deleteMany` / `updateMany` → returns `{ count: 0 }`
- `$connect` / `$disconnect` → no-op

**Files that import from `lib/db.ts` (8 files):**
1. `app/api/auth/[...nextauth]/route.ts` — NextAuth adapter
2. `app/api/auth/register/route.ts` — user registration
3. `app/api/payments/webhook/route.ts` — payment webhooks
4. `lib/workers/account-health.ts` — health scoring worker
5. `lib/workers/karma-sync.ts` — karma tracking worker
6. `lib/workers/scheduler.ts` — job scheduler
7. `lib/workers/removal-detection.ts` — removal detection worker
8. `lib/workers/post-tracking.ts` — post tracking worker
9. `lib/workers/redgifs-sync.ts` — RedGIFs sync worker

### To Switch to Real Prisma

Replace `lib/db.ts` with:

```typescript
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma: PrismaClient =
  globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
```

**No other files need changes** — they all import `{ prisma }` from `@/lib/db`, so the interface is identical.

### Additional Mock Data: `lib/mock-data.ts`

This file contains hardcoded demo data (5 fake Reddit accounts, posts, removals, alerts, RedGIFs data, etc.) used by:
- `app/dashboard/components/title-analysis.tsx` — falls back to mock posts if no real data
- `app/dashboard/components/content-type-analysis.tsx` — same fallback pattern

These dashboard components have their OWN inline `mockPosts` arrays (not importing from `lib/mock-data.ts`). The `lib/mock-data.ts` file itself is not imported anywhere in the app code — it appears to be a reference/seed data file.

**No changes needed to mock-data.ts for the switch** — the dashboard components gracefully fall back to their inline mocks when the API returns empty arrays.

---

## Quick Reference: Complete Setup Script

Run this as root or with sudo:

```bash
#!/bin/bash
set -e

# Install
apt update && apt install -y postgresql postgresql-contrib redis-server
systemctl enable postgresql redis-server
systemctl start postgresql redis-server

# Create DB
sudo -u postgres psql -c "CREATE USER redditpulse WITH PASSWORD 'rp_2026_prod';"
sudo -u postgres psql -c "CREATE DATABASE redditpulse OWNER redditpulse;"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE redditpulse TO redditpulse;"

echo "Done! Now run as petar:"
echo "  cd /home/petar/clawd/redditpulse"
echo "  # Update .env first"
echo "  npx prisma generate"
echo "  npx prisma db push"
```
