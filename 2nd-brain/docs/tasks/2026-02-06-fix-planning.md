# Task: Fix Task & Planning System

**ID:** t41  
**Priority:** P0  
**Status:** In Progress  
**Created:** 2026-02-06  

## Problem Statement
Petar told me 5+ times to use tasks and Kanban. I don't:
- Plan before executing
- Track tasks in Kanban
- Create task docs
- Check for missed scheduled crons

## Goal
Every piece of work has a plan. Nothing falls through cracks.

## Success Criteria
- [ ] Every task Petar gives → Kanban + task doc BEFORE executing
- [ ] Plans include: goal, steps, alternatives, what could go wrong
- [ ] Hourly check: did any scheduled crons get missed?
- [ ] "Doing" column always reflects actual current work

## Plan

### 1. Enforce Planning (AGENTS.md update)
Add hard rule: PLAN FIRST.
- Before any task: write plan to task doc
- Before any code: write what I'm changing and why
- No execution without documented plan

### 2. Hourly Cron Check
Add to HEARTBEAT.md:
- Every heartbeat: check if any crons were supposed to run in last hour
- If missed (because I was busy): execute now

### 3. Task Recognition
When Petar messages:
- Recognize if it's a task vs conversation
- If task: create Kanban entry + task doc IMMEDIATELY
- Then plan, then execute

### 4. Current Crons to Track
| Time (CET) | Cron | Status |
|------------|------|--------|
| 06:00 | Construction Morning Brief | Active |
| 07:00 | Construction Alerts | Active |
| 12:00 | Midday Check-in | Active |
| 15:00 | Construction Daily Dump | Active |
| 15:00 | Construction Profit Check | Active |
| 18:00 | Twitter Scout | Active |
| 22:00 | Shutdown Routine | Active |
| 23:00 | Night Shift | Active |
| */6h | Reddit Sync | Active |

## Implementation

### Step 1: Update AGENTS.md with planning rule
```markdown
### Plan First = DEFAULT
Every task: write a plan before executing.
No plan = no execution. No exceptions.
```

### Step 2: Update HEARTBEAT.md with cron check
```markdown
### Hourly Cron Check
Every heartbeat: check if scheduled crons were missed.
If missed: execute immediately.
```

### Step 3: Test
- Next task from Petar → create Kanban + doc → plan → execute

## Attempts Log

| Time | Action | Result |
|------|--------|--------|
| 2026-02-06 07:50 | Created task doc | Done |
| 2026-02-06 07:50 | Updated Kanban with current tasks | Done |

## Notes
- "I almost never see a plan from you" — Petar
- This is fundamental. Fix this or nothing else matters.
