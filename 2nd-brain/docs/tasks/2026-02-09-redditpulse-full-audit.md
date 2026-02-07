# RedditPulse Full Audit — Comprehensive Review

**Created:** 2026-02-09 12:39 CET
**Status:** EXECUTING — All 4 phases in parallel

## EXECUTION LOG

### Phase 1: Clean & Consolidate ✅ DONE (direct)
- [x] Deleted `/picker` page (1,068 lines of mock data)
- [x] Deleted `/explorer` page + `/explorer/[name]` (332+ lines of mock data)
- [x] Deleted `lib/subreddit-data.ts` (5KB mock subs)
- [x] Deleted `lib/mock-data.ts` (24KB dead code)
- [x] Updated Navbar: removed Explorer/Picker, added Dashboard link (7→6 nav items)
- [x] Updated Footer: removed dead links, added real feature links, pointed legal to /privacy and /terms
- [x] Removed "Hook #X" dev labels from landing page → "Exclusive Feature"
- [x] Fixed subreddit count: 25K → 64K (matches real data)
- [x] Fixed RedGIFs count: 273 → 274 (matches real data)
- [x] Fixed metadata description: 5K → 25K communities

### Phase 2-4: Sub-agents (parallel)
- 🔄 **rts-scale-fix** — Converting scanner RTS from 0-100 to 0-1000
- 🔄 **competitors-real-data** — Wiring competitors page to real scan API
- 🔄 **legal-pages** — Creating /privacy and /terms pages
- 🔄 **feature-gating** — Adding middleware, UpgradeGate component, rate limiting

---

## EXECUTIVE SUMMARY

