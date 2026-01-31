# Clawd Workspace - AI Influencer Marketing System

## Overview

Complete infrastructure for AI influencer marketing operations:
- Video generation pipeline (Higgsfield + Kling)
- Mass posting system (30 phones, 90-150 accounts)
- Content automation tools
- Tracking & analytics

## Quick Start

```bash
# Check system status
./scripts/daily-summary.sh

# See workflow status
./scripts/workflow-status.sh

# Generate content ideas
python scripts/content-ideas.py 5

# Generate captions
python scripts/caption-generator.py fitness
```

## Directory Structure

```
clawd/
├── scripts/           # 20 automation tools
│   ├── video-sanitizer.py    # Create unique MD5s
│   ├── video-screenshot.py   # Extract frames
│   ├── batch-extract.sh      # Batch frame extraction
│   ├── batch-sanitize.sh     # Batch sanitization
│   ├── workflow-status.sh    # Pipeline status
│   ├── daily-summary.sh      # Full daily report
│   ├── analytics.py          # Pipeline analytics
│   ├── content-ideas.py      # Idea generator
│   ├── caption-generator.py  # Captions + hashtags
│   ├── posting-schedule.py   # Schedule generator
│   └── job-tracker.py        # Job management
│
├── videos/            # Video workflow
│   ├── source/        # Viral videos to recreate
│   ├── frames/        # Extracted screenshots
│   ├── references/    # Nano Banana Pro outputs
│   ├── selected/      # Best references
│   ├── kling/         # Motion Control outputs
│   └── final/         # Sanitized, ready to post
│
├── 2nd-brain/         # Dashboard & docs
│   ├── app/           # Next.js dashboard
│   │   └── video-pipeline/  # Pipeline UI
│   ├── docs/          # All documentation
│   │   ├── research/        # 10 research docs
│   │   ├── business-plans/  # 10 strategy docs
│   │   └── workflows/       # SOPs
│   └── content/       # Data files
│
└── memory/            # Session memory
```

## Video Pipeline Workflow

1. **Add source** → `videos/source/`
2. **Extract frames** → `./scripts/batch-extract.sh`
3. **Generate refs** → Higgsfield Nano Banana Pro (manual)
4. **Select best** → Move to `videos/selected/`
5. **Kling Motion** → Higgsfield Motion Control (manual)
6. **Sanitize** → `./scripts/batch-sanitize.sh 50`
7. **Distribute** → VA posts to accounts

## Key Tools

| Tool | Purpose |
|------|---------|
| `video-sanitizer.py` | Unique MD5 for mass posting |
| `caption-generator.py` | Ready captions + hashtags |
| `content-ideas.py` | Random content ideas |
| `daily-summary.sh` | Full status report |
| `job-tracker.py` | Track video jobs |

## Documentation

- **Research:** AI tools, algorithms, case studies
- **Business Plans:** Strategies, checklists, templates
- **Workflows:** SOPs, calendars, tracking specs

Access via: http://localhost:3000/docs

## Stats

- 20 automation scripts
- 10 research documents
- 10 business plan documents
- Video pipeline dashboard
- Job tracking system

---

*Built by Molty for Petar's AI influencer operation*
