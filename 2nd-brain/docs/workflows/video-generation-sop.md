# Video Generation SOP

> **TL;DR:** Source video → extract frames → Nano Banana Pro for character → select best ref → Kling Motion Control → sanitize → distribute.

**Version:** 1.0
**Updated:** 2026-01-31

---

## Prerequisites

- [ ] Higgsfield Premium subscription
- [ ] Source videos to recreate
- [ ] Character reference image
- [ ] ffmpeg installed

---

## Step 1: Source Video Selection

1. Find viral/trending video to recreate
2. Download (`yt-dlp` or similar)
3. Save to `videos/source/`

**Naming:** `YYYYMMDD_category_description.mp4`
Example: `20260131_fitness_gym_motivation.mp4`

---

## Step 2: Screenshot Extraction

Extract 8 reference frames:
```
python scripts/video-screenshot.py videos/source/video.mp4 videos/frames/ --count 8
```

Output: `videos/frames/video_frame_01.jpg` through `..._08.jpg`

---

## Step 3: Nano Banana Pro Generation

For each screenshot:
1. Go to `higgsfield.ai/edit?model=nano_banana_pro_inpaint`
2. Upload screenshot
3. Upload character reference
4. Generate image
5. Repeat for all 8

Queue time: 5-10 min per image (free tier)

---

## Step 4: Reference Selection

Human review:
1. Display all 8 refs in dashboard
2. Select best reference
3. Mark in job queue

**Criteria:**
- Face/body position matches original
- No artifacts or distortions
- Character consistent with other content

---

## Step 5: Kling Motion Control

1. Go to `higgsfield.ai/create/motion-control`
2. Upload source video (for motion)
3. Upload selected reference image
4. Configure settings
5. Generate

Processing time varies by length.

---

## Step 6: Post-Processing

1. Download output video
2. Run sanitizer:
   ```
   python scripts/video-sanitizer.py output.mp4 final/ --variations 5
   ```
3. Add overlays/text if needed
4. Ready for posting

---

## Step 7: Distribution

1. Each variation → different account
2. Stagger posting times
3. Unique captions per post

---

## Batch Processing (70+ Videos)

**Phase 1: Extraction (5 min)**
Script extracts screenshots from all source videos

**Phase 2: Generation (Overnight)**
70 videos × 8 refs = 560 generations

**Phase 3: Selection (35 min)**
~30 sec per video for human review

**Phase 4: Kling (Queued)**
70 videos through motion control

**Phase 5: Distribution**
Sanitize + distribute to posting queue

---

## Troubleshooting

**"IN QUEUE" for hours**
- Try off-peak hours (late night US)
- Premium = priority queue

**Generation quality poor**
- Try different frame
- Use higher quality source

**Kling motion doesn't match**
- Reference pose must match source closely
- Simpler motions work better

---

## Scripts

**video-screenshot.py** — Extract frames from video
**video-sanitizer.py** — Create unique MD5 variations
**transcribe-groq.sh** — Transcribe audio

---

## File Organization

```
videos/
├── source/      # Original videos
├── frames/      # Extracted screenshots
├── references/  # Nano Banana outputs
├── selected/    # Best refs (post-selection)
├── kling/       # Motion Control outputs
└── final/       # Sanitized, ready to post
```
