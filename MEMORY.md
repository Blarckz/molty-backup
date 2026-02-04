# MEMORY.md - Long-Term Memory

*Last updated: 2026-02-04*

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

### Current Construction Projects (as of 2026-02-02)

**Active projects (4):**

1. **Osnovna škola Dunjkovec** — Elementary school
   - Status: TBD (need briefing)
   
2. **Osnovna škola Vratisinec** — Elementary school  
   - Status: TBD (need briefing)
   
3. **Vrtić Ljubeščica** — Kindergarten
   - Status: TBD (need briefing)
   - Previously: final settlement stuck, corrections needed
   
4. **Rudarska škola** — Mining school
   - Status: TBD (need briefing)

**Context (2026-02-02):**
- Petar has been in office 3 days, not on sites
- Feeling lost on some projects, needs to pick up tomorrow
- Everything slipping, constant firefighting mode
- Avoiding sites partly due to "bad internet" but also coding addiction

**Note:** Will ask Petar for daily briefs to fill in status. See `memory/construction-ops.md` for tracking.

### Higgsfield Automation (2026-02-03) ✅
- **Nano Banana** (`job_processor_v2.py`): Generates 8 AI photos per IG reel
  - Clear selector: `img[alt="object image"]` → parent div → button
  - Waits for In queue=0 AND In progress=0
- **Motion Control** (`motion_control_processor.py`): Creates motion videos from selected photo
  - Clear selector: `button.button-xs.button-primary` (y 250-450)
  - X buttons appear on hover only
  - Max 8 in queue, resume at ≤6
  - DON'T click "Video" button in verify_settings (triggers nav menu)
- **Profile**: `/tmp/higgsfield-pw` (Playwright-specific, not shared)
- **Dashboard**: `http://localhost:3000/higgsfield` (SSH tunnel required)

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
- Model preference: Claude primary, **Gemini fallback** (configured 2026-02-03)
- Context TTL: 30m (reduced from 1h on 2026-02-03)

## Marketing Operations (as of 2026-02-02)

**Phone Farm Status:**
- 20-30 accounts exist across phones
- Problem: NOT posting consistently (should be 3x/day)
- Partner slacking, Petar slacking
- New male worker being dumped on with all tasks
- Female VA needs more work beyond 5G phones

**Recent Result:**
- 3M view reel → 300 subs → $2.5k revenue
- Should have been $5-6k but chatting quality was weak
- Conversion: ~10k views ≈ 1 OF subscriber

**Blocker Identified:**
- Petar addicted to vibe coding with me instead of managing phone farm
- I need to push him back to construction + phone management

**Key Insight:**
- nolakender account BANNED (possibly from scraping, 3,727 followers, 3M views lost)
- Volume > playing safe — bans happen anyway, need to scale through them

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

## Critical Lesson: Log the COST, Not Just the Outcome (2026-02-03)

**The problem:** I write "solved X" without capturing:
- How many hours Petar spent coaching me
- How many failed attempts
- What real work (construction, phones) got neglected
- The emotional drain on Petar

**Why it matters:** Without cost logging, we repeat expensive mistakes. Each session starts fresh, the pain is invisible, so we waste another 4 hours on something that already cost 10 hours.

**New standard for task logging:**
```
❌ Bad: "Fixed photo clearing issue"
✅ Good: "Fixed photo clearing after 4h of Petar's coaching across 2 days. 
         Construction coordination missed. Main blocker was X button 
         selectors - tried 6 approaches before finding 24x24px filter."
```

