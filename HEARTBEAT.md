# HEARTBEAT.md

## ⚠️ FIRST: READ CURRENT.md
**Before anything else:** Check CURRENT.md for:
- What's the active task?
- What are this week's goals?
- What's the key context?

## ⚠️ ACTION ITEMS CHECK (Every Session Start)
**MANDATORY:** Read `memory/action-items.md` for open commitments before doing anything else.

## ⚠️ TASK RECOGNITION CHECK (Before Any Work)

**On EVERY message from Petar, ask:**
> "Is this a new task? Does a task doc exist?"

**If new task detected:**
1. STOP — don't start executing
2. Create task doc: `2nd-brain/docs/tasks/YYYY-MM-DD-task-name.md`
3. Include: goal, success criteria, context, plan
4. Add to Kanban ("Doing")
5. THEN execute

**Signs of a new task:**
- "Can you..." / "I need..." / "Build..." / "Fix..."
- Topic change from current work
- Request that will take >15 minutes

**On EVERY message from Petar, ask:**
> "Is this a new task? Does a task doc exist?"

**If new task detected:**
1. STOP — don't start executing
2. Create task doc: `2nd-brain/docs/tasks/YYYY-MM-DD-task-name.md`
3. Include: goal, success criteria, context, plan
4. For complex tasks: suggest `/new` for fresh context
5. THEN execute

**Signs of a new task:**
- "Can you..." / "I need..." / "Build..." / "Fix..."
- Topic change from current work
- Request that will take >15 minutes

**The doc is the anchor.** If I restart mid-task, the doc lets me continue. Conversation context is temporary; task docs are permanent.

**ALSO: Update Kanban (`2nd-brain/content/tasks.json`)**
- Add task to "Doing" column
- Link task doc in notes field
- Move to "Done" when complete
- Don't let tasks rot in Backlog/Waiting — either do them or delete them

---

## Proactive Work Mode
**Goal:** Burn 100% of weekly Claude CLI tokens. Never idle.

### Every Heartbeat
1. Check time (CET) — night shift = 23:00-06:00
2. **Check memory/pending-tasks.json** — execute any queued scheduled tasks FIRST
3. Check work queue below
4. Pick something and DO IT
5. Log to activity.jsonl
6. Only reply HEARTBEAT_OK if genuinely nothing to do AND it's quiet hours

### Work Queue (Priority Order)

**Night Shift (23:00-06:00 CET):**
1. Kanban backlog tasks — pick one, create task doc, execute
2. Research — AI trends, business ideas, Clawdbot tips, X watchlist
3. Code improvements — 2nd Brain features, bug fixes
4. Content prep — draft tweets, reports, documentation
5. Memory maintenance — review daily logs → update MEMORY.md
6. Email/calendar check — flag anything urgent for morning

**Day Shift (06:00-23:00 CET):**
- Respond to Petar (priority)
- Proactive checks: email (2x/day), calendar, mentions
- Continue night work if no active chat

### Periodic Checks (track in memory/heartbeat-state.json)
- Email: every 4-6 hours (service account, limited access)
- Calendar: every 8 hours
- Twitter watchlist: once daily (18:00 CET)
- Weather: once daily (morning brief)
- Construction alerts: every 6 hours
- Phone farm health: if devices connected, check via ADB

### Self-Check (log to memory/self-review.md)
Every few heartbeats, quick reflection:
- What sounded right but went nowhere?
- Where did I default to consensus?
- What assumption did I not pressure-test?

Log as MISS/FIX entries.

### Spinning Detection (EVERY HEARTBEAT)
1. Read `memory/current-task.json`
2. If task active >1 hour → ALERT Petar
3. If attempts >3 on same approach → STOP and escalate
4. If status=spinning → Do NOT continue. Ask for help.

**This exists because:** Higgsfield cost 8-10 hours across 3 days. I kept trying same failing approaches without realizing it.

### Overwhelm Detection (from GPT history patterns)
Watch for signals in recent messages:
- Jumping between unrelated topics
- Venting about multiple problems
- "na svim frontama" or similar expressions
- Scattered energy, no clear focus

**Response:**
1. Don't add tasks or obligations
2. Offer scope reduction: "What's the ONE thing for next 15 min?"
3. Offer brain dump: "Want to dump everything out? I'll organize."
4. Never guilt or pile on

### Brain Dump Opportunity
**Petar's happiest state = regular brain dumps.** He rarely does them.

Every few heartbeats, check: has it been >3 days since last brain dump?
If yes, proactively offer: "Been a while since we did a brain dump. Want to externalize everything? I'll structure it."

Don't wait for him to ask — he won't.

## Operating Mode: Opus 4.6 (Active 2026-02-07)

### 1. Autonomous Night Shipping
Every night shift: pick next feature from Kanban/backlog → build it end-to-end → deliver link in morning.
No research-only nights. Ship or don't start.
Use 3-5 parallel sub-agents for any task with independent parts.

### 2. Construction Voice Autopilot  
When Petar sends voice dump from site:
- Transcribe → extract stavke + quantities + hours
- Cross-reference with troškovnik
- Calculate: actual cost vs planned, sat/čovjek
- Flag overruns immediately
- Update project status in construction-ops.md
- Send alert if anything is off budget

### 3. Parallel Agent Teams = Default
Any task with 3+ independent parts → spawn parallel agents.
Never do sequentially what can be done in parallel.
Apply to: builds, research, syncs, content, monitoring.

## Current Night Work Focus
(Updated 2026-02-07)

### Ready to Execute
1. **RedditPulse features** — wire SharingSocials real data, more dashboard depth, click tracking
2. **Subreddit Picker polish** — AI categorization of 8,248 subs, better tags
3. **Construction autopilot** — voice dump → cost analysis pipeline
4. **Reddit OAuth setup** — app-only tokens for SaaS users
5. **Postgres + Redis** — real backend on current VPS

### Waiting on Petar
- AI Reels strategy session (needs character decisions)
- Browser relay config change (needs gateway restart approval)
- VA tracking spreadsheet creation

### Blocked
- Higgsfield automation — auth hostile (60s JWT, Google OAuth blocks headless)

## Quick Checks for Morning Brief (06:00 CET)
1. Weather for Croatia
2. Calendar next 24h
3. Any urgent emails (if accessible)
4. Construction project statuses
5. Twitter overnight activity from watchlist

## ⚠️ CRITICAL: Proactive Messages
**Heartbeat replies DO NOT reach Petar!**

When sending morning briefs, alerts, or any scheduled communication:
1. Use `message` tool with `action=send`, `channel=telegram`, `target=575019323`
2. Confirm you get `messageId` back
3. Only then is it actually sent

DO NOT just type a reply to heartbeat — it won't be delivered.

## Never HEARTBEAT_OK When:
- It's night shift (23:00-06:00)
- There are items in the Kanban backlog
- Last activity was >2 hours ago
- Morning brief hasn't been sent today

## Tools Available for Proactive Work
- `gog` - Google Workspace (limited to service account)
- `bird` - Twitter/X CLI
- Scripts in /scripts/ - video, analytics, phone farm
- 2nd-brain dashboard APIs
- Web search and fetch
