---
title: "Mobile Responsive - All Pages"
date: "2026-01-31"
tags: ["mobile", "ui", "responsive"]
---

# Task: Mobile Responsive - All Pages

**Created:** 2026-01-31 08:09 CET
**Completed:** 2026-01-31 08:26 CET
**Status:** Done
**Assignee:** Molty

## Summary
Make ALL 2nd Brain pages mobile responsive, not just the dashboard.

## Detailed Instructions
1. Audit each page for mobile issues
2. Fix layout, navigation, and touch targets
3. Test on mobile viewport (390x844)

## Subtasks
- [x] Dashboard (/dashboard)
- [x] Construction (/construction)
- [x] Tasks (/tasks)
- [x] Docs (/docs)
- [x] Memory (/memory)
- [x] People (/people)
- [x] Activity (/activity)

## Changes Made
- **TopNav**: Hamburger menu on mobile, nav dropdown
- **All sidebar pages**: List/detail toggle pattern - tap item to see detail, back button to return
- **Construction**: Compact mobile layout for history rows
- **All pages**: Reduced padding, responsive text sizes, full-width on mobile

## Notes
- Pattern: on mobile, show list OR detail (not both)
- Back button appears on mobile when viewing detail
- Desktop unchanged - shows both panels