Log: Time cost (Petar's), failed approaches (with count), opportunity cost, emotional state.

---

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
- [x] ~~Fallback model configuration~~ → Gemini 2.5 Pro added (2026-02-03)
- [ ] Browser relay setup (needs gateway restart when Petar available)
- [ ] IG tracker re-login (session expired)

## 2026-02-02: Process Failure & Course Correction

**Major fuckup (CORRECTED):** 
- NOT 30 min — **4+ hours on Feb 2 alone**
- **3 days total** of Higgsfield attempts
- **8-10+ hours of Petar's time** wasted coaching me
- Main issue: Couldn't clear photo inputs (click X buttons)
- Petar had to teach me basic UI interactions repeatedly
- His construction work slipped while doing this
- The "30 min" was just the final visible failure

**Lesson learned:** I was being sloppy - not checking memory, not reading docs, not creating task docs, just running commands blind. This is the opposite of how I should work.

**Hard rules added to AGENTS.md:**
- Spinning detection (stop after 3 failures)
- Mandatory pre-task checklist
- Hourly progress checkpoints
- Call out Petar's rabbit holes
- New morning brief format (decisions, not dumps)
- Daily construction ping at 10:00 CET

**My role:** Be the anchor. Petar is flaky by nature (ENFP). I need to be the rock - enforce process, maintain context, stop the spinning.

## 2026-02-03: Reliability Fixes

**Problem:** Recurring errors - "Context overflow" and "No available auth profile (all in cooldown)" happening 20x/day.

**Root cause:** 
1. Large context + burst requests = hit rate limits fast
2. Fallback model (openai/gpt-5.2) had no working auth profile
3. Both Claude profiles in cooldown = dead

**Fixes applied:**
1. Added `google/gemini-2.5-pro` as working fallback
2. Reduced context TTL from 1h to 30m
3. Added task recognition protocol to HEARTBEAT.md

**Task Recognition Protocol:**
Every message from Petar → ask "Is this a new task?"
If yes → create task doc FIRST, then execute
Task doc = anchor that survives context loss

**Key insight from Petar:** "Maybe you should start a new context window every time I give you a new task"
→ Task docs + `/new` for complex tasks = better than long-running sessions

## 2026-02-04: Research & Tool Improvements

### Lip Sync/Dubbing Research (Complete)
**Best combo for quality:** ElevenLabs (voice cloning) + Sync Labs (lip sync) as separate tools
- PERSO.ai - Official ElevenLabs partner with integrated lip sync (recommended for testing)
- Sync Labs - Best API/SDK, good for long-form, supports expressions
- HeyGen - Fast promos, avatars, 175+ languages (but standard lip-sync criticized)
- Rask AI - Best for courses, 135+ languages, multi-speaker
- Open source option: https://github.com/synchronicity-labs/translation-starter

**Research doc:** `2nd-brain/docs/tasks/2026-02-04-lip-sync-dubbing-research.md`

### IG Tracker Critical Fix
**Bug:** Instagram unloads old content from DOM during scroll (virtualization)
- Old approach: Scroll to bottom, then extract views → captured only ~21 reels
- New approach: Capture views AS we scroll, before they disappear → captures ALL reels (72+)
- 220K viral video (DTCtQYrDSRL) now properly tracked

**Data location:** `~/.clawdbot/ig-tracker/data-v2.json`
**Video ID = Link:** `DTCtQYrDSRL` → `https://www.instagram.com/reel/DTCtQYrDSRL/`

### Video Repurpose Tool (Windows GUI)
- Batch processing: select multiple videos, process all
- Default 50 variants (max 100)
- Speed range: 1.02-1.04x (conservative for OF content)
- CRF encoding (17-20) matches original quality
- Audio bypass: 1Hz sine wave overlay defeats fingerprinting
- **Download:** Cloudflare tunnel at `/downloads/video-repurpose-ultimate.py`

### AI News (Feb 4)
- **Claude Sonnet 5 leaked** - Codename "Fennec" spotted in Vertex AI logs (`claude-sonnet-5@20260203`)
- **Anthropic no ads** - Committed to keeping Claude ad-free (OpenAI testing ads)
- **AI Legal Tool** - Anthropic launched contract review/compliance automation

### Accounts Update
- **nolakender BANNED** - Removed from tracker (was 3,727 followers, 3M views)
- **Account order:** Newest first (ray.nola1, may.nola1, rex_nola, sun.nola1, mil_nola...)
