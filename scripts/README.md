# Scripts Directory

Production-ready scripts for video workflow and IG operations automation.

## 🎮 Master Control

### ig-ops.py
Unified CLI for all IG operations:
```bash
python ig-ops.py status      # Full system status
python ig-ops.py devices     # Phone farm health
python ig-ops.py schedule    # Today's posting schedule
python ig-ops.py hashtags    # Generate hashtag sets
python ig-ops.py ideas       # Generate content ideas
python ig-ops.py daily       # Full daily prep
python ig-ops.py report      # Daily activity report
```

---

## 📱 Phone Farm Management

### phone-farm-health.py
Check health of all connected Android devices:
```bash
python phone-farm-health.py              # Quick status
python phone-farm-health.py --watch      # Continuous monitoring
python phone-farm-health.py --json       # JSON output
```

### phone-farm-bulk.sh
Bulk ADB operations on all devices:
```bash
./phone-farm-bulk.sh list                # List devices
./phone-farm-bulk.sh reboot              # Reboot all
./phone-farm-bulk.sh install app.apk     # Install on all
./phone-farm-bulk.sh clear com.instagram.android  # Clear cache
./phone-farm-bulk.sh screenshot          # Take screenshots
./phone-farm-bulk.sh wifi                # Check WiFi
```

---

## 📅 Posting & Scheduling

### ig-posting-times.py
Generate staggered posting schedules:
```bash
python ig-posting-times.py --accounts 30 --posts-per-day 2
python ig-posting-times.py --days 7 --export schedule.csv
```

### hashtag-rotator.py
Generate unique hashtag sets per account:
```bash
python hashtag-rotator.py --niche fitness --sets 30
python hashtag-rotator.py --file custom.txt --sets 50
```

---

## 💡 Content Generation

### content-ideas-generator.py
Generate content hooks and ideas:
```bash
python content-ideas-generator.py --niche fitness --count 10
python content-ideas-generator.py --week           # Weekly calendar
python content-ideas-generator.py --trending       # Trending formats
```

### caption-generator.py
Generate captions with CTAs:
```bash
python caption-generator.py --niche fitness --style motivational
python caption-generator.py --cta save --bulk 10
```

Styles: motivational, educational, relatable, question, storytelling
CTAs: save, share, comment, follow, link

---

## 🎬 Video Workflow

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

### process-video.sh
Full guided workflow for single video:
```bash
./process-video.sh videos/source/video.mp4 50
```

---

## 📊 Analytics & Monitoring

### dashboard.py
Quick system status overview:
```bash
python dashboard.py
```

### analytics.py
Content performance analytics:
```bash
python analytics.py
```

### engagement-calc.py
Calculate engagement rates:
```bash
python engagement-calc.py --followers 1000 --likes 50 --comments 10
```

---

## 🛠️ Utilities

### job-tracker.py
Track video processing jobs:
```bash
python job-tracker.py list
python job-tracker.py add "New video job"
```

### transcribe-groq.sh
Transcribe audio using Groq API:
```bash
./transcribe-groq.sh audio.mp3
```

### voice-dump.sh
Quick voice memo transcription:
```bash
./voice-dump.sh recording.m4a
```

---

## Requirements
- Python 3.8+
- ffmpeg / ffprobe
- adb (for phone farm scripts)

## Quick Reference

| Task | Command |
|------|---------|
| Full daily prep | `python ig-ops.py daily` |
| Device health | `python phone-farm-health.py` |
| Posting schedule | `python ig-posting-times.py` |
| Hashtag sets | `python hashtag-rotator.py` |
| Content ideas | `python content-ideas-generator.py` |
| Captions | `python caption-generator.py` |
| System status | `python dashboard.py` |

## Directory Structure
```
scripts/
├── ig-ops.py              # Master control
├── phone-farm-health.py   # Device health
├── phone-farm-bulk.sh     # Bulk ADB ops
├── ig-posting-times.py    # Scheduling
├── hashtag-rotator.py     # Hashtags
├── content-ideas-generator.py  # Ideas
├── caption-generator.py   # Captions
├── video-sanitizer.py     # Video processing
├── dashboard.py           # Status
└── ...                    # Other utilities
```
