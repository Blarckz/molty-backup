# CURRENT.md — Session Handoff

**Last updated:** 2026-02-08 (from compaction flush)

---

## 🔴 RIGHT NOW

**Active task:** RedditPulse — FULL PRODUCT BUILD
**Status:** MASSIVE sprint complete. 22,283 lines, 60 files, 19 routes, clean build.
**Server:** Running on port 3002
**Tunnel:** https://collaboration-guys-staff-certificates.trycloudflare.com
**What's left:** Fix 404 routes, deploy to Hetzner, connect real DB
**Dashboard:** 7 tabs wired (Overview/Posts/Alerts/Subs/RedGIFs/Insights/Strategy)

---

## 🎯 REDDITPULSE — STATUS (P0)

### ✅ Done (all building clean)
- Landing page (v2, 1500+ lines, 10 hooks with real data)
- Dashboard V3 (1,690 lines, 5 tabs, real data wired)
- Subreddit Picker (200 mock subs, 20 tag filters, saturation scores)
- Competitor Tracking page
- Subreddit Explorer + detail pages
- Account Scanner (RTS gauge, percentile, revenue)
- Shadowban Checker
- Free Tools collection
- Analytics Engine (8 files, 2,600 lines: RTS, percentile, velocity, revenue, ban wave, posting times, subreddit intel)
- 7 Dashboard components WIRED into dashboard page (content analysis, title keywords, posting heatmap, recycling, trending, verification) — Insights + Strategy tabs
- Auth (NextAuth, login/register)
- Crypto Payments (NOWPayments, pricing page, webhook)
- Feature gating (free/creator/agency)
- Settings page (5 tabs)
- Middleware (route protection)
- Reddit API client (cookie-based + OAuth)
- RedGIFs API client
- Background workers (6 BullMQ workers)
- Real data: 334 posts, 41 removed, 7 accounts, 142 subreddits

### 🟡 Next Steps
1. **FIX ROUTE 404 BUG** — `/picker`, `/competitors`, `/login`, `/pricing`, `/settings` all return 404. Files exist in build output. Likely Next.js routing/middleware/route-group issue.
2. Deploy to Hetzner via Coolify
3. Set up PostgreSQL + Redis
4. Connect real Reddit cookie pool
5. NOWPayments API key configuration
6. Test full user flow: register → scan → pay → track
7. Subreddit Picker real data — scrape when Petar provides NSFW sub listing site
8. Fix shared RealData type (replace `as any` casts between components)

### ❌ Blocked
- Subreddit Picker real data: waiting on Petar's partner's NSFW subreddit listing website
- Social Rise scraping: needs Petar to log in and open app.social-rise.com/subreddits
- Anti-detect browser setup: needs Petar to set up Reddit accounts in AdsPower
- Higgsfield: still blocked (Clerk auth)

---

## 📋 OTHER ACTIVE WORK

### Construction Daily Tracker
- Cron at 15:00 CET
- First test sent, waiting for Petar to voice dump site data
- Need: Petar's daily voice dump → I calculate labor costs

### Voice/Lip Sync Research
- Research doc SAVED at `/home/petar/clawd/docs/research/voice-lipsync-research-2026.md` (6,525 bytes)
- Key finding: self-hosted XTTS v2 + MuseTalk on Vast.ai = ~$0.01-0.03/video (vs $0.50 on Replicate)
- Perso AI all-in-one: $44/mo for 60min fast + unlimited slow
- Next: build dashboard UI for the pipeline

### Follow-ups (scheduled crons)
- Feb 9: GPR Varaždin upiti reminder
- Feb 10 morning: Kran uplata + ugovor, Dunjkovec projektant problem

---

## 🔧 INFRASTRUCTURE

- **RedditPulse:** Next.js 16, port 3002, Cloudflare tunnel
- **2nd Brain Dashboard:** Next.js, port 3000
- **Gateway:** port 44892
- **Reddit auth:** Cookie-based as Sad-Guide9299
- **Google Sheet:** 19Vq0rZqKYm36gBKR4yJUKIIqb0oE4AJd7wUzHc6gM5g
- **7 tracked accounts:** Norablinkx, Purrfectcream, pastel_flutter22, Sensuallisa, stunning-meena, IsoldeVanta, NaughtyDame
