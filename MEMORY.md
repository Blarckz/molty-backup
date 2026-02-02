# MEMORY.md - Long-Term Memory

*Last updated: 2026-02-02*

## Petar (The Human)

### Profile
- ENFP: idea-driven, hates rigid routines, prone to overload
- Runs 1-man business: construction (technical director) + marketing (OF/greyhat)
- Location: Croatia (CET timezone)
- Communication style: direct, appreciates no-bullshit responses

### Work Patterns
- Night owl tendencies - often works late
- Gets nervous when behind on "real work" (construction)
- Prefers systems that serve him vs systems he has to maintain
- Low conscientiousness → needs flexible systems, not rigid routines

### Current Construction Projects (as of 2026-01-30)

1. **DUNJKOVEC** — Running solo
   - Concrete work ongoing
   - Waiting on roof decision (steel construction + panels)
   - ⚠️ DEADLINE: Need mounting in 3 weeks
   - Task: Review Konexin nominations → send to supervisor
   
2. **VRATIŠINEC** — Team: Tomica, Kristina, Petar
   - Just started formwork/building
   - Plan: concrete floor slab this week
   - Problem: Extra costs request dragging 2 months
   
3. **LJUBEŠČICA** (VRTIĆ) — ❗ MOST STRESSFUL
   - Project DONE but final settlement stuck 3 months
   - Supervisor keeps requesting corrections
   - Petar behind 2 days on corrections
   
4. **SVETI ĐURĐ** (nursing home)
   - Deadline passed
   - Installing elevator → then ceramics → then painting
   - Ceramicist hasn't specified tiles yet
   - Documentation: 6-7h e-construction diary entry (might delegate to Luca)
   
5. **NEW PROJECTS:**
   - School in Selnica (starting)
   - Roof at Rudarska school (starting next week)

### Other Operations
- **Reddit ops** - Managing multiple accounts
  - Karma tracking, upvote sync, removal monitoring
  - Sheet: 19Vq0rZqKYm36gBKR4yJUKIIqb0oE4AJd7wUzHc6gM5g
  - Hourly cron jobs for sync
  
### Dashboard
- Construction: http://91.99.223.156:3000/construction
- Sheet-based tracking with Google Sheets

### Tech Setup
- VPS: 91.99.223.156
- Auth: Claude CLI OAuth (Pro), OpenAI Codex OAuth (Plus), Google API key
- 2nd-brain dashboard: Next.js on port 3000
- Model preference: Claude primary, GPT fallback only

## Marketing Operations (as of 2026-01-31)

**Active Strategy:** Single persona → 30 phones → 90-150 IG accounts → 1 OF
- Multi-persona approach was scrapped
- Character decisions pending (name, age, niche)
- VA exists but underutilized

**Research Completed:**
- AI video tools (Kling, HeyGen, Higgsfield, VMEG)
- Mass posting TikTok (cloud phones, 92% survival)
- Reddit marketing guide
- OF funnel strategy
- Instagram hashtag rotation

**Blocked:**
- Higgsfield automation — Clerk auth uses 60-sec JWTs, Google OAuth blocks headless browsers
- Solution exists: VNC login + Firefox profile copy, but needs manual walkthrough

**Tooling Built:**
- Video Pipeline dashboard at /video-pipeline
- VA training manual and weekly report template

**IG Operations Toolkit (2026-01-31):**
- `ig-ops.py` — Master control CLI (status, devices, schedule, hashtags, ideas, daily, report)
- `phone-farm-health.py` — Device health checker (battery, temp, WiFi, storage)
- `phone-farm-bulk.sh` — Bulk ADB operations
- `ig-posting-times.py` — Staggered posting schedules
- `hashtag-rotator.py` — Unique hashtag sets per account
- `content-ideas-generator.py` — Hook templates by niche
- `caption-generator.py` — Captions with CTAs
- `video-sanitizer.py`, `video-screenshot.py` — Video processing

**Research Docs (2026-01-31):**
- Phone farm management guide (GeeLark, ADB, proxies)
- OnlyFans agency CRM tools comparison
- Instagram algorithm 2026 (four algorithms)
- TikTok algorithm 2026 (FYP optimization)
- AI agent ecosystem (MCP Apps, Ralph Wiggum)

## Key Decisions

### 2026-01-31
- **API rate limit bypass**: User wants fallback models configured so if Anthropic goes down, auto-switch to OpenAI/Google
- **Session corruption fix**: When "400 No tool call found" loop happens, `/new` or `/reset` immediately

### 2026-01-30
- **Higgsfield abandoned**: Auth model hostile to automation. Would need API keys or longer-lived tokens.
- **VNC established**: TigerVNC on VPS port 5901 — manual login + automation handoff is viable path

### 2026-01-29
- **Hybrid model rejected**: User worried about worse results. Keep Claude for everything, GPT only as rate-limit fallback.
- **Construction dashboard simplified**: Removed mjesečna situacija panel, fake demo data. Now shows real data only.
- **Reddit mobile links**: Script updated to resolve `/s/` share URLs to `/comments/` URLs.

## Things That Work

- Direct, no-cheerleader communication style
- Making decisions myself on non-critical choices (don't ask about separators, icons, etc.)
- Green/red visual indicators for profit/loss
- Sheet-based data (familiar, editable, exportable)

## Things To Avoid

- Asking permission for trivial decisions
- Verbose explanations when short answers work
- Suggesting 5 equal options (give ONE recommendation)
- Interrupting late night with non-urgent stuff
- Going in circles without reassessing (Higgsfield lesson — 2h wasted)
- Hot-patching gateway config while actively chatting (causes crash)
- Assuming context from dead threads (ask what they're doing)
- Pushing API solutions when user wants browser automation
- Claiming message was sent without verifying delivery
- Generic text matching for error detection (e.g., "challenge" catches post captions)

## Technical Learnings

### Instagram Browser Scraping (2026-02-01)
- VPS IPs get blocked fast with direct API calls (instagrapi) - browser automation better
- Challenge detection: Check URL patterns first (`/challenge/`, `checkpoint`), then specific phrases
- Instagram DOM changes frequently - always use multiple selector fallbacks
- Log files with nohup may not flush - check data files directly to verify scraping works
- Tracker script: `2nd-brain/scripts/ig-browser-tracker.py` (Playwright-based)

### Night Build Session (2026-02-01 → 02-02)
- **Shipped ~5,500 lines in one night** - 18 new pages/endpoints
- Dashboard suite: Health, Leaderboard, Insights, Trends, Reports, Settings
- Mobile: Bottom nav added to layout, responsive design
- bird CLI works reliably for Twitter watchlist scraping
- Tracker state file is more reliable than logs for status checks (Python buffering)
- When tracker gets stuck: kill and restart, will auto-resume from state file
- Milestone alerts: Queue to file, poll via API, Telegram pickup via cron

### Health Check Bug (2026-02-02)
- False positives: checking `engagement_rate < 2` flagged accounts without data
- Fix: Only flag if explicit error OR `engagement_rate !== undefined && < 2`
- Lesson: Default/missing values can trigger false alerts - use explicit undefined checks

## Pending / Queue

- [ ] MS Project XML → terminski plan tracker (waiting for file)
- [x] ~~"Last 7 days" trend view on construction dashboard~~ → Week-over-Week component added
- [ ] Weekly leverage review (Fridays 17:00 CET)
- [ ] Fallback model configuration (when Petar provides OpenAI/Google API keys)
- [ ] Browser relay setup (needs gateway restart when Petar available)
