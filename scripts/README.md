# Scripts Directory

Production-ready scripts for video workflow automation.

## Quick Start

### 1. Add source videos
```bash
# Download viral content to recreate
cp your_video.mp4 ~/clawd/videos/source/
```

### 2. Extract frames (automated)
```bash
./batch-extract.sh
# Creates 8 frames per video in videos/frames/
```

### 3. Generate references (manual - Higgsfield)
- Go to higgsfield.ai/edit?model=nano_banana_pro_inpaint
- Upload frames, add your character
- Save to videos/references/

### 4. Select best references (manual)
- Review and move best to videos/selected/

### 5. Run Kling Motion Control (manual - Higgsfield)
- Go to higgsfield.ai/create/motion-control
- Upload source + selected reference
- Save to videos/kling/

### 6. Sanitize for distribution (automated)
```bash
./batch-sanitize.sh 50
# Creates 50 unique variations per video
# Output: videos/final/
```

## Individual Scripts

### video-sanitizer.py
Create unique MD5 hashes for mass posting:
```bash
python video-sanitizer.py input.mp4 output/ --variations 50
```

### video-screenshot.py
Extract frames for reference generation:
```bash
python video-screenshot.py input.mp4 frames/ --count 8
```

### job-tracker.py
Track video processing jobs:
```bash
python job-tracker.py list
python job-tracker.py add "New video job"
python job-tracker.py status job-123 "processing"
```

### process-video.sh
Full guided workflow for single video:
```bash
./process-video.sh videos/source/video.mp4 50
```

### batch-extract.sh
Extract frames from all source videos:
```bash
./batch-extract.sh
```

### batch-sanitize.sh
Sanitize all Kling outputs:
```bash
./batch-sanitize.sh 50  # 50 variations each
```

## Requirements
- Python 3.8+
- ffmpeg
- ffprobe

## Output
Final sanitized videos land in `videos/final/[video_name]/`
Each file has unique MD5 hash, ready for different accounts.
