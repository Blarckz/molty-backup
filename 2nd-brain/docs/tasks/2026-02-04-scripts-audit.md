# Scripts Audit

**Started:** 2026-02-04 05:00 CET
**Goal:** Audit 40 scripts in ~/clawd/scripts - identify working vs stale
**Success Criteria:** Each script categorized as: Working | Needs Fix | Stale | Deprecated

## Categories

### 🟢 Working (tested, functional)
| Script | Purpose | Last Test | Notes |
|--------|---------|-----------|-------|
| video-sanitizer.py | Creates unique video variations for reposting | 2026-02-04 04:20 UTC | Creates varied but visually similar videos with unique hash for anti-dupe detection |
| video-screenshot.py | Extracts frames from videos for thumbnails/AI | 2026-02-04 04:25 UTC | Can extract evenly spaced or specific timestamps |
| process-video.sh | End-to-end video processing workflow | 2026-02-04 04:50 UTC | Guides through steps including manual Nano Banana Pro and Kling stages |
| workflow-status.sh | Reports status of video pipeline | 2026-02-04 05:05 UTC | Provides summary of videos at each stage in the workflow |
| transcribe-groq.sh | Transcribe audio via Groq API | 2026-02-05 04:40 UTC | Uses Groq's Whisper API - includes hardcoded API key |
| voice-dump.sh | Extracts action items from voice notes | 2026-02-05 04:45 UTC | Uses local 2nd-brain API at localhost:3000 |

### 🟡 Needs Fix (broken but useful)
| Script | Purpose | Issue | Fix Required |
|--------|---------|-------|--------------|
| batch-extract.sh | Batch extracts frames from multiple videos | Syntax error in file globbing | Fixed: replaced brace expansion with multiple patterns and added shopt -s nullglob |
| batch-sanitize.sh | Batch creates variations of videos | Syntax error in file globbing | Fixed: added shopt -s nullglob and removed 2>/dev/null |
| batch-workflow.sh | End-to-end batch processing workflow | File globbing and script path issues | Fixed: replaced brace expansion, added shopt -s nullglob, and fixed script path |
| transcribe-audio.sh | Transcribe audio using Whisper | Missing venv setup | Create proper Python venv with Whisper installed |
| transcribe-faster.py | Faster transcription with faster-whisper | Missing dependency | Install faster-whisper in Python venv |

### 🔴 Stale (outdated, superseded)
| Script | Superseded By | Reason |
|--------|---------------|--------|
| - | - | - |

### ⚫ Deprecated (remove candidate)
| Script | Reason |
|--------|--------|
| - | - |

## Testing Log

### Batch 1: Video/Media Processing
- [x] video-sanitizer.py
- [x] video-screenshot.py
- [x] batch-extract.sh
- [x] batch-sanitize.sh
- [x] process-video.sh
- [x] batch-workflow.sh
- [x] workflow-status.sh

### Batch 2: Transcription
- [x] transcribe-audio.sh
- [x] transcribe-faster.py
- [x] transcribe-groq.sh
- [x] voice-dump.sh

### Batch 3: IG Tracking
- [ ] ig-tracker.py
- [ ] ig-tracker-v2.py
- [ ] ig-tracker-login.py
- [ ] ig-tracker-login-v2.py
- [ ] ig-check-challenge.py
- [ ] ig-ops.py
- [ ] ig-posting-times.py

### Batch 4: Content Generation
- [ ] content-ideas.py
- [ ] content-ideas-generator.py
- [ ] caption-generator.py
- [ ] hashtag-generator.py
- [ ] hashtag-rotator.py
- [ ] schedule-generator.py

### Batch 5: Analytics
- [ ] analytics.py
- [ ] account-health.py
- [ ] content-audit.py
- [ ] dashboard.py
- [ ] engagement-calc.py
- [ ] posting-schedule.py
- [ ] revenue-projection.py

### Batch 6: Research
- [ ] subreddit-finder.py
- [ ] youtube-research.py
- [ ] youtube-transcript.py

### Batch 7: Automation/Ops
- [ ] phone-farm-bulk.sh
- [ ] phone-farm-health.py
- [ ] job-tracker.py
- [ ] morning-brief.py
- [ ] daily-summary.sh
- [ ] auto-backup.sh

---

## Progress

### 2026-02-04 04:20 UTC
- Created test video file using ffmpeg
- Tested video-sanitizer.py - works as expected
- Script creates video variations with different hash values while maintaining visual similarity
- Categorized as Working

### 2026-02-04 04:25 UTC
- Tested video-screenshot.py - works as expected
- Successfully extracted 3 frames from test video 
- Can extract frames at evenly distributed times or specific timestamps
- Categorized as Working

### 2026-02-04 04:35 UTC
- Tested batch-extract.sh - found syntax error in file globbing
- Fixed the script by replacing brace expansion with multiple patterns and adding shopt -s nullglob
- After fix, script successfully processed test video
- Categorized as "Needs Fix" with the fix implemented

### 2026-02-04 04:45 UTC
- Tested batch-sanitize.sh - found similar syntax error in file globbing
- Fixed the script by adding shopt -s nullglob and removing 2>/dev/null
- After fix, script successfully created 2 variations of the test video
- Categorized as "Needs Fix" with the fix implemented

### 2026-02-04 04:50 UTC
- Tested process-video.sh - successfully extracted frames from test video
- Script is designed to include manual steps with Nano Banana Pro and Kling
- Correctly generates the directory structure and guides user through workflow
- Categorized as Working

### 2026-02-04 05:00 UTC
- Tested batch-workflow.sh - found syntax error in file globbing and script path issues
- Fixed brace expansion with multiple patterns, added shopt -s nullglob, and fixed script path
- After fixes, script successfully processed test video and created job manifest
- Categorized as "Needs Fix" with the fixes implemented

### 2026-02-04 05:05 UTC
- Tested workflow-status.sh - works without modifications
- Successfully shows counts of videos at each stage in the pipeline
- Identifies bottlenecks and next actions to take
- Categorized as Working

### 2026-02-05 04:30 UTC
- Tested transcribe-audio.sh - found issue with venv setup
- Script relies on a Python virtual environment that's not properly set up
- Attempted to modify to use system Python but restricted by externally managed environment
- Categorized as "Needs Fix" - requires proper venv setup with Whisper installed

### 2026-02-05 04:35 UTC
- Reviewed transcribe-faster.py - uses faster-whisper library
- Package not installed in system Python
- Similar issue to transcribe-audio.sh - needs proper venv setup
- Categorized as "Needs Fix" - requires faster-whisper installation

### 2026-02-05 04:40 UTC
- Tested transcribe-groq.sh with test audio
- Script successfully connected to Groq API using embedded API key
- Script includes auto-conversion from ogg to mp3 using ffmpeg
- Categorized as Working

### 2026-02-05 04:45 UTC
- Tested voice-dump.sh - confirmed local API is running
- API accepts audio files and extracts action items and summaries
- Works with the 2nd-brain server running at localhost:3000
- Categorized as Working
