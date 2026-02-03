# Task: Higgsfield Manual VNC Login

**Created:** 2026-02-03
**Assignee:** Petar
**Priority:** P1
**Status:** Backlog
**Time Required:** 30 seconds

## Goal
Log into Higgsfield via VNC so the automation pipeline can process 20 pending jobs.

## Why This Is Blocking
- 20 jobs queued with status "pending"
- Pipeline v7 is PRODUCTION READY
- Missing: valid browser session (30-sec fix)
- Auth uses Google OAuth with 60-sec JWTs → can't automate login

## REAL PROBLEM (from Petar 2026-02-03)
Login is just one issue. The bigger problem:
- **Input clearing not done properly**
- Need to clear photos BEFORE EVERY PICTURE, not just before reference frame
- I did 200 generates without toggling properly → wasted money
- This is what the 4+ hours were actually spent on

The login is quick. The input logic needs review in `job_processor.py`.

## The Problem (Historical Context)
- **Day 1 (Jan 30):** Discovered Clerk auth uses 60-sec JWTs
- **Day 2 (Jan 31):** Research doc created, marked "auth hostile"
- **Day 3 (Feb 2):** 4+ hours wasted trying to automate what can't be automated
- **Total cost:** 8-10 hours of Petar's time across 3 days

## The Solution (30 seconds)
1. Connect to VNC: `91.99.223.156:5901` (password: `clawd123`)
2. Open Chrome
3. Go to `higgsfield.ai`
4. Click "Sign in with Google"
5. Complete login
6. Close browser

That's it. Session persists in Chrome profile at `~/.clawdbot/higgsfield-chrome-profile/`

## Alternative: Direct Chrome Command
```bash
google-chrome --user-data-dir=/home/petar/.clawdbot/higgsfield-chrome-profile https://higgsfield.ai
```
Then log in, close browser.

## What Happens After Login
- Automation can run: `python /home/petar/higgsfield-pipeline/job_processor.py`
- Will process all 20 pending jobs
- Each job generates 8 AI photos
- Results appear in dashboard at `/higgsfield`

## Credentials
- Email: lunoxmodelingagency@gmail.com
- Password: Verglec123!

## Session Expiry
Sessions last ~24-48 hours. When jobs start failing, need to re-login.

## Attempts Log
| Date | What Tried | Result | Time Spent |
|------|------------|--------|------------|
| Jan 30 | Cookie automation | Failed - 60s JWT | 2h |
| Jan 30 | Headless Google OAuth | Blocked by Google | 1h |
| Feb 2 | Browser automation | Spun in circles | 4h |
| Feb 3 | **Just do VNC login** | Pending | 30 sec |
