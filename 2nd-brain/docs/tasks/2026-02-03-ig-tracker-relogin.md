# Task: IG Tracker Re-Login

**Created:** 2026-02-03
**Assignee:** Petar
**Priority:** P1
**Status:** Backlog
**Time Required:** 2 minutes

## Goal
Re-authenticate IG Tracker so it can resume tracking 19 accounts.

## Current State
- Tracker has data from Feb 2 (last update ~21:00 UTC)
- Session expired (401 Unauthorized)
- Cron job fixed (was referencing nonexistent .venv)
- 19 accounts, 8,361 followers, 4.7M total views

## The Error
```
Session error: 401 Client Error: Unauthorized
Not logged in. Run ig-tracker.py --login first.
```

## Solution
```bash
cd ~/clawd
python3 scripts/ig-tracker-v2.py --login
```
Then follow browser prompts to log into Instagram.

## What It Tracks
- Followers count
- Total views per account
- Views per video
- Engagement rate
- Growth (24h, 7d)
- Thumbnails for posts

## After Re-Login
- Cron runs every 6 hours automatically
- Dashboard at `/ig-tracker` will update
- Health, Insights, Leaderboard pages will have fresh data

## Top Accounts (from Feb 2 data)
1. **nolagouren** - 3,305 followers, 3.4M views
2. **nolakender** - 3,727 followers, 826k views
3. **bangersnola** - 1,114 followers, 371k views

## Session Location
`~/.clawdbot/ig-tracker/` contains:
- cookies.json
- browser-profile/
- data-v2.json (19 accounts)
