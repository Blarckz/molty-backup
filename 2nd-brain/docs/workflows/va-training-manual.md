# VA Training Manual - AI Influencer Operations
**Date:** 2026-01-31
**Version:** 1.0
**Purpose:** Complete guide for VA daily operations

---

## Overview

Your role: Manage 90-150 Instagram accounts promoting one AI influencer to drive OnlyFans subscriptions.

**Daily goal:** Post content, engage with followers, track metrics, report issues.

---

## Daily Schedule (Example - Adjust to Your Timezone)

| Time | Task |
|------|------|
| 09:00 | Start shift, check overnight issues |
| 09:30 | Morning post batch (accounts 1-50) |
| 11:00 | Respond to comments (all accounts) |
| 12:00 | Midday post batch (accounts 51-100) |
| 14:00 | Story updates (all accounts) |
| 15:00 | Comment responses + engagement |
| 16:00 | Afternoon post batch (accounts 101-150) |
| 17:00 | Update tracking spreadsheet |
| 17:30 | End of day report |

---

## Content Posting Guide

### What to Post

**Reels (Primary - 80% of content):**
- AI-generated videos from `videos/final/` folder
- Each account gets UNIQUE video variation (different MD5)
- Never post same file to multiple accounts

**Stories (Daily):**
- 8-10 stories per account
- Mix of: Behind-scenes, polls, questions, link stickers
- 1-2 stories with swipe-up to linktree

**Feed Posts (Optional):**
- 1 per day per account
- High-quality static images

### Posting Rules

1. **Never use same video on multiple accounts**
2. **Stagger posting times** (don't post all at once)
3. **Use location tags** (major cities)
4. **Always include hashtags** (15-20 per post)
5. **Caption must include CTA** ("link in bio")

---

## Account Management

### Account Groups

| Group | Phones | Accounts | Content Focus |
|-------|--------|----------|---------------|
| A | 1-10 | 30-50 | Fitness/Gym |
| B | 11-20 | 30-50 | Lifestyle |
| C | 21-30 | 30-50 | Mixed/Tease |

### Account Status Definitions

| Status | Meaning | Action |
|--------|---------|--------|
| Active | Working normally | Continue posting |
| Restricted | Some features limited | Reduce activity, wait |
| Shadowbanned | Reach limited | Stop posting 48h |
| Banned | Account disabled | Report, create new |

### Warning Signs

- Sudden follower drop (>10% in 24h)
- Comments not appearing
- Hashtags not working
- Reach dropping significantly
- Login issues

**If you see these:** Stop posting, report to Petar immediately.

---

## Engagement Guide

### Responding to Comments

**Do respond to:**
- Questions about content
- Compliments (thank them!)
- Requests for more content
- Genuine engagement

**Do NOT respond to:**
- Spam/bots
- Hateful comments (delete them)
- Requests for free content
- Anything mentioning "AI" or "fake"

**Response templates:**
- "Thank you babe! 💕"
- "More coming soon 😘"
- "Link in bio for exclusive content 👀"
- "You're so sweet! 🥰"

### Engagement Strategy

1. **First 30 minutes after posting:** Stay active on account
2. **Reply to early comments** within 5 minutes
3. **Like comments** on your own posts
4. **Follow similar accounts** (10-20 per day per account)
5. **Like posts** in your niche (30-50 per day per account)

---

## Tracking & Reporting

### Daily Tracking

For each account, record:
- Follower count (start and end of day)
- Posts published
- Engagement rate (if visible)
- Any issues/restrictions

### Weekly Metrics

| Metric | How to Calculate |
|--------|------------------|
| Follower growth | End - Start of week |
| Engagement rate | (Likes + Comments) / Followers |
| Content published | Total posts + stories |
| Account health | Active / Total accounts |

### Where to Record

- **Google Sheet:** Main tracking spreadsheet (shared with Petar)
- **Daily notes:** Any issues, observations, or questions

---

## Troubleshooting

### Account Restricted

1. Stop posting immediately
2. Don't try to appeal
3. Wait 24-48 hours
4. Reduce activity when resuming
5. Report in daily summary

### Low Engagement

1. Check posting time (try different times)
2. Review hashtag performance
3. Test different content types
4. Ensure video quality is high
5. Check if shadowbanned

### Content Not Loading

1. Clear phone cache
2. Re-login to account
3. Check internet connection
4. Try different content file
5. Report if persists

---

## Content Distribution Rules

### Never Do:
- ❌ Same video to multiple accounts
- ❌ Post directly from shared folder (always copy first)
- ❌ Use same caption across accounts
- ❌ Post all accounts at same time
- ❌ Share login credentials

### Always Do:
- ✅ Unique video variation per account
- ✅ Unique caption (can be similar, not identical)
- ✅ Stagger posting by 10-30 minutes
- ✅ Check video plays before posting
- ✅ Verify link in bio works

---

## Emergency Contacts

- **Petar:** [Contact method] - For account bans, major issues
- **Molty (AI Assistant):** Telegram - For workflow questions, tools help

---

## Daily Checklist

### Morning:
- [ ] Check all phones are charged/connected
- [ ] Review overnight metrics
- [ ] Check for any restricted accounts
- [ ] Prepare content for the day

### During Shift:
- [ ] Post content batch 1
- [ ] Respond to comments
- [ ] Post content batch 2
- [ ] Update stories
- [ ] Post content batch 3

### End of Day:
- [ ] Update tracking spreadsheet
- [ ] Note any issues
- [ ] Prepare tomorrow's content
- [ ] Send daily summary

---

## Tools & Resources

### Scripts (ask Molty for help):
- `./scripts/daily-summary.sh` - Quick status check
- `./scripts/caption-generator.py` - Generate captions
- `./scripts/content-ideas.py` - Content inspiration

### Hashtag Sets:
See `docs/business-plans/viral-hooks-swipe-file.md`

### Caption Templates:
See `docs/business-plans/viral-hooks-swipe-file.md`

---

*Questions? Ask Petar or message Molty.*
