# Reddit Tracker Fix
**Created:** 2026-02-04
**Status:** In Progress

## Goal
Fix Reddit Tracker showing 0 accounts and broken karma data

## Root Cause
Column mapping in API doesn't match actual sheet structure

## Sheet: ACCOUNTS (actual columns)
| Index | Column | Example |
|-------|--------|---------|
| 0 | account | Norablinkx |
| 1 | of_tracking_link | https://onlyfans.com/... |
| 2 | infloww_pipeline | (empty) |
| 3 | status | active |
| 4 | link_karma | 3737 |
| 5 | comment_karma | 670 |
| 6 | total_karma | 4407 |
| 7 | reddit_created_utc | 1760474765 |
| 8 | karma_checked_at | 2026-02-04T... |

## Fixes Required
1. [x] Update API route.ts column mapping
2. [ ] Fix sheet name case: 'Accounts' → 'ACCOUNTS'
3. [ ] Add UI improvements (Petar requested)
4. [ ] Make it "smarter" (TBD what this means)

## Attempts
1. 2026-02-04 10:15 - Diagnosed column mapping issue
