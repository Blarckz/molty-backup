# RedditPulse — Master Project Doc

**Created:** 2026-02-06
**Status:** 🟢 ACTIVE — GO GO GO
**Decision:** Petar says build it. All-in.

---

## Complete Feature List (Prioritized)

### 🟢 MVP (Weeks 1-6) — Must ship

| # | Feature | Data Source | Feasibility | Dev Time |
|---|---------|-------------|-------------|----------|
| 1 | **Free Subreddit Explorer** — Browse 5K+ NSFW subs with stats, rules, requirements | Reddit API `/r/{sub}/about` | Easy | 3 days |
| 2 | **Free Shadowban Checker** — Instant check for any username | Reddit API `/user/{name}/about` → 404 = banned | Easy | 1 day |
| 3 | **Free Account Scanner** — Partial data, blurred premium fields | Reddit API `/user/{name}` endpoints | Easy | 3 days |
| 4 | **User Auth** — Email + Google OAuth | Clerk or NextAuth | Easy | 1 day |
| 5 | **Crypto Payments** — NOWPayments.io or BTCPay Server | NOWPayments API | Medium | 2 days |
| 6 | **Multi-Account Dashboard** — Track up to 5/30 Reddit accounts | Reddit API + background jobs | Medium | 5 days |
| 7 | **Karma History Charts** — Track link/comment/total karma over time | Reddit API + time-series DB | Easy | 2 days |
| 8 | **Post Score Tracking** — Score + upvote ratio over time | Reddit API `/api/info` | Easy | 2 days |
| 9 | **Removal Detection + Classification** — mod/automod/admin/spam/deleted | Reddit API + public page check | Medium | 4 days |
| 10 | **Per-Subreddit Performance** — Which subs give best engagement | Aggregation from tracked data | Easy | 2 days |
| 11 | **Email/Telegram Alerts** — Removal, shadowban, karma drop | Resend + Telegram Bot API | Easy | 2 days |
| 12 | **Landing Page** — Hero, features, pricing, CTAs | Static page | Easy | 2 days |

### 🟡 Phase 2 (Months 2-4) — Product-Market Fit

| # | Feature | Data Source | Feasibility |
|---|---------|-------------|-------------|
| 13 | **RedGIFs View Tracking** — Views, likes, tags per video | RedGIFs API `api.redgifs.com/v2/gifs/{id}` | Easy |
| 14 | **RedGIFs View Velocity** — Track views over time | Poll RedGIFs API periodically | Easy |
| 15 | **Reddit Traction Score (RTS)** — Proprietary composite score | Our algorithm (karma velocity + engagement + health) | Medium |
| 16 | **Account Health Score** — 0-100 based on multiple signals | Our algorithm | Medium |
| 17 | **Best Posting Times** — Per subreddit, per day of week | Aggregated post performance data | Medium |
| 18 | **Percentile Ranking** — "You're top 3% in r/gonewild" | Compare against all tracked users in that sub | Medium |
| 19 | **Posting Time Heatmap** — Visual heatmap of activity | Reddit API user post timestamps | Easy |
| 20 | **Subreddit Requirement Checker** — "Can account X post in sub Y?" | Subreddit rules DB + account stats | Medium |
| 21 | **Content Type Analysis** — GIF vs image vs video performance per sub | Reddit post metadata + RedGIFs | Easy |
| 22 | **Expected Revenue Estimate** — Rough $/month based on engagement | Our model (views × conversion rates × avg sub price) | Medium |
| 23 | **Upvote Velocity Curves** — How fast upvotes come in first 30m/1h/4h | Time-series post score tracking | Medium |

### 🔵 Phase 3 (Months 4-8) — Differentiation & Moat