RedditPulse is a **visually impressive** app with strong landing page copy. But it has a split personality: **half the pages serve real data, half serve mock/hardcoded data.** The navigation is cluttered with 3 overlapping "subreddit" pages. The SaaS user flow is broken (no real user-facing features work after login). The internal tools (for Petar's own accounts) are solid.

**Bottom line:** Looks great at first glance. Falls apart when you click around. Needs a clear decision: **SaaS product** or **personal ops tool**, then strip out everything that doesn't serve that goal.

---

## 📊 PAGE-BY-PAGE AUDIT

### 1. Landing Page (`/`) — ⭐ 8/10
**Lines:** 1,495 | **Data:** Hardcoded (intentionally)

**Good:**
- 8 "hooks" each with a mini-visualization — strong sales technique
- Real stats woven in ("334 posts tracked across 7 accounts")
- Competitive comparison table is excellent differentiator
- Live removal feed animation is compelling
- Revenue funnel, ban wave timeline — all well-designed mockups
- FAQ is thorough

**Issues:**
- "Hook #1 — No competitor has this" badges are **developer labels**, not marketing copy. A user doesn't care about hook numbers. Remove the "Hook #X" prefix
- RTS Score on landing is 0-1000, but on Scanner it's 0-100 — **inconsistent scales**
- Pricing shows $0/$49/$99 but all CTA buttons go to `/pricing` page (redundant)
- "273 links tracked" in RedGIFs section but actual data shows 274 — minor inconsistency
- Footer "Resources" links (Documentation, API Reference, Blog, Status Page) all go to `#` — dead links
- Footer "Legal" links also dead — **critical for a SaaS**

### 2. Dashboard (`/dashboard`) — ⭐ 7/10
**Lines:** 1,893 | **Data:** ✅ REAL (from real-data.json)

**Good:**
- 7 tabs (Overview, Posts, Alerts, Subs, RedGIFs, Insights, Strategy) — comprehensive
- All data computed from real `real-data.json` (7 accounts, 334 posts)
- Sub-components: content type analysis, posting heatmap, title analysis, recycling, trending, verification
- Account selector with color-coded chips
- RTS gauge properly implemented
- Alert generation from real removal data

**Issues:**
- Accessible without login — should require auth (or show limited free version)
- No back navigation, no breadcrumbs
- Tab labels "Insights" and "Strategy" overlap conceptually — user can't guess which has what
- Click tracking section references SharingSocials API but the section is behind a paywall overlay — good
- "Strategy" tab likely has content planner — unclear boundary between internal tool and SaaS feature

### 3. Scanner (`/scanner`) — ⭐ 7/10
**Lines:** 1,203 | **Data:** ✅ REAL (via /api/reddit/scan)

**Good:**
- Actually calls Reddit API to scan any username
- RTS gauge with animated score
- RedGIFs integration — fetches real view data
- Subreddit breakdown with charts
- Activity heatmap
- Blurred "Pro" sections (Removal History, Revenue Attribution, Ban Wave Risk) — good paywall tease

**Issues:**
- RTS is 0-100 here but 0-1000 on landing page — **confusing**
- "Mock" fallback: if API fails, returns mock data with `mock: true` flag — fine for dev, problematic in production
- No rate limiting on free scans — any user could hammer the API
- Progress messages ("Fetching account profile...", "Computing RTS Score...") are cosmetic delay — that's fine for UX

### 4. Subreddits (`/subreddits`) — ⭐ 9/10
**Lines:** 1,074 | **Data:** ✅ REAL (API: 64K+ tagged subs, rules, mod network)

**Good:**
- Paginated table with real data from 64K+ subreddits
- Tag filter bar (51 tags as clickable pills)
- Account selector (color-coded, linked to real account-sub mappings)
- Expandable row details: lazy-loads rules + mod network data
- Rules icons (verification, selling, watermark indicators)
- Mod risk indicators with connected sub counts

**Issues:**
- This is **the internal power tool** — should it be exposed to SaaS users? If yes, it's the paid premium feature. If no, it shouldn't be in the nav.

### 5. Picker (`/picker`) — ⭐ 4/10
**Lines:** 1,068 | **Data:** ❌ MOCK (from lib/subreddit-data.ts)

**Issues:**
- Uses `SUBREDDIT_DATABASE` from `lib/subreddit-data.ts` — **200 hardcoded mock subreddits**
- Real data exists in `/subreddits` page (64K subs, tagged, with rules). This page ignores it
- Essentially a **duplicate of `/subreddits`** but with fake data
- Tag filters here are generic ("petite", "curvy") vs the 51 real tags in `/subreddits`
- **Recommendation: DELETE this page.** `/subreddits` does everything better with real data

### 6. Explorer (`/explorer`) — ⭐ 3/10
**Lines:** 332 | **Data:** ❌ MOCK (22 hardcoded subreddits)

**Issues:**
- Contains `MOCK_SUBREDDITS` array — 22 entries, mostly guessed subscriber counts
- No API integration — just a static table
- **Another duplicate** of subreddit browsing functionality
- Detail page `/explorer/[name]` probably exists but also uses mock data
- **Recommendation: DELETE or merge into `/subreddits`**

### 7. Competitors (`/competitors`) — ⭐ 5/10
**Lines:** 485 | **Data:** ❌ MOCK (3 hardcoded profiles)

**Good:**
- Radar chart comparing you vs competitors
- Actionable insights ("Posts 83% more frequently than you")
- Content type distribution comparison

**Issues:**
- Only 3 mock competitors — no real data
- No API to scan competitor accounts (the scan API exists, could be wired)
- This is a **great feature idea** that's not connected to anything real
- **Recommendation: Wire to `/api/reddit/scan` — let users input any username to compare**

### 8. Inventory (`/inventory`) — ⭐ 6/10
**Lines:** 739 | **Data:** ✅ REAL (from /api/redgifs + content-inventory.json)

**Good:**
- Shows real RedGIFs inventory (274 gifs, 70K views)
- Content tag assignment UI
- Grid/list view toggle
- Account filtering

**Issues:**
- This is purely an **internal operations tool** — not a SaaS feature
- Not linked from main nav (good, but then why is it built as a page?)
- Content tag assignment saves to... nowhere? No persistence visible

### 9. Tools (`/tools`) — ⭐ 6/10
**Lines:** 289 | **Data:** ✅ REAL (shadowban checker)

- Just the shadowban checker wrapped in a page
- Works: calls `/api/reddit/shadowban` which hits Reddit's API
- Clean, simple, functional
- **Good free tool** to drive traffic

### 10. Pricing (`/pricing`) — ⭐ 5/10
**Lines:** 504 | **Data:** Static

**Good:**
- Clean pricing cards
- Crypto payment integration (NOWPayments)
- Shows BTC/ETH/USDT options

**Issues:**
- NOWPayments API key not configured — payments won't actually work
- No way to verify payment status after paying
- Free/Creator/Agency tiers exist but **no feature gating is actually enforced** — anyone can access everything

### 11. Settings (`/settings`) — ⭐ 4/10
**Lines:** 587 | **Data:** ❌ MOCK

- All settings are local state — nothing persists
- Tracked accounts section just stores in React state
- API key generation is cosmetic
- Notification settings aren't wired to anything
- **Recommendation: Don't invest here until auth+payments work**

### 12. Auth Pages (`/login`, `/register`) — ⭐ 5/10
- NextAuth v4 configured
- Registration works (saves to DB via Prisma)
- Login works
- But: **no feature gating after login** — free and paid users see the same thing

---

## 🏗️ BACKEND AUDIT (20 API Routes)

| Route | Status | Notes |
|-------|--------|-------|
| `/api/reddit/scan` | ✅ Working | 758 lines, fetches real Reddit + RedGIFs data |
| `/api/reddit/shadowban` | ✅ Working | Checks Reddit user API |
| `/api/subreddits` | ✅ Working | Returns from 64K tagged subs DB |
| `/api/subreddits/enriched` | ✅ Working | Batch rules + mod data |
| `/api/sub-rules` | ✅ Working | 101 parsed sub rules |
| `/api/mod-network` | ✅ Working | 346 mods, bot classification |
| `/api/accounts` | ✅ Working | 7 accounts with sub mappings |
| `/api/redgifs` | ✅ Working | 274 gifs inventory |
| `/api/click-tracking` | ✅ Working | SharingSocials integration |
| `/api/sharingsocials` | ✅ Working | Proxies SharingSocials API |
| `/api/metadata-clean` | ✅ Working | EXIF strip + randomize |
| `/api/titles` | ✅ Working | Title templates from 2,475 scraped posts |
| `/api/planner` | ⚠️ Partial | Content planner, depends on 26KB lib |
| `/api/planner/generate` | ⚠️ Partial | Generates weekly plan |
| `/api/payments/create` | ❌ Unconfigured | NOWPayments API key missing |
| `/api/payments/status` | ❌ Unconfigured | Same |
| `/api/payments/webhook` | ❌ Unconfigured | Same |
| `/api/auth/[...nextauth]` | ✅ Working | NextAuth v4 |
| `/api/auth/register` | ✅ Working | Creates user in DB |
| `/api/workers/status` | ⚠️ Mock | Returns hardcoded worker statuses |

---

## 🚨 TOP ISSUES (Ranked by Severity)

### CRITICAL
1. **Three overlapping subreddit pages** (`/subreddits`, `/picker`, `/explorer`) — confuses users, wastes dev time
2. **RTS Score inconsistency** — 0-1000 on landing, 0-100 on scanner. Pick one.
3. **No feature gating** — everything accessible without login. Paywall is visual-only (CSS blur)
4. **Dead footer links** — Documentation, API, Blog, Legal all go to `#`

### HIGH
5. **Mock vs real data split** — `/picker` and `/explorer` serve fake data while `/subreddits` has 64K real subs
6. **No payment processing** — NOWPayments not configured
7. **Reddit cookies expiring** — karma sync shows all 7 accounts blocked as of today
8. **Settings page saves nothing** — misleading to users

### MEDIUM
9. **"Hook #X" labels** on landing page are dev artifacts
10. **Competitors page uses only mock data** — should wire to real scan API
11. **Content inventory has no persistence** — tag assignments lost on refresh
12. **Dashboard accessible without auth** — gives away the premium view for free

### LOW
13. **`lib/mock-data.ts`** is 24KB of dead code (real data replaced it)
14. **`lib/subreddit-data.ts`** is 5KB of mock subreddits (only used by `/picker`)
15. **Content planner lib** is 26KB — might be overengineered for current needs
16. **No favicon** (or generic Next.js one)

---

## 🎯 PROPOSED ACTION PLAN

### Phase 1: Clean & Consolidate (1-2 days)
1. **Delete `/picker` page** — `/subreddits` does everything it does, with real data
2. **Delete `/explorer` page** — same reason
3. **Delete `lib/subreddit-data.ts`** and `lib/mock-data.ts` — dead code
4. **Fix RTS Scale** — decide: 0-100 or 0-1000 everywhere
5. **Remove "Hook #X" badges** from landing page
6. **Update nav:** Landing, Dashboard, Subreddits, Scanner, Competitors, Tools, Pricing (7 items, down from 9)
7. **Add proper 404 page**

### Phase 2: Wire Real Data (2-3 days)
1. **Competitors page** → wire to `/api/reddit/scan` (input any username, compare)
2. **Content inventory** → persist tag assignments to DB
3. **Settings** → actually save to DB or disable the page
4. **Dashboard** → require login, show limited version for free tier

### Phase 3: SaaS Foundation (3-5 days)
1. **Feature gating** — actual middleware check, not CSS blur
2. **Payment flow** — configure NOWPayments or switch to Stripe crypto
3. **Legal pages** — Privacy Policy, Terms of Service (even basic ones)
4. **Rate limiting** — on scan API and auth endpoints
5. **Footer links** — point to real docs or remove them

### Phase 4: Polish (2-3 days)
1. **Landing page copy** — remove dev artifacts, tighten messaging
2. **Mobile responsiveness pass** — some tables break on mobile
3. **Loading states** — several pages show empty state before data loads
4. **Error handling** — most API errors silently fail
5. **Refresh Reddit cookies** — karma sync is broken

---

## DECISION NEEDED: SaaS vs Internal Tool?

The app currently serves two masters:
- **SaaS product** (landing, pricing, auth, scanner, competitors)  
- **Internal ops tool** (subreddits with rules/mods, inventory, content planner, metadata cleaner)

These don't have to be the same app. Options:
1. **Keep combined** — but clearly separate "public SaaS" routes from "logged-in ops" routes
2. **Split into two apps** — public SaaS for acquisition, separate admin panel for ops
3. **SaaS only** — strip internal tools, build those separately in 2nd Brain

**My recommendation: Option 1.** Keep it one app, but establish a clear route structure:
- `/` + `/scanner` + `/tools` + `/pricing` = **public** (no login)
- `/dashboard` + `/subreddits` + `/competitors` + `/inventory` = **logged-in** (feature-gated by tier)
- `/admin/*` = **your internal ops** (hidden from nav, protected by admin role)
