# Quick Start Checklist
**Date:** 2026-01-31
**Purpose:** Get from zero to posting in 48 hours

---

## Phase 1: Character Lock (2-4 hours)

### Step 1: Define Character
- [ ] Name: _______________
- [ ] Age: _______________
- [ ] Niche: Fitness / Lifestyle / Mix
- [ ] Personality: _______________

### Step 2: Create Hero Reference
1. Go to Higgsfield Nano Banana Pro
2. Generate 10 variations of base character
3. Pick THE ONE that becomes your standard
4. Save as `hero_reference.png`

### Step 3: Test Consistency
1. Generate 5 different poses with same face
2. Verify face/body stays consistent
3. If not consistent, adjust prompt and retry

**Deliverable:** One locked hero reference image

---

## Phase 2: First Content Batch (4-6 hours)

### Step 4: Find 3 Viral References
Sources to check:
- [ ] TikTok trending (your niche)
- [ ] Instagram Reels explore
- [ ] Competitor accounts

Save to: `videos/source/`

### Step 5: Extract Screenshots
```bash
python scripts/video-screenshot.py videos/source/video1.mp4 frames/1/ --count 8
python scripts/video-screenshot.py videos/source/video2.mp4 frames/2/ --count 8
python scripts/video-screenshot.py videos/source/video3.mp4 frames/3/ --count 8
```

### Step 6: Generate References
For each video's 8 screenshots:
1. Upload to Nano Banana Pro
2. Add your character
3. Generate
4. Save outputs

### Step 7: Select Best References
- [ ] Video 1: Best ref = ___
- [ ] Video 2: Best ref = ___
- [ ] Video 3: Best ref = ___

### Step 8: Kling Motion Control
1. Upload source video (motion)
2. Upload selected reference (character)
3. Generate
4. Download output

**Deliverable:** 3 AI character videos

---

## Phase 3: Account Setup (2-3 hours)

### Step 9: Prepare Phones
For each of 30 phones:
- [ ] Logged into IG accounts (3-5 per phone)
- [ ] Bios updated with character name
- [ ] Linktree link in bio
- [ ] Profile photo set (your character)

### Step 10: Set Up Linktree
1. Create Linktree account
2. Add OF link
3. Add any other links
4. Get link for bios

### Step 11: Tracking Spreadsheet
1. Create Google Sheet (use spec doc)
2. Add all accounts to registry
3. Share with VA

**Deliverable:** All accounts ready to post

---

## Phase 4: First Distribution (2-3 hours)

### Step 12: Sanitize Videos
```bash
python scripts/video-sanitizer.py video1.mp4 output/ --variations 50
python scripts/video-sanitizer.py video2.mp4 output/ --variations 50
python scripts/video-sanitizer.py video3.mp4 output/ --variations 50
```

**Output:** 150 unique video files

### Step 13: Distribute to Phones
- Copy videos to phones
- Assign: 50 variations per video
- Each account gets unique variation

### Step 14: Post!
- [ ] All accounts: Post video 1 (day 1)
- [ ] Update tracking spreadsheet
- [ ] Monitor for issues

**Deliverable:** First content live on 90-150 accounts

---

## Phase 5: Daily Operations (Ongoing)

### Daily (VA):
- [ ] Post scheduled content
- [ ] Respond to comments
- [ ] Update follower counts
- [ ] Report any bans/restrictions

### Weekly (Petar):
- [ ] Generate new content batch
- [ ] Review metrics
- [ ] Adjust strategy

### Monthly:
- [ ] Replace banned accounts
- [ ] Review OF conversion rate
- [ ] Plan next month

---

## Troubleshooting

### "Nano Banana Pro stuck in queue"
- Try off-peak hours (US late night)
- Premium subscription = faster queue

### "Face doesn't match reference"
- Use more specific prompts
- Include physical traits in every prompt
- Try different seed numbers

### "Account got restricted"
- Don't post for 24-48 hours
- Reduce posting frequency
- Check content for policy violations

### "Low engagement"
- Test different posting times
- Try different hook styles
- Check hashtag effectiveness

---

## Time Estimate

| Phase | Time | Who |
|-------|------|-----|
| Character Lock | 2-4h | Petar |
| First Content | 4-6h | Petar |
| Account Setup | 2-3h | VA |
| First Distribution | 2-3h | VA |
| **Total** | **10-16h** | |

**You could be live in 2 days.**

---

*Don't overthink. Start ugly. Iterate fast.*