| # | Feature | Data Source | Feasibility |
|---|---------|-------------|-------------|
| 24 | **Content Theft Detection** — Detect reposts of your content | Perceptual hashing (pHash/dHash) | Hard |
| 25 | **Mod Sleep Schedule** — When are mods active/offline | Removal timestamp analysis | Medium |
| 26 | **Ban Wave Detector** — Mass removal alerts | Cross-account removal correlation | Medium |
| 27 | **Subreddit Saturation Index** — Posts/day vs engagement distribution | Aggregated sub data | Easy |
| 28 | **Title Keyword Analysis** — Which words → more upvotes | NLP on post titles + scores | Medium |
| 29 | **Competitor Tracking** — Track any public account's strategy | Reddit API (same as own account tracking) | Easy |
| 30 | **Content Recycling Optimizer** — When/where to repost old content | Post performance history + sub analysis | Medium |
| 31 | **Engagement Quality Score** — Comments/upvotes ratio | Reddit post data | Easy |
| 32 | **Shadowban Early Warning** — Detect signals before full ban | Karma velocity + visibility analysis | Hard |
| 33 | **Account Risk Heatmap** — Visual green/yellow/red for all accounts | Composite health metrics | Medium |
| 34 | **Subreddit Rule Change Alerts** — Detect sidebar/wiki changes | Periodic sidebar text diffing | Medium |
| 35 | **Verification Status Tracker** — Which subs need verification | Subreddit rules + account verification status | Medium |
| 36 | **Account Network Detection** — Detect linked accounts (same patterns) | Pattern analysis (timing, subs, links) | Hard |
| 37 | **Link Tracking / Custom Redirects** — `redditpulse.io/u/name` click tracking | Custom redirect service | Medium |
| 38 | **Linktree/AllMyLinks Integration** — Pull click data if APIs exist | Third-party APIs | Hard (API dependent) |
| 39 | **Conversion Funnel** — Reddit → RedGIFs → Link → OF subs | Combined data from multiple sources | Hard |

### 🟣 Phase 4 (Months 8-18) — Platform

| # | Feature | Data Source | Feasibility |
|---|---------|-------------|-------------|
| 40 | **Chrome Extension** — RedditPulse overlay on Reddit.com | Browser extension + our API | Medium |
| 41 | **White-Label Reports** — Branded PDF reports for agencies | Report generation engine | Medium |
| 42 | **API Access** — REST API for custom integrations | Our backend | Easy |
| 43 | **Team Access** — Multi-user with roles | Auth system extension | Medium |
| 44 | **Content Performance Prediction** — ML model for score prediction | Historical post data | Hard |
| 45 | **A/B Title Testing** — Suggest title variations | NLP + historical performance data | Hard |
| 46 | **Subreddit Discovery AI** — "Based on your content, try these subs" | Content analysis + sub matching | Medium |
| 47 | **Posting Cadence Optimizer** — Optimal frequency per sub before diminishing returns | Historical posting data analysis | Medium |
| 48 | **Cross-Posting Network Map** — Visualize which subs share audiences | User overlap analysis | Medium |
| 49 | **Daily/Weekly Digest Emails** — Automated performance summaries | Aggregated data | Easy |
| 50 | **SFW Expansion** — Reddit analytics for SaaS/crypto/marketing | Same features, different audience | Easy |

---

## Tech Stack (Confirmed)

| Layer | Technology | Why |
|-------|------------|-----|
| Frontend | Next.js 14 (App Router) | Know it, SSR for SEO |
| UI | shadcn/ui + Tailwind | Beautiful, fast |
| Charts | Recharts or Tremor | React-native charting |
| Tables | TanStack Table | Subreddit explorer needs sorting/filtering |
| Database | PostgreSQL (Neon.tech free → Hetzner) | Time-series friendly |
| Cache | Redis (Upstash → self-hosted) | Rate limiting, job dedup |
| Job Queue | BullMQ | Background sync, removal checks |
| Auth | Clerk (free <10K MAU) | Fast to implement |
| Payments | **Crypto only** — NOWPayments.io | NSFW-friendly, no Stripe headaches |
| Email | Resend (free 3K/mo) | Alerts, reports |
| Hosting | Hetzner CX31 (€11/mo) via Coolify | Cheap, full control |
| Monitoring | Sentry + PostHog | Error tracking + product analytics |

