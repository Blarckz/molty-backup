# RedditPulse — Full Build Sprint
**Created:** 2026-02-07
**Status:** 🟢 ACTIVE
**Directive:** Petar says ship ALL features. Don't slack.

---

## What Exists (Built)
1. ✅ Landing page (v2, 1000+ lines, 10 hooks with real data)
2. ✅ Dashboard (v2, 3 tabs: Overview/Posts/Alerts, mock data)
3. ✅ Scanner (account scan with RTS gauge, percentile, revenue estimates)
4. ✅ Subreddit Explorer (searchable table, sub detail pages)
5. ✅ Shadowban Checker (free tool)
6. ✅ Free Tools page (collection)
7. ✅ Reddit API client (cookie-based, token pool)
8. ✅ RedGIFs API client (view tracking)
9. ✅ Background workers (6 workers: karma-sync, post-tracking, removal-detection, redgifs-sync, account-health, scheduler)
10. ✅ Prisma schema (12 models)
11. ✅ Real data: 334 posts, 41 removed, 273 RedGIFs, 142 subreddits, 7 accounts
12. ✅ Mock data system (794 lines)

## What's Needed

### P0 — Dashboard Visual Overhaul (Petar's direct order)
**"Make it look hella popping like the landing page"**
- [ ] Dashboard needs to match the landing page's visual quality
- [ ] Glory numbers need more punch (gradients, glows, animations)
- [ ] Wire real data (replace mock-data imports with real-data.json)
- [ ] Add all differentiator sections to dashboard

### P1 — All 19+ Features Must Exist in Dashboard/Product

| # | Feature | Status | Sub-Agent |
|---|---------|--------|-----------|
| 1 | RTS Score™ (0-100 gauge) | ✅ Exists in dashboard + scanner | — |
| 2 | Percentile Rankings | ✅ Exists in scanner, partial dashboard | Enhance |
| 3 | Revenue Estimates | ✅ Exists basic, needs funnel | Enhance |
| 4 | RedGIFs View Tracking | ✅ Exists in dashboard, scanner | Wire real data |
| 5 | Velocity Tracking (karma curves) | 🟡 Basic chart exists | Need velocity-specific viz |
| 6 | Removal Detection + Classification | ✅ Worker exists, dashboard shows | Wire real data |
| 7 | Ban Wave Detector | ❌ Missing from dashboard | Build |
| 8 | Subreddit Intelligence (saturation, mod schedule) | ❌ Missing from dashboard | Build |
| 9 | Content Theft Detection | ❌ Future phase | Skip |
| 10 | Link Attribution / Revenue Funnel | ❌ Only on landing page as mock | Build skeleton |
| 11 | Shadowban Early Warning | ❌ Only basic checker exists | Build |
| 12 | Subreddit Picker (25K+ subs, tag filters) | ❌ Explorer exists but not tag-based | Build |
| 13 | Best Posting Times | ❌ Missing | Build |
| 14 | Posting Time Heatmap | 🟡 Scanner has it, dashboard doesn't | Add to dashboard |
| 15 | Content Type Analysis | ❌ Missing | Build |
| 16 | Competitor Tracking | ❌ Missing | Build |
| 17 | Content Recycling Optimizer | ❌ Missing | Build |
| 18 | Title Keyword Analysis | ❌ Missing | Build |
| 19 | Verification Status Tracker | ❌ Missing | Build |
| 20 | Subreddit Picker (Shooby's killer feature) | ❌ Missing | Build |
| 21 | Account Health Score (0-100) | ✅ Worker exists | Wire to dashboard |
| 22 | Trending Subreddits/RedGIFs | ❌ Missing | Build |
| 23 | Email/Telegram Alerts | ❌ Backend stubs only | Build |
| 24 | Crypto Payments (NOWPayments) | ❌ Not started | Build |
| 25 | Auth (Clerk) | ❌ Not started | Build |

### Sub-Agent Plan

**Agent 1: Dashboard V3 — Visual Overhaul + Wire Real Data**
- Rebuild dashboard page to match landing page visual quality
- Wire real-data.json into all dashboard components
- Add all missing viz sections (velocity, heatmap, subreddit intelligence)
- Glory numbers: RTS gauge, percentile rank, revenue estimate — all with gradients/glows/animations
- New tabs or sections: Velocity, Subreddits, RedGIFs deep view
- ~2000 lines target

**Agent 2: Subreddit Picker + Intelligence**
- Build the killer subreddit picker page (25K+ subs, 20 tag filters)
- Subreddit saturation scoring
- Mod strictness ratings
- Best posting windows per sub
- Build `/picker` route
- ~1000 lines target

**Agent 3: Analytics Engine**
- Build RTS Score computation algorithm (real)
- Percentile ranking system
- Revenue estimation model
- Velocity tracking calculations
- Ban wave detection logic
- Best posting times algorithm
- All in `lib/analytics/`
- ~800 lines target

**Agent 4: Missing Dashboard Features**
- Competitor tracking UI
- Content type analysis
- Title keyword suggestions
- Posting time heatmap (full page)
- Verification status tracker
- Content recycling optimizer
- Trending subreddits section
- Add as additional tabs/sections to dashboard
- ~1500 lines target

**Agent 5: Auth + Payments**
- Clerk auth integration
- NOWPayments crypto payment flow
- Subscription management
- Gating free vs paid features
- ~600 lines target

---

## Tracking
- Each agent updates this doc on completion
- Master doc updated after each wave
- Kanban updated for each sub-task
