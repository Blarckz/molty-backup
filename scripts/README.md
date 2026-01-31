# Scripts Directory

Utility scripts for video workflow automation.

## Video Workflow

### video-screenshot.py
Extract frames from videos for Nano Banana Pro reference generation.
```bash
python scripts/video-screenshot.py input.mp4 output_dir/ --count 8
```

### video-sanitizer.py
Create unique MD5 hashes for mass posting (avoid duplicate detection).
```bash
python scripts/video-sanitizer.py input.mp4 output.mp4
python scripts/video-sanitizer.py input.mp4 output_dir/ --variations 5
```

### batch-workflow.sh
Process multiple source videos at once.
```bash
./scripts/batch-workflow.sh videos/source/ videos/output/
```

### job-tracker.py
CLI tool for VA to manage video workflow jobs.
```bash
python scripts/job-tracker.py list           # List all jobs
python scripts/job-tracker.py add "Job name" # Add new job  
python scripts/job-tracker.py status <id> generating-refs
python scripts/job-tracker.py done <id>      # Mark complete
```

## Transcription

### transcribe-groq.sh
Transcribe audio using Groq Whisper API (fast, accurate).
```bash
./scripts/transcribe-groq.sh audio.ogg
```

### transcribe-faster.py
Local transcription using faster-whisper (offline).
```bash
python scripts/transcribe-faster.py audio.ogg small hr
```

### transcribe-audio.sh
Legacy transcription script.

## Other

### voice-dump.sh
Voice dump utility.

### auto-backup.sh
Automatic backup script.

---

## Environment Requirements

- Python 3.10+
- ffmpeg (for video processing)
- GROQ_API_KEY in environment (for transcribe-groq.sh)

## Directory Structure

After running batch-workflow:
```
videos/
├── source/     # Original videos to copy
├── frames/     # Extracted screenshots  
├── references/ # Nano Banana Pro outputs
├── selected/   # Best picks (after review)
├── kling/      # Motion control outputs
└── final/      # Sanitized, ready to post
```
