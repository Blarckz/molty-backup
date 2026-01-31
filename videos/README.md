# Video Workflow Directory

## Structure

```
videos/
├── source/      # Original videos to recreate (download viral content here)
├── frames/      # Screenshots extracted from source videos
├── references/  # Nano Banana Pro generated references
├── selected/    # Best references after review
├── kling/       # Kling Motion Control outputs
└── final/       # Sanitized versions ready to post
```

## Workflow

### Step 1: Source
Download viral videos to recreate:
```bash
# Save to videos/source/
yt-dlp "https://tiktok.com/..." -o "source/$(date +%Y%m%d)_description.mp4"
```

### Step 2: Extract Frames
```bash
python ../scripts/video-screenshot.py source/video.mp4 frames/video/ --count 8
```

### Step 3: Generate References (Manual in Higgsfield)
1. Upload frames to higgsfield.ai/edit?model=nano_banana_pro_inpaint
2. Add your character
3. Save outputs to references/

### Step 4: Select Best
Move best reference for each video to selected/

### Step 5: Kling Motion Control (Manual in Higgsfield)
1. Go to higgsfield.ai/create/motion-control
2. Upload source video (motion)
3. Upload selected reference (character)
4. Save output to kling/

### Step 6: Sanitize for Distribution
```bash
python ../scripts/video-sanitizer.py kling/video.mp4 final/ --variations 50
```

## Naming Convention

- Source: `YYYYMMDD_niche_description.mp4`
- Frames: `{source_name}_frame_01.jpg` to `_08.jpg`
- References: `{source_name}_ref_01.png` to `_08.png`
- Selected: `{source_name}_selected.png`
- Kling: `{source_name}_kling.mp4`
- Final: `{source_name}_v1.mp4` to `_v50.mp4`
