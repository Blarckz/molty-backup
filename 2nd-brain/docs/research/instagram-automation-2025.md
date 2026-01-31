# Instagram Automation Research
**Date:** 2026-01-31
**Goal:** Understand IG automation landscape for mass content posting

---

## Instagram Posting Options

### 1. Official API (Meta Graph API)
- **Requires:** Business/Creator account
- **Limitations:** 
  - 25 posts per 24 hours
  - Must be pre-approved content
  - No direct Reels upload via API (as of 2025)
- **Best for:** Scheduled content, not mass posting

### 2. Third-Party Tools
- **Later** - Scheduling, limited automation
- **Buffer** - Multi-platform posting
- **Hootsuite** - Enterprise scheduling
- **Publer** - Good for teams

### 3. Cloud Phone Approach (Same as TikTok)
- GeeLark / Moimobi cloud phones
- Static residential proxies
- Manual posting via UI automation
- **Risk:** Same detection issues as TikTok

---

## Best Practices for Scale

### Account Warming
1. Days 1-3: Just browse, like, follow
2. Days 4-7: Post stories only
3. Week 2+: Begin posting Reels
4. Week 3+: Increase posting frequency

### Content Fingerprinting
- Same as TikTok - unique MD5 per post
- Modify: brightness, trim, flip, add filter
- Use video-sanitizer.py script

### Proxy Requirements
- Static residential IP per account
- US/target geo IPs
- No datacenter IPs

---

## Reels vs Feed Posts

### Reels (Recommended)
- Better organic reach
- Algorithm favors video
- Easier to go viral
- Can repost TikTok content (after sanitization)

### Feed Posts
- Lower reach in 2026
- Good for brand consistency
- Carousel posts still perform well

---

## Cross-Platform Strategy

Post same content across:
1. TikTok (original)
2. Instagram Reels (sanitized version)
3. YouTube Shorts (sanitized version)
4. Facebook Reels (if applicable)

Each platform needs:
- Unique MD5 hash
- Slightly different caption
- Different posting time

---

## Tools Stack for IG Automation

### Recommended:
1. **GeeLark** - Cloud phones (~$5-10/device/mo)
2. **Static residential proxy** (~$5-15/IP/mo)
3. **video-sanitizer.py** - Unique MD5
4. **job-tracker.py** - Track what's posted where

### Optional:
- Later/Buffer for scheduling
- Notion for content calendar
- Airtable for tracking

---

## Risks & Considerations

1. **Shadowban** - IG is aggressive with detection
2. **Account linking** - Don't use same device/IP/payment
3. **Content violations** - AI content can be flagged
4. **Algorithm changes** - IG updates frequently

---

*Status: Research complete*
