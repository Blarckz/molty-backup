# VA Daily Operations Guide

*Created: 2026-01-31*

## Overview

This guide covers daily operations for managing 30 phones / 90-150 IG accounts for the AI influencer operation.

---

## Daily Schedule (CET)

### Morning Setup (09:00-10:00)
1. **Phone Farm Health Check**
   ```bash
   python scripts/phone-farm-health.py
   ```
   - Check all devices connected
   - Flag any overheating (>45°C)
   - Note low battery devices
   - Verify WiFi connections

2. **Account Status Review**
   - Check for any banned/restricted accounts
   - Note accounts needing cooldown
   - Update tracking sheet

### Content Posting (10:00-12:00, 15:00-17:00, 19:00-21:00)
Peak posting windows based on algorithm research.

1. **Generate Today's Schedule**
   ```bash
   python scripts/ig-posting-times.py --accounts 30 --posts-per-day 2 --timezone CET
   ```

2. **Generate Hashtag Sets**
   ```bash
   python scripts/hashtag-rotator.py --niche fitness --sets 30 --export today_hashtags.txt
   ```

3. **Post Content**
   - Use QtScrcpy to control multiple phones
   - Follow staggered schedule (don't post all at once)
   - Use unique hashtag set per account
   - Vary captions slightly

### Engagement Period (12:00-14:00, 17:00-19:00)
Critical for algorithm boost in first 30-60 minutes after posting.

1. **Respond to Comments** (within 1 hour of posting)
2. **Engage with Similar Content** (like/comment on niche posts)
3. **Reply to DMs**
4. **Post Stories** (daily for algorithm priority)

### End of Day (21:00-22:00)
1. **Update Tracking Sheet**
   - Posts completed
   - Engagement metrics
   - Issues encountered

2. **Prepare Tomorrow's Content**
   - Queue videos/images
   - Draft captions
   - Select hashtag sets

---

## Phone Farm Operations

### Daily Health Check
```bash
# Quick status
python scripts/phone-farm-health.py

# Continuous monitoring
python scripts/phone-farm-health.py --watch --interval 60
```

### Common Operations
```bash
# List all devices
./scripts/phone-farm-bulk.sh list

# Reboot all devices (do at night)
./scripts/phone-farm-bulk.sh reboot

# Clear Instagram cache (weekly)
./scripts/phone-farm-bulk.sh clear com.instagram.android

# Take screenshots (for debugging)
./scripts/phone-farm-bulk.sh screenshot

# Check WiFi status
./scripts/phone-farm-bulk.sh wifi
```

### Troubleshooting

| Issue | Solution |
|-------|----------|
| Device overheating | Move to cooler spot, reduce screen brightness |
| WiFi disconnected | Restart device, check router |
| Account restricted | 24-48h cooldown, reduce activity |
| App crashing | Clear cache, reinstall if needed |
| Low battery | Check USB cable/hub, replace if faulty |

---

## Posting Guidelines

### Per Account Limits (2026 Safe Limits)
- **Posts**: 2-3 per day max
- **Stories**: 5-10 per day
- **Likes**: 100-150 per hour max
- **Comments**: 30-50 per hour max
- **Follows**: 50-100 per day max
- **DMs**: 30-50 per day max

### Content Rules
1. **No duplicate content** across accounts
2. **Unique captions** per account
3. **Different hashtag sets** per account
4. **Vary posting times** by 5-15 minutes between accounts
5. **Mix content types** (Reels, carousels, single images)

### Hashtag Strategy
- Use 5-10 hashtags per post (not 30)
- Mix: 1-2 broad + 3-4 medium + 2-3 niche
- Rotate sets daily
- Never use same set twice in a row

---

## Account Management

### Account Groupings
Organize accounts into batches:
- **Batch A** (Phones 1-10): Posts at :00, :05, :10
- **Batch B** (Phones 11-20): Posts at :15, :20, :25
- **Batch C** (Phones 21-30): Posts at :30, :35, :40

### Proxy Assignment
- 1 proxy per 3-5 accounts
- Same proxy = same "identity"
- Don't mix proxies within account batch

### Account Recovery
If account gets restricted:
1. Stop all activity immediately
2. Wait 24-48 hours
3. Resume with 50% normal activity
4. Gradually increase over 1 week

---

## Tracking Sheet Structure

### Daily Log Tab
| Date | Account | Posts | Stories | Engagement | Issues | Notes |
|------|---------|-------|---------|------------|--------|-------|
| 2026-01-31 | acc_01 | 2 | 5 | 127 likes | None | Good reach |

### Account Health Tab
| Account | Status | Last Post | Followers | Following | Restrictions |
|---------|--------|-----------|-----------|-----------|--------------|
| acc_01 | Active | 2026-01-31 | 1,234 | 500 | None |

### Weekly Summary Tab
| Week | Total Posts | Total Reach | New Followers | Accounts Lost | Notes |
|------|-------------|-------------|---------------|---------------|-------|

---

## Emergency Procedures

### Mass Account Bans
1. STOP all posting immediately
2. Document which accounts affected
3. Check for pattern (same content? same hashtags? same time?)
4. Wait 48-72 hours before resuming
5. Resume with fresh content strategy

### Phone Farm Down
1. Check power (USB hub, outlet)
2. Check network (router, proxies)
3. Restart one device to test
4. If OK, restart all: `./scripts/phone-farm-bulk.sh reboot`

### Proxy Issues
1. Check proxy provider status page
2. Test proxy manually: `curl -x proxy:port https://api.ipify.org`
3. Switch to backup proxy if needed
4. Update proxy config in phone settings

---

## Weekly Tasks

### Monday
- Full account audit
- Update tracking sheet
- Plan week's content themes

### Wednesday
- Mid-week performance review
- Adjust strategy if needed
- Phone maintenance check

### Friday
- Weekly summary report
- Content prep for weekend
- Device maintenance (clear cache, restart)

### Weekend
- Reduced posting (1-2 per account)
- Engagement focus
- Content creation for next week

---

## Tools Quick Reference

| Task | Command |
|------|---------|
| Device health | `python scripts/phone-farm-health.py` |
| Bulk operations | `./scripts/phone-farm-bulk.sh <command>` |
| Posting schedule | `python scripts/ig-posting-times.py` |
| Hashtag sets | `python scripts/hashtag-rotator.py` |
| System dashboard | `python scripts/dashboard.py` |

---

## Contact

For issues beyond this guide, message Petar or check:
- `2nd-brain/docs/research/` for algorithm guides
- `2nd-brain/docs/business-plans/` for strategy docs
- `memory/` for recent context and decisions