## Payments: Crypto Only
- **NOWPayments.io** — 0.5% fee, 100+ coins, subscription API
- **Alternative: BTCPay Server** — self-hosted, 0% fee, but more setup
- Accept: BTC, ETH, USDT, USDC, SOL at minimum
- Recurring subscriptions via NOWPayments subscription API

---

## Project Structure

```
redditpulse/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Auth pages (login, register)
│   ├── (marketing)/       # Landing page, pricing
│   ├── dashboard/         # Premium dashboard
│   ├── explorer/          # Free subreddit explorer
│   ├── scanner/           # Free account scanner
│   ├── tools/             # Free tools (shadowban check, etc.)
│   ├── api/               # API routes
│   │   ├── reddit/        # Reddit API proxy
│   │   ├── redgifs/       # RedGIFs API proxy
│   │   ├── payments/      # NOWPayments webhooks
│   │   ├── alerts/        # Alert dispatch
│   │   └── cron/          # Scheduled job triggers
│   └── components/        # UI components
├── lib/
│   ├── reddit/            # Reddit API client + token pool
│   ├── redgifs/           # RedGIFs API client
│   ├── db/                # Prisma schema + queries
│   ├── queue/             # BullMQ job definitions
│   ├── analytics/         # Score calculations, algorithms
│   └── payments/          # NOWPayments integration
├── workers/               # Background job processors
│   ├── karma-sync.ts
│   ├── post-sync.ts
│   ├── removal-check.ts
│   ├── shadowban-check.ts
│   ├── subreddit-sync.ts
│   └── redgifs-sync.ts
├── prisma/
│   └── schema.prisma      # Database schema
├── scripts/
│   ├── seed-subreddits.ts # Initial subreddit database seeder
│   └── seed-test-data.ts  # Dev test data
└── public/                # Static assets
```

---

## Sub-Agent Task Breakdown

### Wave 1: Foundation (Tonight)
- [ ] **Agent 1: Project Setup** — Next.js 14, Tailwind, shadcn/ui, Prisma, project structure
- [ ] **Agent 2: Database Schema** — Full Prisma schema from the SQL in MVP doc
- [ ] **Agent 3: Reddit API Client** — Token pool manager, rate limiter, all endpoints
- [ ] **Agent 4: Landing Page** — Hero, features, pricing, dark theme

### Wave 2: Free Tools (Tomorrow)
- [ ] **Agent 5: Subreddit Explorer** — Searchable table, filters, sub detail page
- [ ] **Agent 6: Account Scanner** — Enter username, get analysis, blur premium data
- [ ] **Agent 7: Shadowban Checker** — Simple instant check tool
- [ ] **Agent 8: Subreddit Seeder** — Scrape top 5K NSFW subs

### Wave 3: Premium Core (Days 3-4)
- [ ] **Agent 9: Dashboard** — Multi-account view, karma charts, post tracking
- [ ] **Agent 10: Background Workers** — BullMQ jobs for all sync operations
- [ ] **Agent 11: Removal Detection** — Classification engine + alerting
- [ ] **Agent 12: Payments** — NOWPayments integration, subscription management

### Wave 4: RedGIFs + Intelligence (Days 5-6)
- [ ] **Agent 13: RedGIFs Integration** — API client, view tracking, velocity
- [ ] **Agent 14: Analytics Engine** — RTS score, health score, percentile ranking
- [ ] **Agent 15: Alert System** — Email + Telegram notifications

---

## Documentation Rules
1. Every sub-agent updates this master doc when done
2. Every feature gets tested and verified
3. If a sub-agent hits a wall, document what failed and why
4. Summarize progress every 5 hours
5. Keep `/home/petar/clawd/memory/current-task.json` updated

---

## Links
- MVP Plan: `2026-02-06-reddit-tracker-mvp.md`
- Feature Ideas: `2026-02-06-reddit-tracker-product.md`
- Research: `2026-02-06-reddit-tracker-research.md` (being written by research agent)
