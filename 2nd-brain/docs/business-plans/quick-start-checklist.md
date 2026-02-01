# Quick Start Checklist

> **TL;DR:** Zero to posting in 48 hours. 5 phases, 10-16 hours total work.

**Updated:** 2026-01-31

---

## Phase 1: Character Lock (2-4 hours)

**Step 1 — Define Character**
- Name: _______________
- Age: _______________
- Niche: Fitness / Lifestyle / Mix
- Personality: _______________

**Step 2 — Create Hero Reference**
1. Go to Nano Banana Pro
2. Generate 10 variations of base character
3. Pick THE ONE that becomes your standard
4. Save as `hero_reference.png`

**Step 3 — Test Consistency**
1. Generate 5 different poses with same face
2. Verify face/body stays consistent
3. If not consistent, adjust prompt and retry

✅ **Deliverable:** One locked hero reference image

---

## Phase 2: First Content Batch (4-6 hours)

**Step 4 — Find 3 Viral References**

Check these sources:
- TikTok trending (your niche)
- Instagram Reels explore
- Competitor accounts

Save to: `videos/source/`

**Step 5 — Extract Screenshots**
```
python scripts/video-screenshot.py videos/source/video1.mp4 frames/1/ --count 8
```
Repeat for all 3 videos.

**Step 6 — Generate References**

For each video's 8 screenshots:
1. Upload to Nano Banana Pro
2. Add your character
3. Generate
4. Save outputs

**Step 7 — Kling Motion Control**
1. Upload source video (motion)
2. Upload selected reference (character)
3. Generate
4. Download output

✅ **Deliverable:** 3 AI character videos

---

## Phase 3: Account Setup (2-3 hours)

**Step 8 — Prepare Phones**

For each of 30 phones:
- Logged into IG accounts (3-5 per phone)
- Bios updated with character name
- Linktree link in bio
- Profile photo set (your character)

**Step 9 — Set Up Linktree**
1. Create Linktree account
2. Add OF link
3. Get link for all bios

**Step 10 — Tracking Spreadsheet**
1. Create Google Sheet
2. Add all accounts
3. Share with VA

✅ **Deliverable:** All accounts ready to post

---

## Phase 4: First Distribution (2-3 hours)

**Step 11 — Sanitize Videos**
```
python scripts/video-sanitizer.py video1.mp4 output/ --variations 50
```
Run for all 3 videos → 150 unique files

**Step 12 — Distribute to Phones**
- Copy videos to phones
- Each account gets unique variation

**Step 13 — Post!**
- All accounts: Post video 1
- Update tracking spreadsheet
- Monitor for issues

✅ **Deliverable:** First content live on 90-150 accounts

---

## Phase 5: Daily Operations

**Daily (VA)**
- Post scheduled content
- Respond to comments
- Update follower counts
- Report bans/restrictions

**Weekly (Petar)**
- Generate new content batch
- Review metrics
- Adjust strategy

**Monthly**
- Replace banned accounts
- Review OF conversion rate

---

## Time Estimate

- Character Lock: 2-4h (Petar)
- First Content: 4-6h (Petar)
- Account Setup: 2-3h (VA)
- First Distribution: 2-3h (VA)
- **Total: 10-16 hours**

**You could be live in 2 days.**

---

## Troubleshooting

**Nano Banana stuck in queue?**
Try off-peak hours (US late night). Premium = faster.

**Face doesn't match reference?**
Use more specific prompts. Include physical traits. Try different seeds.

**Account got restricted?**
Don't post for 24-48h. Reduce frequency. Check content for violations.

**Low engagement?**
Test different posting times. Try different hooks. Check hashtags.

---

*Don't overthink. Start ugly. Iterate fast.*
