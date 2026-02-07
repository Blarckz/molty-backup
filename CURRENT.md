# CURRENT.md — Session Handoff

**Last updated:** 2026-02-07 16:50 CET

---

## 🔴 RIGHT NOW

**Active task:** Production deploy of redditpulse.co — BLOCKED on DNS
**Server:** RedditPulse on port 3002 (PM2 cluster, 4 instances), LipSync Studio on port 8080
**Domain:** redditpulse.co — DNS A record set to WRONG IP (38.242.208.81), needs 91.99.223.156
**Tunnels:**
- RedditPulse: https://alternatives-llc-event-estates.trycloudflare.com
- LipSync Studio: (not active)
**Deep scrape running:** 8,141 NSFW subs, ~15hr ETA, script at scripts/scrape-all-subs-deep.js
**Caddy:** Installed, configured, waiting for DNS to start

---

## ✅ OVERNIGHT WORK (2026-02-07 00:00-03:30 CET)

1. **Route 404 bug FIXED** — stale .next build, clean rebuild + PM2 restart
2. **Dashboard stats compacted** — RTS gauge 200→140px, text 5xl→3xl (Petar feedback: too big)
3. **RedditPulse visual polish** — nav consistency across all pages, dead buttons fixed, missing footers added, content-behind-navbar fixed
4. **Hetzner deploy prep** — Dockerfile, docker-compose.yml, .env.example, DEPLOY.md (Coolify guide)
5. **LipSync Studio built** — 14 files, FastAPI app, full pipeline (extract→transcribe→translate→TTS→lipsync→output)
6. **LipSync Studio polished** — batch upload, job history, voice preview, progress animations, error handling
7. **Voice/LipSync Mega Dashboard** — 1,800 lines, 18 TTS providers, 10 lip sync options, interactive cost calculator, recommendations → `/research`
8. **OF Motion Control research** — all mainstream platforms block NSFW; self-hosted Wan2.1 is the answer
9. **New behavioral rules** — context exhaustion prevention (event-based checkpoints), Petar's feedback captured

## 🎯 REDDITPULSE — STATUS (P0)

### ✅ Done (all building clean, 21 routes)
- Landing page (v2, 10 hooks with real data)
- Dashboard V3 (7 tabs: Overview/Posts/Alerts/Subs/RedGIFs/Insights/Strategy)
- Subreddit Picker (200 mock subs, 20 tag filters)
- Competitor Tracking page
- Subreddit Explorer + detail pages
- Account Scanner (RTS gauge, percentile, revenue)
- Shadowban Checker + Free Tools
- Analytics Engine (8 files, 2,600 lines)
- Auth (NextAuth v4, login/register)
- Crypto Payments (NOWPayments)
- Feature gating + Settings + Middleware
- Reddit API client + RedGIFs API client
- Background workers (6 BullMQ)
- Real data: 334 posts, 41 removed, 7 accounts
- Hetzner deploy config (Dockerfile, docker-compose, DEPLOY.md)
- Nav/links/visual polish pass

### 🟡 Next Steps
1. Deploy to Hetzner via Coolify
2. Set up PostgreSQL + Redis (replace mock Prisma)
3. Connect real Reddit cookie pool
4. NOWPayments API key setup
5. Test full user flow: register → scan → pay → track
6. Subreddit Picker real data (waiting on Petar's partner)

### ❌ Blocked
- Subreddit Picker real data: waiting on NSFW sub listing website
- Social Rise scraping: needs Petar login
- Anti-detect browser: needs Petar setup
- Higgsfield: Clerk auth blocked

---

## 🎙️ LIPSYNC STUDIO — STATUS

- **Location:** /home/petar/clawd/lipsync-studio/
- **Server:** port 8080, tunnel live
- **Mega dashboard:** /research endpoint — 18 TTS, 10 lip sync, cost calculator
- **Pipeline:** upload → transcribe → translate → TTS → lip sync → download
- **Key finding:** Budget options sound robotic. ElevenLabs v3 best quality ($0.16/video). Post-processing can help (pitch wobble, room tone).
- **Petar's concern:** "All AI voices have a constant frequency" — dashboard covers solutions

---

## 📋 OTHER ACTIVE WORK

### Construction
- Daily dump cron at 15:00 CET
- Follow-ups: GPR Varaždin (Feb 9), Kran + Dunjkovec (Feb 10 morning)

### OF Motion Control
- Research done: docs/research/of-video-motion-control-2026.md
- All mainstream platforms block NSFW → self-hosted Wan2.1 is the answer
- Petar said audio translation + lipsync is higher priority than motion control

---

## 🔧 INFRASTRUCTURE

- **RedditPulse:** Next.js 16, port 3002, PM2
- **LipSync Studio:** FastAPI, port 8080
- **2nd Brain:** Next.js, port 3000
- **Gateway:** port 44892
- **Reddit auth:** Cookie-based as Sad-Guide9299
