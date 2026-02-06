# RedditPulse — Reddit Account Operations Analytics SaaS

## Product Plan v1.0 — February 2026

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Market Analysis](#market-analysis)
3. [Competitor Deep Dive](#competitor-deep-dive)
4. [User Personas](#user-personas)
5. [Feature Matrix — Free vs Premium](#feature-matrix)
6. [Technical Architecture](#technical-architecture)
7. [Database Schema](#database-schema)
8. [Reddit API Strategy & Cost Calculations](#api-strategy)
9. [Pricing Strategy](#pricing-strategy)
10. [MVP Scope & Timeline](#mvp-timeline)
11. [Growth & Marketing Plan](#growth-plan)
12. [Legal Risk Assessment](#legal-risk)
13. [Revenue Projections](#revenue-projections)
14. [Phase Roadmap](#phase-roadmap)
15. [Hosting & Infrastructure Costs](#infrastructure-costs)
16. [Risk Register](#risk-register)

---

## 1. Executive Summary <a name="executive-summary"></a>

**RedditPulse** is a Reddit account operations analytics platform purpose-built for content creators and marketers who use Reddit as a distribution channel. The primary audience is OnlyFans creators and agencies who manage multiple Reddit accounts to promote NSFW content, but the tool generalizes to any Reddit power-user or marketing operation.

### The Problem

Reddit marketers — especially in the OF/adult content space — manage 5-30+ accounts, post across hundreds of NSFW subreddits, and have zero tooling for understanding what's actually working. They don't know:

- Which posts got silently removed (shadow-removed by AutoMod or mods)
- Which subreddits actually drive clicks/conversions vs. vanity metrics
- Whether their accounts are shadowbanned or karma-throttled
- Optimal posting times per subreddit
- Which accounts are healthy vs. at risk of suspension
- How strict specific subreddit moderators are

They track this manually in spreadsheets — or they don't track it at all.

### The Opportunity

**No existing tool focuses on Reddit account operations analytics.** Social Rise ($22-30/mo) dominates the posting/scheduling space for NSFW Reddit marketers, but their analytics are shallow — post counts and basic engagement. Nobody offers:

- Multi-account health dashboards
- Real-time post removal detection with classification (mod vs. admin vs. spam filter)
- Subreddit-level ROI analysis
- Shadowban detection
- Karma velocity tracking and anomaly alerts
- Subreddit intelligence (mod strictness scores, posting requirements, removal rates)

### Business Model

- **Free tier:** Limited subreddit research data + 1 account scan (partial data, blurred details → upsell)
- **Premium:** $49/mo for individuals (up to 5 accounts), $99/mo for agencies (up to 30 accounts)
- **Target:** 100 paying users within 6 months, 500 within 12 months

### Revenue Target

- **Month 6:** ~$5,000/mo (100 users × avg $50)
- **Month 12:** ~$30,000/mo (500 users × avg $60)
- **Month 24:** ~$100,000/mo (1,500 users × avg $67)

---

## 2. Market Analysis <a name="market-analysis"></a>

### Market Size

**OnlyFans creator ecosystem:**
- ~3 million OnlyFans creators globally (2025 estimates)
- ~500,000 actively earning >$100/mo
- ~50,000-100,000 use Reddit as a primary promotion channel
- ~10,000-20,000 are "serious" Reddit promoters (multiple accounts, daily posting)
- ~2,000-5,000 are agencies/managers handling multiple creators

**Addressable market for RedditPulse:**
- **TAM:** 100,000 Reddit-promoting OF creators × $50/mo = $60M/year
- **SAM:** 20,000 serious promoters × $50/mo = $12M/year
- **SOM (Year 1):** 500 users × $60/mo avg = $360K/year

**Adjacent markets:**
- SFW Reddit marketers (SaaS companies, affiliate marketers, crypto projects)
- Reddit community managers
- Brand social media teams
- Political campaigns using Reddit

### Market Trends

1. **OnlyFans is still growing** — $6.6B in creator payouts in 2024, up from $5.5B in 2023
2. **Reddit traffic is massive** — 1.7B monthly visits, 3rd most visited site in US
3. **Reddit's API crackdown** (2023) killed cheap scraping, but official API is still free at 100 req/min
4. **Creator economy professionalization** — tools like Manychat, Supercreator, etc. are growing
5. **Multi-platform promotion** is standard — creators need analytics per channel

### Why Now

- Reddit API stabilized after the 2023 upheaval — clear rules now
- Social Rise proved the NSFW Reddit tool market exists and pays
- No one has tackled the analytics/operations side yet
- Petar has working internal tools and deep domain expertise
- AI can now help analyze removal patterns, optimal posting, etc.

---

## 3. Competitor Deep Dive <a name="competitor-deep-dive"></a>

### Competitor Pricing Table

| Tool | Price | Focus | NSFW? | Multi-Account | Removal Detection | Subreddit Research | API Method |
|------|-------|-------|-------|---------------|-------------------|--------------------|------------|
| **Social Rise** | $22-30/mo | Posting/scheduling | ✅ Yes | ✅ Yes | ❌ No | ✅ Basic (15K subs) | OAuth + 9M mobile proxies |
| **GummySearch** | $29-79/mo | Market research | ❌ No | ❌ No | ❌ No | ✅ Good (SFW) | OAuth API |
| **TrackReddit** | $15-30/mo | Keyword monitoring | ❌ No | ❌ No | ❌ No | ❌ No | Scraping |
| **Brand24** | $79-399/mo | Enterprise social listening | ❌ No | ❌ No | ❌ No | ❌ No | Multiple APIs |
| **Later/Hootsuite** | $25-100/mo | Multi-platform scheduling | ❌ No | ✅ Yes | ❌ No | ❌ No | Official APIs |
| **RedditPulse (us)** | $0-99/mo | Account ops analytics | ✅ Yes | ✅ Yes | ✅ Yes | ✅ Deep | OAuth API |

### Social Rise — Deep Analysis

Social Rise is the closest competitor and the market validation:

**What they do well:**
- 15,000+ NSFW subreddit database with posting rules
- Post scheduling with queue management
- Auto-responder for DMs
- "Ban Shield" (unclear mechanism — likely proxy rotation + account health checks)
- Content manager for media assets
- They charge $22-30/mo and have thousands of users

**What they DON'T do (our opportunity):**
- No post removal detection or classification
- No shadowban detection
- No karma velocity tracking
- No multi-account health dashboard with risk scores
- No subreddit ROI analysis (which subs actually drive bio clicks)
- No posting pattern optimization beyond basic "best times"
- No mod strictness scoring
- No account requirement checking per subreddit

**Their weakness is our strength:** Social Rise is a POSTING tool. We're an ANALYTICS tool. They're complementary, not competitive. A user would use Social Rise to schedule posts and RedditPulse to understand what's working and keep accounts healthy.

### Positioning

**Social Rise** = "Post to Reddit efficiently"
**RedditPulse** = "Understand what's working and keep your accounts alive"

This is analogous to Buffer (scheduling) vs. Sprout Social (analytics) in the broader social media space. Both can coexist.

---

## 4. User Personas <a name="user-personas"></a>

### Persona 1: Solo Creator — "Mia"

- **Profile:** 24F, OnlyFans creator, earns $3,000-8,000/mo
- **Reddit usage:** 1-3 accounts, posts to 20-40 NSFW subreddits daily
- **Pain points:**
  - Doesn't know which subreddits actually drive subscribers
  - Posts get removed silently — she reposts to the same subs not knowing
  - Got shadowbanned once, didn't notice for 2 weeks
  - Spends 2-3 hours/day on Reddit promotion, wants to optimize
- **Willingness to pay:** $20-50/mo if it saves her 30+ min/day
- **Feature needs:** Removal alerts, best posting times, subreddit recommendations
- **Discovery:** Telegram creator groups, Reddit promotion subreddits

### Persona 2: Multi-Account Operator — "Jake"

- **Profile:** 28M, manages promotion for 3-5 OF creators
- **Reddit usage:** 15-25 accounts across creators, posts 50-100 times/day
- **Pain points:**
  - Can't track account health at scale — which accounts are close to getting banned?
  - Karma tracking is manual (spreadsheets)
  - Doesn't know which subreddits have gotten stricter or changed rules
  - Needs to onboard new accounts and know which subs they qualify for
- **Willingness to pay:** $50-100/mo — this is a business expense
- **Feature needs:** Multi-account dashboard, account health scores, subreddit requirements database
- **Discovery:** OF agency networks, Telegram groups, word of mouth

### Persona 3: Agency — "RedGlow Marketing"

- **Profile:** 5-person team managing 20+ OF creators
- **Reddit usage:** 50-100+ accounts, complex posting schedules across 500+ subreddits
- **Pain points:**
  - No centralized view of all accounts and their statuses
  - Team members don't know which accounts are burned/banned
  - Client reporting is manual — can't show ROI per subreddit
  - Subreddit rules change constantly, no way to track
- **Willingness to pay:** $200-500/mo — need team features, white-label reports
- **Feature needs:** Team access, client-separated dashboards, automated reports, API access
- **Discovery:** Industry conferences, agency networks, direct outreach

### Persona 4: SFW Reddit Marketer — "Alex"

- **Profile:** 32M, SaaS marketer who uses Reddit for content distribution
- **Reddit usage:** 1-3 accounts, posts to niche subreddits
- **Pain points:**
  - Posts get auto-removed and he doesn't know why
  - Wants to find high-engagement subreddits in his niche
  - Needs to track which content types perform best
- **Willingness to pay:** $30-50/mo
- **Feature needs:** Subreddit research, removal detection, engagement analytics
- **Discovery:** SEO/marketing communities, Product Hunt, Twitter/X

---

## 5. Feature Matrix — Free vs Premium <a name="feature-matrix"></a>

### Free Tier (Lead Magnet)

The free tier exists to get users in the door and demonstrate value. It should be genuinely useful but leave them wanting more.

| Feature | Free Tier | Details |
|---------|-----------|---------|
| **Subreddit Explorer** | ✅ Full access | Browse top 5,000 NSFW subreddits with stats, rules, requirements. This is the honey pot. |
| **Account Scan** | ✅ 1 account, partial data | Scan any Reddit username — show last 10 posts with scores, karma summary. Blur/lock detailed analytics behind premium. |
| **Removal Check** | ✅ 3 posts/day | Check if a specific post was removed. Show result but not the "why" classification. |
| **Shadowban Check** | ✅ Unlimited | Simple shadowban checker — instant value, brings traffic. |
| **Subreddit Requirements** | ✅ Basic | Show karma/age requirements for top 500 subs. Lock the full 5,000+ database. |
| **Posting Time Heatmap** | ✅ Top 50 subs only | Show best posting times for the most popular NSFW subreddits. |

**Upsell triggers on free tier:**
- "This account has 3 removed posts in the last week. **Upgrade to see removal details →**"
- "Your karma velocity dropped 40% this week. **Upgrade to see full trends →**"
- "This subreddit removed 23% of posts last month. **Upgrade to see mod strictness score →**"
- Blurred data tables — they can see structure but not values

### Premium — Creator ($49/mo)

| Feature | Details |
|---------|---------|
| **Multi-Account Dashboard** | Up to 5 Reddit accounts, unified view |
| **Full Account Analytics** | Karma history, post performance, engagement trends |
| **Removal Detection + Classification** | Real-time alerts. Classified as: mod removal, AutoMod, admin, spam filter, user-deleted |
| **Subreddit ROI Analysis** | Per-subreddit metrics: avg score, removal rate, engagement rate, best posting time |
| **Shadowban Monitoring** | Continuous monitoring with instant alerts |
| **Karma Velocity Tracking** | Daily/weekly karma trends with anomaly detection |
| **Subreddit Research (Full)** | All 5,000+ NSFW subs with deep stats: mod strictness, removal rates, best times, requirements |
| **Posting Time Optimizer** | ML-based optimal posting times per subreddit, per day of week |
| **Account Health Score** | 0-100 score based on karma trend, removal rate, account age, activity patterns |
| **Email/Telegram Alerts** | Removal alerts, shadowban alerts, karma drops |
| **Export to CSV** | Download all data |

### Premium — Agency ($99/mo)

Everything in Creator, plus:

| Feature | Details |
|---------|---------|
| **Up to 30 accounts** | Full analytics for all |
| **Team Access** | Up to 3 team members with role-based access |
| **Client Separation** | Group accounts by client/creator for separate dashboards |
| **Automated Reports** | Weekly/monthly PDF reports per client |
| **Subreddit Change Alerts** | Get notified when subreddit rules/requirements change |
| **API Access** | REST API for custom integrations |
| **Priority Support** | Telegram group + direct support |
| **Account Requirement Checker** | "Can account X post in subreddit Y?" — checks age, karma, verification status |

### Future Premium Add-Ons

| Feature | Price | Details |
|---------|-------|---------|
| **Additional accounts** | $2/account/mo | Beyond plan limits |
| **White-label reports** | $49/mo | Custom branding on PDF reports |
| **Subreddit monitoring** | $19/mo | Track specific subreddits for rule changes, mod activity |
| **Competitor tracking** | $29/mo | Track competitor accounts' posting patterns |

---

## 6. Technical Architecture <a name="technical-architecture"></a>

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
│                    Next.js 14 (App Router)                        │
│              Deployed on Vercel (or Coolify self-host)            │
│                                                                   │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────────┐    │
│  │Dashboard │ │Subreddit │ │Account   │ │Free Tools        │    │
│  │(Premium) │ │Explorer  │ │Scanner   │ │(Shadowban check) │    │
│  └──────────┘ └──────────┘ └──────────┘ └──────────────────┘    │
└──────────────────────┬───────────────────────────────────────────┘
                       │ API calls (tRPC or REST)
                       ▼
┌─────────────────────────────────────────────────────────────────┐
│                         BACKEND                                  │
│                    Node.js (Fastify or Hono)                     │
│              OR Next.js API routes (simpler for MVP)             │
│                                                                   │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────────────┐    │
│  │Auth (Clerk   │ │Reddit API    │ │Analytics Engine      │    │
│  │ or NextAuth) │ │Proxy Layer   │ │(aggregation, scores) │    │
│  └──────────────┘ └──────────────┘ └──────────────────────┘    │
└──────────┬──────────────┬────────────────────┬──────────────────┘
           │              │                    │
           ▼              ▼                    ▼
┌──────────────┐ ┌──────────────┐    ┌──────────────────┐
│  PostgreSQL  │ │  Redis       │    │  BullMQ          │
│  (Neon.tech  │ │  (Upstash    │    │  Job Queue       │
│   or Supabase│ │   or local)  │    │  (account sync,  │
│   free tier) │ │              │    │   removal check)  │
└──────────────┘ └──────────────┘    └──────────────────┘
                                              │
                                              ▼
                                     ┌──────────────────┐
                                     │  Reddit API      │
                                     │  (Multiple OAuth  │
                                     │   apps rotating)  │
                                     └──────────────────┘
```

### Tech Stack Decision

| Layer | Technology | Why |
|-------|------------|-----|
| **Frontend** | Next.js 14 (App Router) | Already know it. SSR for SEO on free tools. React ecosystem. |
| **Backend** | Next.js API routes (MVP) → Fastify (scale) | Start simple, extract later. |
| **Database** | PostgreSQL (Neon.tech) | Free tier generous (0.5GB), scales well, time-series friendly with TimescaleDB extension |
| **Cache** | Redis (Upstash) | Free tier: 10K commands/day. Rate limiting, session cache, job dedup. |
| **Job Queue** | BullMQ (Redis-backed) | Background jobs for account syncing, removal checking. Battle-tested. |
| **Auth** | Clerk or NextAuth.js | Clerk = faster to implement, $0 for <10K MAU. NextAuth = free forever. |
| **Payments** | Stripe | Industry standard. |
| **Email** | Resend | Free tier: 3K emails/mo. Alerts, reports. |
| **Hosting** | Vercel (frontend) + Railway/Fly.io (workers) | OR self-host everything on Coolify on a €20/mo Hetzner VPS |
| **Monitoring** | Sentry (free tier) + Betterstack | Error tracking + uptime. |

### Self-Host vs Cloud

**Recommendation: Self-host on Hetzner for MVP.**

| Approach | Monthly Cost (MVP) | Monthly Cost (1K users) | Pros | Cons |
|----------|-------------------|------------------------|------|------|
| **Full cloud (Vercel + Neon + Upstash + Railway)** | $0-25 | $100-300 | Zero ops, fast deploys | Costs escalate, vendor lock-in |
| **Self-host (Hetzner VPS + Coolify)** | €20-40 | €40-80 | Cheap, full control, no limits | You manage it, more ops work |
| **Hybrid (Vercel frontend + Hetzner workers)** | $20-40 | $60-120 | Best of both | Two environments to manage |

For a tool doing hundreds of thousands of API calls/day, self-hosting the worker processes makes sense. The Reddit API calls are the bottleneck, not serving web pages.

**Recommended MVP setup:**
- 1× Hetzner CX31 (4 vCPU, 8GB RAM, €11/mo) — runs everything via Coolify
- PostgreSQL, Redis, Next.js app, BullMQ workers — all on one box
- Upgrade to CX41 or add worker nodes as needed

### Reddit API Proxy Layer

This is the core technical challenge. Reddit rate-limits at 100 requests/minute per OAuth app.

```
┌─────────────────────────────────────────┐
│           Reddit API Proxy              │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │    Token Pool Manager           │   │
│  │                                 │   │
│  │  App 1 (client_id_1) ─ 100/min │   │
│  │  App 2 (client_id_2) ─ 100/min │   │
│  │  App 3 (client_id_3) ─ 100/min │   │
│  │  ...                           │   │
│  │  App N (client_id_N) ─ 100/min │   │
│  │                                 │   │
│  │  Total: N × 100 req/min        │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │    Request Router               │   │
│  │                                 │   │
│  │  - Round-robin across apps      │   │
│  │  - Per-app rate tracking        │   │
│  │  - Automatic backoff on 429s    │   │
│  │  - Priority queue (paid > free) │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │    Response Cache (Redis)       │   │
│  │                                 │   │
│  │  - Subreddit data: 1h TTL      │   │
│  │  - User profiles: 15m TTL      │   │
│  │  - Post data: 5m TTL           │   │
│  └─────────────────────────────────┘   │
└─────────────────────────────────────────┘
```

**How to get multiple OAuth apps:**
1. Create Reddit accounts (buy aged accounts, ~$2-5 each)
2. Each account creates a "script" type OAuth app at reddit.com/prefs/apps
3. Use client_credentials grant for public data (no user login needed)
4. Each app gets its own rate limit bucket

**Cost of API accounts:** 30 accounts × $3 avg = $90 one-time cost → 3,000 req/min capacity

### Background Job Architecture

```
Job Types:
├── account_sync (every 15 min per account)
│   ├── Fetch /user/{username}/about.json → karma snapshot
│   ├── Fetch /user/{username}/submitted.json?limit=25 → recent posts
│   └── Compare with previous → detect changes
│
├── removal_check (every 5 min per recent post)
│   ├── Fetch post page as logged-out → if 404/removed, flag it
│   ├── Compare with API response → detect shadow removal
│   └── Classify removal type (mod/admin/automod/spam)
│
├── subreddit_sync (every 6 hours per tracked sub)
│   ├── Fetch /r/{sub}/about.json → stats
│   ├── Fetch /r/{sub}/hot.json?limit=100 → engagement data
│   ├── Parse sidebar/wiki for rules → extract requirements
│   └── Calculate mod strictness score
│
├── shadowban_check (every 30 min per monitored account)
│   ├── Fetch /user/{username}/about.json → if 404, shadowbanned
│   ├── Or check if posts appear in /new of subreddit
│   └── Alert user immediately if detected
│
└── alert_dispatch (event-driven)
    ├── Email via Resend
    ├── Telegram bot message
    └── In-app notification
```

---

## 7. Database Schema <a name="database-schema"></a>

### Core Tables

```sql
-- Users of our platform
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255),
    plan ENUM('free', 'creator', 'agency') DEFAULT 'free',
    stripe_customer_id VARCHAR(255),
    stripe_subscription_id VARCHAR(255),
    telegram_chat_id BIGINT,          -- for alerts
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reddit accounts being tracked
CREATE TABLE reddit_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    username VARCHAR(50) NOT NULL,
    reddit_user_id VARCHAR(20),       -- Reddit's internal ID (t2_xxxxx)
    is_oauth_connected BOOLEAN DEFAULT false,
    oauth_access_token TEXT,           -- encrypted
    oauth_refresh_token TEXT,          -- encrypted
    account_created_at TIMESTAMPTZ,
    is_shadowbanned BOOLEAN DEFAULT false,
    is_suspended BOOLEAN DEFAULT false,
    health_score INTEGER DEFAULT 100,  -- 0-100
    last_synced_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, username)
);

-- Karma snapshots (time-series)
CREATE TABLE karma_snapshots (
    id BIGSERIAL PRIMARY KEY,
    reddit_account_id UUID REFERENCES reddit_accounts(id) ON DELETE CASCADE,
    link_karma INTEGER NOT NULL,
    comment_karma INTEGER NOT NULL,
    total_karma INTEGER NOT NULL,
    snapshot_at TIMESTAMPTZ DEFAULT NOW()
);
-- Index for time-series queries
CREATE INDEX idx_karma_snapshots_account_time 
    ON karma_snapshots(reddit_account_id, snapshot_at DESC);

-- Posts tracked
CREATE TABLE posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reddit_account_id UUID REFERENCES reddit_accounts(id) ON DELETE CASCADE,
    reddit_post_id VARCHAR(20) UNIQUE NOT NULL,  -- t3_xxxxx
    subreddit VARCHAR(100) NOT NULL,
    title TEXT,
    url TEXT,
    is_nsfw BOOLEAN DEFAULT false,
    posted_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Post score snapshots (time-series)
CREATE TABLE post_scores (
    id BIGSERIAL PRIMARY KEY,
    post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
    score INTEGER NOT NULL,
    upvote_ratio FLOAT,
    num_comments INTEGER,
    snapshot_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_post_scores_post_time 
    ON post_scores(post_id, snapshot_at DESC);

-- Post removal events
CREATE TABLE post_removals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
    removal_type ENUM('mod', 'automod', 'admin', 'spam_filter', 'user_deleted', 'unknown') NOT NULL,
    detected_at TIMESTAMPTZ DEFAULT NOW(),
    details JSONB,                     -- any extra context
    notified BOOLEAN DEFAULT false
);

-- Subreddits (our research database)
CREATE TABLE subreddits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) UNIQUE NOT NULL,
    display_name VARCHAR(100),
    subscribers INTEGER,
    active_users INTEGER,
    is_nsfw BOOLEAN DEFAULT false,
    description TEXT,
    rules JSONB,                       -- parsed rules array
    posting_requirements JSONB,        -- {min_karma: 100, min_age_days: 30, ...}
    mod_strictness_score FLOAT,        -- 0.0-1.0 (calculated)
    avg_removal_rate FLOAT,            -- percentage of posts removed
    best_posting_hours JSONB,          -- {0: 0.5, 1: 0.3, ...} engagement by hour UTC
    avg_post_score FLOAT,
    posts_per_day FLOAT,
    last_synced_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Subreddit stats history (weekly snapshots for trends)
CREATE TABLE subreddit_stats (
    id BIGSERIAL PRIMARY KEY,
    subreddit_id UUID REFERENCES subreddits(id) ON DELETE CASCADE,
    subscribers INTEGER,
    active_users INTEGER,
    avg_post_score FLOAT,
    removal_rate FLOAT,
    posts_per_day FLOAT,
    snapshot_at TIMESTAMPTZ DEFAULT NOW()
);

-- User alerts/notifications
CREATE TABLE alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type ENUM('removal', 'shadowban', 'karma_drop', 'subreddit_change', 'account_suspended') NOT NULL,
    title VARCHAR(255) NOT NULL,
    body TEXT,
    metadata JSONB,
    is_read BOOLEAN DEFAULT false,
    sent_email BOOLEAN DEFAULT false,
    sent_telegram BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- API usage tracking (for rate limiting free tier)
CREATE TABLE api_usage (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    action VARCHAR(50) NOT NULL,       -- 'account_scan', 'removal_check', etc.
    count INTEGER DEFAULT 1,
    date DATE DEFAULT CURRENT_DATE
);
CREATE UNIQUE INDEX idx_api_usage_user_action_date 
    ON api_usage(user_id, action, date);
```

### Storage Estimates

| Table | Rows/month (100 users) | Rows/month (1K users) | Row size | Monthly storage |
|-------|----------------------|---------------------|----------|----------------|
| karma_snapshots | 100 users × 10 accs × 96/day × 30 = 2.88M | 28.8M | ~50 bytes | 144MB → 1.4GB |
| post_scores | 100 × 10 × 5 posts × 288/day × 30 = 43.2M | 432M | ~40 bytes | 1.7GB → 17GB |
| posts | 100 × 10 × 5/day × 30 = 150K | 1.5M | ~500 bytes | 75MB → 750MB |

**Key insight:** Post score snapshots grow fast. After MVP, move to TimescaleDB hypertables with automatic compression and retention policies. Keep detailed data for 90 days, roll up to daily aggregates after that.

**Data retention policy:**
- Free tier: 7 days of history
- Creator: 90 days of detailed, 1 year of daily aggregates
- Agency: 1 year of detailed, unlimited aggregates

---

## 8. Reddit API Strategy & Cost Calculations <a name="api-strategy"></a>

### API Requests Per User Per Day

| Operation | Frequency | Requests per account | Accounts (avg) | Requests/user/day |
|-----------|-----------|---------------------|-----------------|-------------------|
| Karma sync | Every 15 min | 96/day | 10 | 960 |
| Post fetch | Every 15 min | 96/day | 10 | 960 |
| Removal check | Every 5 min per post (last 24h posts) | ~288/day × 5 posts | 10 | 14,400 |
| Shadowban check | Every 30 min | 48/day | 10 | 480 |
| **Total per user/day** | | | | **~16,800** |

### Optimized with Caching

We can significantly reduce this:
- **Batch requests:** Reddit API supports multi-user fetches with some endpoints
- **Cache subreddit data:** 1-6 hour TTL, shared across all users
- **Reduce removal check frequency:** Every 15 min instead of 5 min (acceptable for MVP)
- **Skip inactive posts:** Don't check removal on posts older than 48h
- **Smart scheduling:** Only check during active posting hours

**Optimized estimates:**

| Operation | Requests/user/day |
|-----------|-------------------|
| Karma sync (every 30 min) | 480 |
| Post fetch (every 30 min) | 480 |
| Removal check (every 15 min, last 24h posts) | 2,400 |
| Shadowban check (every 1h) | 240 |
| **Total per user/day** | **~3,600** |

### Capacity Planning

| Users | Requests/day | Requests/min | OAuth apps needed (100 req/min each) | App cost (one-time) |
|-------|-------------|-------------|-------------------------------------|-------------------|
| 10 (beta) | 36,000 | 25 | 1 | $0 (use own account) |
| 100 | 360,000 | 250 | 3 | $9 |
| 500 | 1,800,000 | 1,250 | 13 | $39 |
| 1,000 | 3,600,000 | 2,500 | 25 | $75 |
| 5,000 | 18,000,000 | 12,500 | 125 | $375 |
| 10,000 | 36,000,000 | 25,000 | 250 | $750 |

**Reddit API is free.** The only cost is the Reddit accounts to create OAuth apps (~$3 each). Even at 10,000 users, the API account cost is $750 one-time.

### Risk: Reddit Rate Limit Changes

Reddit could:
1. **Reduce free tier limits** — Currently 100/min is generous. They could drop to 10/min.
2. **Require paid API access** — Like they did for third-party apps in 2023
3. **Block our apps** — If they detect we're running a commercial service

**Mitigations:**
- Diversify: Also support cookie-based scraping as fallback (like current internal tool)
- Use residential proxies for backup scraping ($50-100/mo at scale)
- Cache aggressively to minimize API calls
- Stay under radar: spread requests across many apps, use realistic user-agents
- Be ready to pivot to a proxy-based approach like Social Rise

### Subreddit Database: Building the Moat

Pre-scrape and maintain a database of all NSFW subreddits:

**One-time scrape:**
1. Start from known NSFW sub lists (multiple exist on Reddit)
2. For each sub, fetch `/r/{sub}/about.json` and `/r/{sub}/about/rules.json`
3. Parse sidebar and wiki for posting requirements
4. Cross-reference with posts to determine actual enforcement

**Ongoing maintenance:**
- Re-sync top 5,000 subs weekly (5,000 API calls = trivial)
- Track rule changes over time
- Calculate mod strictness from removal rate data

**Data to collect per subreddit:**
- Subscriber count + growth trend
- Active users (online now)
- NSFW classification
- Minimum karma requirement
- Minimum account age
- Verification requirements
- Posting frequency limits
- Allowed content types (images, videos, text, links)
- Flair requirements
- Mod response time (estimated from removal speed)
- Average post score
- Average time to removal (for removed posts)
- Best posting hours (by score)
- Posting frequency (posts/day)
- Mod strictness score (composite metric)

**This database IS the product for free tier.** Give it away free (top 500 subs). Charge for the full 5,000+ with deep analytics.

---

## 9. Pricing Strategy <a name="pricing-strategy"></a>

### Pricing Tiers

| Tier | Price | Target | Accounts | Features |
|------|-------|--------|----------|----------|
| **Free** | $0 | Lead gen, casual users | 1 scan (limited data) | Subreddit explorer, shadowban check, basic scan |
| **Creator** | $49/mo | Solo creators | Up to 5 | Full analytics, removal alerts, subreddit research |
| **Agency** | $99/mo | Multi-creator ops | Up to 30 | Team access, client reports, API, priority sync |
| **Enterprise** | Custom | Large agencies | Unlimited | White-label, dedicated support, custom integrations |

### Why $49/mo (Not $29 Like Competitors)

1. **Different value prop:** We're analytics, not scheduling. Analytics = higher willingness to pay (see: Sprout Social vs. Buffer).
2. **Social Rise charges $22-30 for scheduling.** Adding $49 for analytics is reasonable for serious operators — total tools cost $70-80/mo.
3. **Target user earns $3,000-50,000+/mo from OF.** $49 is noise.
4. **Anchoring against enterprise tools:** Brand24 charges $79-399. We're cheap by comparison.
5. **Room to add annual discount:** $49/mo → $39/mo billed annually ($468/yr) — good upsell.

### Discounting Strategy

- **Annual billing:** 20% off ($39/mo billed annually)
- **Launch pricing:** First 100 users get 50% off forever ($24.50/mo) — creates urgency and early adopters who evangelize
- **Referral program:** Give 1 month free for each referral who subscribes. In OF communities, word of mouth is POWERFUL.

---

## 10. MVP Scope & Timeline <a name="mvp-timeline"></a>

### MVP Definition (4-6 weeks)

The MVP must be deployable, useful, and capable of converting free users to paid.

**MVP Features (Must Have):**

1. ✅ Landing page with product description and pricing
2. ✅ User auth (email + Google OAuth via Clerk)
3. ✅ Free Subreddit Explorer — browse top 2,000 NSFW subs with stats
4. ✅ Free Shadowban Checker — enter username, get instant result
5. ✅ Free Account Scanner — enter username, see last 10 posts with scores (partial data)
6. ✅ Premium: Add up to 5 Reddit accounts to track
7. ✅ Premium: Multi-account dashboard with karma history charts
8. ✅ Premium: Post removal detection with email alerts
9. ✅ Premium: Per-subreddit performance breakdown
10. ✅ Stripe payment integration

**MVP Features (Nice to Have, Week 5-6):**

11. 🟡 Telegram bot for alerts
12. 🟡 Posting time heatmaps per subreddit
13. 🟡 Account health score
14. 🟡 Subreddit requirement checker ("can I post here?")

**NOT in MVP:**

- ❌ Team access / multi-user
- ❌ OAuth-connect for user's own Reddit accounts
- ❌ Automated PDF reports
- ❌ API access
- ❌ ML-based optimization recommendations

### MVP Timeline

| Week | Milestone | Details |
|------|-----------|---------|
| **Week 1** | Foundation | Next.js project setup, DB schema, auth (Clerk), Stripe integration, basic UI framework (Tailwind + shadcn/ui) |
| **Week 2** | Reddit API Layer | OAuth app pool, proxy layer, rate limiter, API client. Subreddit scraper — populate initial 2,000 sub database. |
| **Week 3** | Free Tools | Subreddit Explorer page (searchable, filterable table). Shadowban checker. Account scanner (public data). Landing page. |
| **Week 4** | Premium Core | Account tracking (add accounts, background sync). Dashboard with karma charts (Recharts/Chart.js). Post tracking + score history. |
| **Week 5** | Removal Detection | Removal detection logic. Classification engine (mod vs automod vs admin). Email alerts via Resend. Per-subreddit analytics. |
| **Week 6** | Polish + Launch | Bug fixes, performance optimization, mobile responsiveness. Analytics (Plausible/PostHog). Launch to beta users. |

### Tech Decisions for Speed

- **UI:** shadcn/ui components — beautiful, fast to build, accessible
- **Charts:** Recharts (simple, React-native) or Tremor (pre-built dashboard components)
- **Tables:** TanStack Table for the subreddit explorer (sorting, filtering, pagination)
- **State:** React Query (TanStack Query) for server state — handles caching, refetching
- **Forms:** React Hook Form + Zod for validation

---

## 11. Growth & Marketing Plan <a name="growth-plan"></a>

### Phase 1: Seed (Month 1-2) — Get First 50 Users

**Telegram Groups (Primary Channel):**
- OF creator Telegram groups are where the audience lives
- Join 10-20 active groups, participate genuinely for 1-2 weeks
- Then share the free tool: "I built a free NSFW subreddit database with posting requirements for 2,000+ subs"
- Free tool gets shares, builds trust → premium upsell follows

**Reddit (Meta):**
- Post in r/OnlyFansAdvice, r/CreatorsAdvice, r/onlyfansadvice
- Share the free subreddit explorer as a "resource I built"
- Don't be salesy — provide value first
- The shadowban checker alone is shareable content

**Direct Outreach:**
- Petar already knows operators in the space
- Offer free premium access to 10-20 trusted contacts for feedback
- Their testimonials become marketing material

### Phase 2: Growth (Month 3-6) — Get to 500 Users

**Content Marketing / SEO:**
- Blog posts targeting long-tail keywords:
  - "best NSFW subreddits for OnlyFans promotion" (high volume)
  - "how to check if reddit post was removed" (high intent)
  - "reddit shadowban checker" (tool query)
  - "subreddit karma requirements list" (data query)
- The free subreddit explorer IS the SEO play — it's a data resource that gets linked to

**Twitter/X:**
- Share insights from aggregated data: "We analyzed 50,000 Reddit posts across 2,000 NSFW subreddits. Here's what we found..."
- Build @RedditPulse account with regular data drops
- Engage with OF marketing Twitter

**YouTube:**
- "How to Promote OnlyFans on Reddit in 2026 (Data-Driven)" — tutorial using the tool
- Partner with OF marketing YouTubers for reviews

**Product Hunt:**
- Launch on Product Hunt for the SFW angle: "Reddit Analytics for Marketers"
- PH audience skews SaaS/marketing — good for expanding beyond NSFW

**Referral Program:**
- "Give 1 month, get 1 month" — simple, generous
- In-app sharing with tracking links
- Leaderboard for top referrers (extra months or merch)

### Phase 3: Scale (Month 6-12) — Get to 1,000+ Users

**Agency Partnerships:**
- Partner with OF management agencies — they bring 5-20 accounts each
- Offer agency pricing + onboarding support
- White-label option for agencies who want to rebrand

**Social Rise Integration:**
- Social Rise doesn't do analytics. We don't do scheduling.
- Propose integration or at least a partnership — "Use Social Rise to post, RedditPulse to analyze"
- Cross-promote to each other's user bases

**Paid Ads (If Unit Economics Work):**
- Reddit ads targeting NSFW subreddit mods/posters
- Google Ads for "reddit analytics tool", "track reddit posts"
- CPC for these keywords is likely $1-3 → if LTV is $500+ (10 months × $49), CAC of $50-100 works

### Growth Flywheel

```
Free subreddit data → SEO traffic → Free signups
       ↓
Free tool usage → See blurred premium features
       ↓
Convert to premium → Happy user → Tells friends in Telegram
       ↓
Friends sign up for free → Repeat
```

---

## 12. Legal Risk Assessment <a name="legal-risk"></a>

### Reddit Terms of Service

**Current status (Feb 2026):**
- Reddit API terms allow commercial use for free tier (100 req/min)
- "You may not use the Reddit API to... scrape Reddit" — but using the official API IS allowed
- Reddit killed third-party clients in 2023 but left the data API open
- Social Rise, GummySearch, TrackReddit all use the API commercially

**Our approach (low risk):**
- We ONLY use the official Reddit API (oauth.reddit.com)
- We access only public data (no private messages, no user credentials)
- We don't scrape HTML pages (except as a fallback for removal detection)
- We don't impersonate users or automate posting
- We don't store Reddit user passwords

**Risk level: LOW-MEDIUM**

Reddit could theoretically:
1. Revoke our app credentials → Mitigation: we have 20-30 apps, they'd have to find and revoke all of them
2. Change API terms to require paid access → Mitigation: budget for $500-2000/mo API costs if this happens (like Twitter/X did)
3. Block commercial analytics tools → Mitigation: very unlikely, would kill GummySearch, Brand24, etc. too

### NSFW Content Considerations

- We don't host NSFW content — we only track metadata (titles, scores, URLs)
- Subreddit thumbnails in our explorer could show NSFW images → ensure proper age gates and NSFW blur by default
- Terms of service should state 18+ only
- Payment processor (Stripe) has no issues with analytics tools, even NSFW-adjacent

### Data Privacy (GDPR/CCPA)

- We store Reddit usernames and public post data — this is all publicly available information
- For user's own accounts (OAuth-connected), we store their data with their consent
- Need privacy policy + terms of service (use a template, have lawyer review for $200-500)
- GDPR: Allow users to delete their data and export it
- We don't track personal information beyond what users provide (email, Reddit usernames)

### Intellectual Property

- "RedditPulse" as a name — check trademark availability before committing
- Don't use Reddit's logo or trademark prominently
- Avoid saying "official Reddit analytics" — say "for Reddit" or "Reddit-compatible"

### How Competitors Handle Legal

| Competitor | API Usage | Legal Risk | Notes |
|------------|-----------|------------|-------|
| Social Rise | OAuth API + 9M proxies | Medium-High | Proxies suggest they also scrape. Still operating 3+ years. |
| GummySearch | OAuth API | Low | Pure API usage, SFW focused |
| TrackReddit | Scraping | Medium | HTML scraping is explicitly against TOS |
| Brand24 | Multiple APIs | Low | Enterprise, likely has Reddit partnership |

**Bottom line:** The market exists, competitors operate openly, and Reddit hasn't shut any of them down. Using the official API puts us on solid ground.

---

## 13. Revenue Projections <a name="revenue-projections"></a>

### Conservative Scenario

| Month | Free Users | Paid Users | Avg Revenue/User | MRR | ARR |
|-------|-----------|-----------|-------------------|-----|-----|
| 1 | 200 | 10 | $45 | $450 | $5,400 |
| 3 | 800 | 50 | $48 | $2,400 | $28,800 |
| 6 | 2,000 | 150 | $52 | $7,800 | $93,600 |
| 12 | 5,000 | 400 | $55 | $22,000 | $264,000 |
| 24 | 12,000 | 1,000 | $60 | $60,000 | $720,000 |

**Assumptions:**
- Free-to-paid conversion: 5-8%
- Monthly churn: 5% (high for this market — creators come and go)
- Avg revenue starts at $45 (many on launch discount) → grows as Agency tier adoption increases
- Growth rate: 30-50% MoM in first 6 months, tapering to 10-20%

### Optimistic Scenario (Product-Market Fit + Viral)

| Month | Free Users | Paid Users | MRR | ARR |
|-------|-----------|-----------|-----|-----|
| 6 | 5,000 | 400 | $20,000 | $240,000 |
| 12 | 15,000 | 1,200 | $66,000 | $792,000 |
| 24 | 40,000 | 3,500 | $210,000 | $2,520,000 |

### Cost Structure at Scale

| Expense | 100 Users | 500 Users | 1,000 Users | 5,000 Users |
|---------|-----------|-----------|-------------|-------------|
| Hosting (Hetzner) | €20/mo | €60/mo | €120/mo | €400/mo |
| Reddit API accounts | $0 (one-time $90) | $0 | $0 | $0 (one-time $750) |
| Residential proxies (backup) | $0 | $0 | $50/mo | $200/mo |
| Email (Resend) | $0 (free) | $20/mo | $50/mo | $200/mo |
| Monitoring (Sentry) | $0 (free) | $0 (free) | $26/mo | $80/mo |
| Domain + SSL | $15/yr | $15/yr | $15/yr | $15/yr |
| Stripe fees (2.9% + $0.30) | ~$150/mo | ~$750/mo | ~$1,500/mo | ~$7,500/mo |
| **Total monthly cost** | **~$175** | **~$840** | **~$1,760** | **~$8,400** |
| **MRR at this scale** | **$4,500** | **$25,000** | **$55,000** | **$300,000** |
| **Gross margin** | **96%** | **97%** | **97%** | **97%** |

**The margins are insane.** Reddit API is free, hosting is cheap, and the product is pure software. The main cost is Petar's time (and eventually team salaries).

### Break-Even Analysis

| Scenario | Monthly costs (Petar's time valued at $0) | Break-even users | Timeline |
|----------|------------------------------------------|-----------------|----------|
| **Minimum viable** | ~$50/mo (hosting + domain) | 2 paid users | Week 1 |
| **With tools** | ~$200/mo (hosting + email + monitoring) | 5 paid users | Month 1 |
| **Full-time** | ~$5,000/mo (if Petar values his time) | 100 paid users | Month 4-6 |

---

## 14. Phase Roadmap <a name="phase-roadmap"></a>

### Phase 1: MVP Launch (Weeks 1-6)

**Goal:** Launch publicly, get first 50 paying users.

**Deliverables:**
- [ ] Landing page with pricing
- [ ] User auth + Stripe billing
- [ ] Free: Subreddit Explorer (2,000 NSFW subs)
- [ ] Free: Shadowban Checker
- [ ] Free: Single Account Scanner (limited)
- [ ] Premium: Multi-account dashboard (up to 5)
- [ ] Premium: Karma tracking with charts
- [ ] Premium: Post score tracking
- [ ] Premium: Removal detection + email alerts
- [ ] Premium: Per-subreddit performance view

**Key metric:** 50 paid users by end of Phase 1 (Week 8-10 including marketing ramp)

### Phase 2: Product-Market Fit (Months 2-4)

**Goal:** Validate PMF, reach 200 paid users, reduce churn below 8%/mo.

**Deliverables:**
- [ ] Telegram bot for alerts (big ask from target audience)
- [ ] Account health score algorithm
- [ ] Posting time heatmaps per subreddit
- [ ] Subreddit requirement checker ("can account X post in sub Y?")
- [ ] Agency tier: up to 30 accounts
- [ ] Client grouping (organize accounts by creator)
- [ ] Weekly email digest
- [ ] OAuth connect for user's own Reddit accounts (deeper data)
- [ ] Mobile-responsive improvements
- [ ] Onboarding flow optimization

**Key metric:** 200 paid users, <8% monthly churn, NPS >40

### Phase 3: Growth & Differentiation (Months 4-8)

**Goal:** Scale to 500+ paid users, build defensible moat.

**Deliverables:**
- [ ] Subreddit change monitoring (rule changes, requirement changes)
- [ ] Mod strictness scoring algorithm
- [ ] Posting pattern recommendations (AI-powered)
- [ ] Team access with role-based permissions
- [ ] Automated PDF/PNG reports (for agencies to send clients)
- [ ] API access for agency tier
- [ ] Chrome extension: see RedditPulse data overlaid on Reddit.com
- [ ] "Subreddit Discovery" — AI recommendations based on content niche
- [ ] Integrations: Google Sheets export, Notion, Zapier
- [ ] Annual billing option

**Key metric:** 500 paid users, $30K MRR

### Phase 4: Platform (Months 8-18)

**Goal:** Become the standard tool for Reddit marketing analytics.

**Deliverables:**
- [ ] Expand beyond NSFW — SFW Reddit marketing verticals
- [ ] Competitor analysis (track competitor Reddit accounts)
- [ ] Content performance prediction (ML model)
- [ ] A/B testing: suggest title variations
- [ ] Link-in-bio analytics integration (track Reddit → OF conversion)
- [ ] White-label version for agencies
- [ ] Enterprise tier with custom pricing
- [ ] Affiliate program
- [ ] Possible: light posting/scheduling (compete with Social Rise head-on)

**Key metric:** 1,500 paid users, $100K MRR, profitability

---

## 15. Hosting & Infrastructure Costs <a name="infrastructure-costs"></a>

### MVP Setup (Month 1)

| Service | Plan | Cost |
|---------|------|------|
| Hetzner CX31 VPS | 4 vCPU, 8GB RAM, 160GB SSD | €10.59/mo |
| Domain (redditpulse.com or similar) | Cloudflare Registrar | ~$10/yr |
| Cloudflare (DNS + CDN) | Free tier | $0 |
| Clerk (Auth) | Free tier (<10K MAU) | $0 |
| Resend (Email) | Free tier (3K/mo) | $0 |
| Sentry (Error tracking) | Free tier | $0 |
| PostHog (Product analytics) | Free tier (1M events) | $0 |
| Stripe (Payments) | 2.9% + $0.30/txn | ~$1.50/txn |
| **Total fixed costs** | | **~$12/mo + ~$1/yr domain** |

### Scale Setup (500+ Users)

| Service | Plan | Cost |
|---------|------|------|
| Hetzner CX41 VPS (app) | 8 vCPU, 16GB RAM | €18.59/mo |
| Hetzner CX31 VPS (workers) | 4 vCPU, 8GB RAM | €10.59/mo |
| Hetzner Volume (DB storage) | 100GB | €4.40/mo |
| Backups | Hetzner built-in | €3.72/mo |
| Clerk (Auth) | Pro ($25/mo >10K MAU) | $25/mo |
| Resend (Email) | Pro ($20/mo, 50K emails) | $20/mo |
| Upstash Redis | Pay-as-you-go | ~$10/mo |
| **Total** | | **~$95/mo** |

### Why Not Vercel/Planetscale/etc?

At our API call volume, serverless pricing would be insane. A single Hetzner VPS doing 3,000 req/min to Reddit's API costs €11/mo. Doing the same volume of background jobs on Vercel serverless functions or AWS Lambda would cost $200-500/mo easily.

**Rule of thumb for this product:** Self-host everything until you're making $50K+ MRR, then consider managed services only for things that justify the markup (like managed PostgreSQL for reliability).

---

## 16. Risk Register <a name="risk-register"></a>

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Reddit changes API pricing/limits | Medium (30%) | High | Build scraping fallback, cache aggressively, budget for paid API |
| Reddit blocks our apps | Low (10%) | High | Rotate apps, use residential proxies as backup, stay under 429 errors |
| Social Rise adds deep analytics | Medium (40%) | Medium | Move fast, build moat with data quality and features. Different core competency. |
| Low conversion free → paid | Medium (30%) | Medium | A/B test blur amounts, upsell triggers, pricing. The free tool must create obvious FOMO. |
| High churn (>10%/mo) | High (50%) | High | Focus on sticky features (alerts, ongoing monitoring). The dashboard data compounds over time. |
| Legal challenge from Reddit | Low (5%) | High | Use only official API. Have lawyer review terms. Pivot to user-authorized-only model if needed. |
| OF platform decline | Low (10%) | Medium | Expand to SFW Reddit marketing (Phase 4). Tool is valuable beyond OF. |
| Petar burns out (solo founder) | Medium (40%) | Critical | Automate everything. MVP in 6 weeks, not 6 months. Hire part-time dev when MRR > $5K. |

### Key Risks Deep Dive

**Risk #1: Reddit API changes**

This is the existential risk. If Reddit goes to paid API at $1 per 1,000 requests (like Twitter/X did):
- 100 users × 3,600 req/day = 360K/day = 10.8M/mo → $10,800/mo at $1/1K
- This would destroy margins at current pricing

**Mitigation plan:**
1. Cache aggressively from day 1 — reduce actual API calls by 50-70%
2. Build headless browser scraping as a backup (costs proxies but no API fees)
3. If API goes paid, pass costs to users (raise prices or add API credit system)
4. Social Rise would face the same problem — they'd raise prices too, so the market adjusts

**Risk #2: High churn**

OF creators are notoriously fickle — they try tools, forget to cancel, then churn when they notice the charge. Or they quit OF entirely.

**Mitigation plan:**
1. Make the tool part of their daily workflow — morning dashboard check, alerts they rely on
2. Gamification: streaks, health scores, progress tracking
3. Annual billing with discount — locks them in for 12 months
4. Agency tier is stickier — they manage multiple clients, harder to switch
5. Provide enough value in the free tier that they keep coming back even if they downgrade

---

## Appendix A: Name Ideas

| Name | Domain Available? | Notes |
|------|-------------------|-------|
| RedditPulse | Check .com | Clean, descriptive |
| SubTracker | Check .com | Subreddit + tracker |
| PostRadar | Check .com | Detection/monitoring vibe |
| RedScope | Check .com | Short, memorable |
| KarmaLens | Check .com | Karma-focused |
| SubSight | Check .com | Subreddit insight |

**Recommendation:** Check domain availability for all. Prefer .com. Backup: use .io or .app.

## Appendix B: Key Metrics to Track

**Product metrics:**
- DAU/MAU ratio (target: >30%)
- Free → paid conversion rate (target: >5%)
- Time to value (how fast does a new user see useful data? Target: <30 sec)
- Feature adoption rate per feature
- Alert open rate (email/Telegram)

**Business metrics:**
- MRR and MRR growth rate
- Churn rate (target: <8%/mo)
- LTV:CAC ratio (target: >3:1)
- Average revenue per user (ARPU)
- Net Revenue Retention (NRR) — target >100% (upsells > churn)

**Technical metrics:**
- API call success rate (target: >99.5%)
- Average sync latency (time between Reddit event and our detection)
- Removal detection accuracy (target: >95%)
- Uptime (target: 99.9%)

## Appendix C: First Week Development Checklist

```
Day 1:
  [ ] Create Next.js 14 project with App Router
  [ ] Set up Tailwind CSS + shadcn/ui
  [ ] Set up PostgreSQL (local for dev, Hetzner for prod)
  [ ] Initialize Prisma ORM with core schema
  [ ] Set up Clerk auth (email + Google)
  [ ] Create basic layout (sidebar nav, header, main content)

Day 2:
  [ ] Reddit API client library
  [ ] Create first OAuth app, test endpoints
  [ ] Token pool manager (start with 1, add more later)
  [ ] Rate limiter with Redis (Upstash for dev)
  [ ] Test all needed endpoints: user about, user submitted, subreddit about

Day 3:
  [ ] Stripe integration (products, prices, checkout, webhook)
  [ ] Pricing page
  [ ] Subscription management (upgrade, downgrade, cancel)
  [ ] Protect premium routes with middleware

Day 4:
  [ ] Subreddit database seeder script
  [ ] Scrape top 500 NSFW subreddits (about + rules)
  [ ] Parse posting requirements from rules/sidebar
  [ ] Store in subreddits table

Day 5:
  [ ] Subreddit Explorer page
  [ ] Searchable, sorterable table (TanStack Table)
  [ ] Filters: NSFW, subscribers, requirements
  [ ] Individual subreddit detail page
  [ ] Shadowban checker (simple page, instant API call)

Days 6-7:
  [ ] Account Scanner page (free tier)
  [ ] Enter username → fetch public data
  [ ] Show last 10 posts with scores
  [ ] Blur/lock detailed analytics
  [ ] Landing page with hero, features, pricing, CTA
```

---

## Appendix D: Removal Detection Algorithm

Detecting post removals is the core differentiator. Here's the logic:

```
Method 1: Compare API vs. Public View
--------------------------------------
1. Fetch post via API: GET /api/info?id=t3_{id}
   → If exists and has data: post is live (from API perspective)

2. Fetch subreddit's /new or /hot listing
   → If post NOT in listing but API says it exists: shadow-removed

3. Fetch post URL as logged-out user (or different account)
   → If page shows [removed]: mod removal
   → If page shows [deleted]: user deletion
   → If page loads but post not in sub listing: shadow/spam filter removal

Method 2: Content Field Check
-----------------------------
1. Fetch post data via API
2. Check 'selftext' field:
   → If '[removed]': mod/admin removal
   → If '[deleted]': user deletion
3. Check 'removed_by_category' field (if available):
   → 'moderator': mod removal
   → 'admin': admin removal  
   → 'automod_filtered': AutoMod
   → 'deleted': user deleted

Method 3: Author Check
-----------------------
1. Fetch post data
2. Check 'author' field:
   → If '[deleted]': account deleted or user deleted post
3. Check if post appears in author's profile:
   → If not in profile but post exists: shadow removal

Classification Priority:
1. removed_by_category field (most reliable when available)
2. selftext content ('[removed]' vs '[deleted]')  
3. Author field check
4. Listing comparison (shadow removal detection)
5. If none match: 'unknown' — flag for manual review
```

### Removal Detection Accuracy Targets

| Type | Detection Rate Target | Method |
|------|----------------------|--------|
| Mod removal | >99% | removed_by_category + selftext check |
| User deletion | >99% | author = [deleted] + selftext = [deleted] |
| AutoMod filter | >90% | removed_by_category (when available) |
| Spam filter | >80% | Listing comparison (post exists in API but not in sub) |
| Admin action | >95% | removed_by_category |
| Shadowban | >99% | User about.json returns 404 |

---

## Appendix E: Competitor Feature Gap Matrix

| Feature | Social Rise | GummySearch | TrackReddit | Brand24 | **RedditPulse** |
|---------|-------------|-------------|-------------|---------|-----------------|
| Multi-account tracking | ✅ | ❌ | ❌ | ❌ | ✅ |
| Post scheduling | ✅ | ❌ | ❌ | ❌ | ❌ (future?) |
| NSFW subreddit database | ✅ (15K) | ❌ | ❌ | ❌ | ✅ (5K+) |
| Post removal detection | ❌ | ❌ | ❌ | ❌ | ✅ |
| Removal classification | ❌ | ❌ | ❌ | ❌ | ✅ |
| Shadowban detection | ❌ | ❌ | ❌ | ❌ | ✅ |
| Karma velocity tracking | ❌ | ❌ | ❌ | ❌ | ✅ |
| Account health scores | ❌ | ❌ | ❌ | ❌ | ✅ |
| Subreddit ROI analysis | ❌ | ❌ | ❌ | ❌ | ✅ |
| Mod strictness scoring | ❌ | ❌ | ❌ | ❌ | ✅ |
| Posting time optimization | ✅ (basic) | ❌ | ❌ | ❌ | ✅ (data-driven) |
| Subreddit requirement checker | ❌ | ❌ | ❌ | ❌ | ✅ |
| Real-time alerts | ❌ | ❌ | ✅ | ✅ | ✅ |
| Market research | ❌ | ✅ | ❌ | ✅ | 🟡 (partial) |
| Auto-responder | ✅ | ❌ | ❌ | ❌ | ❌ |
| Content manager | ✅ | ❌ | ❌ | ❌ | ❌ |

**Our unique features (green ocean):** Removal detection + classification, shadowban monitoring, karma velocity, account health scores, mod strictness scoring, subreddit ROI analysis. Nobody does ANY of these.

---

*Document version: 1.0*
*Created: February 6, 2026*
*Author: Petar (with Claude)*
*Last updated: February 6, 2026*
*Word count: ~5,500*
