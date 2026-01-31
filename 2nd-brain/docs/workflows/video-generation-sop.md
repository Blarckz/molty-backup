# Video Generation SOP (Standard Operating Procedure)
**Version:** 1.0
**Last Updated:** 2026-01-31

---

## Overview

This document outlines the step-by-step process for generating AI videos using Higgsfield + Nano Banana Pro + Kling Motion Control.

---

## Prerequisites

- [ ] Higgsfield Premium subscription active
- [ ] Access to source videos (to copy/remix)
- [ ] Character reference image (your AI influencer)
- [ ] ffmpeg installed (for video processing)

---

## Workflow Steps

### Step 1: Source Video Selection

1. Find viral/trending video to recreate
2. Download the video (use `yt-dlp` or similar)
3. Save to `videos/source/` folder with descriptive name

**Naming convention:** `YYYYMMDD_category_description.mp4`
Example: `20260131_fitness_gym_motivation.mp4`

---

### Step 2: Screenshot Extraction

Use the screenshot script to extract 8 reference frames:

```bash
python scripts/video-screenshot.py videos/source/video.mp4 videos/frames/ --count 8
```

This creates 8 evenly distributed frames from the video.

**Output:** `videos/frames/video_frame_01.jpg` through `..._08.jpg`

---

### Step 3: Nano Banana Pro Generation

For each screenshot, generate your AI character in that pose:

1. Go to Higgsfield: `higgsfield.ai/edit?model=nano_banana_pro_inpaint`
2. Upload the screenshot
3. Upload your character reference
4. Generate image
5. Repeat for all 8 screenshots

**Queue time:** 5-10 minutes per image (free tier)

**Output:** 8 reference images per source video

---

### Step 4: Reference Selection (Human Review)

Present all 8 references to Petar for selection:

1. Display in Video Pipeline dashboard
2. Petar selects the best reference
3. Mark selected in job queue

**Quick review criteria:**
- Face/body position matches original
- No artifacts or distortions
- Character looks consistent with other content

---

### Step 5: Kling Motion Control

Once reference is selected:

1. Go to Higgsfield: `higgsfield.ai/create/motion-control`
2. Upload source video (for motion)
3. Upload selected reference image
4. Configure settings
5. Generate

**Processing time:** Varies by video length

---

### Step 6: Post-Processing

After Kling generation completes:

1. Download output video
2. Run sanitizer for unique MD5:
   ```bash
   python scripts/video-sanitizer.py output.mp4 final/ --variations 5
   ```
3. Add any overlays/text if needed
4. Ready for posting

---

### Step 7: Distribution

Use mass posting system (see mass-posting-tiktok-2025.md):

1. Each variation goes to different account
2. Stagger posting times
3. Unique captions per post

---

## Batch Processing (70+ Videos)

For large batches:

1. **Phase 1 - Extraction (Automated)**
   - Script extracts screenshots from all source videos
   - ~5 min per batch of 70

2. **Phase 2 - Generation (Queued)**
   - 70 videos × 8 refs = 560 generations
   - Queue overnight if needed

3. **Phase 3 - Selection (Human)**
   - Petar reviews in dashboard
   - Quick selection: ~30 sec per video
   - Total: ~35 min for 70 videos

4. **Phase 4 - Kling (Queued)**
   - 70 videos through motion control
   - Parallel processing if subscription allows

5. **Phase 5 - Distribution**
   - Sanitize all outputs
   - Distribute to posting queue

---

## Troubleshooting

### "IN QUEUE" for hours
- Free tier has limited slots
- Try off-peak hours (late night US time)
- Consider Premium for priority queue

### Generation quality poor
- Try different screenshot (earlier/later frame)
- Adjust reference image prompt
- Use higher quality source video

### Kling motion doesn't match
- Ensure reference pose closely matches source
- Try different motion control settings
- Sometimes simpler motions work better

---

## Scripts Reference

| Script | Purpose |
|--------|---------|
| `video-screenshot.py` | Extract frames from video |
| `video-sanitizer.py` | Create unique MD5 variations |
| `transcribe-groq.sh` | Transcribe audio (Groq API) |

---

## File Organization

```
videos/
├── source/          # Original videos to recreate
├── frames/          # Extracted screenshots
├── references/      # Nano Banana Pro outputs
├── selected/        # Best references (post-selection)
├── kling/           # Kling Motion Control outputs
└── final/           # Sanitized, ready to post
```

---

## Metrics to Track

- Videos processed per day
- Average generation time
- Selection success rate (first pick vs regenerate)
- Final output quality rating

---

*This SOP will be updated as the workflow improves.*
