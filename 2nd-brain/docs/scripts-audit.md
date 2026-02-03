# Scripts Audit

**Location:** `/home/petar/clawd/scripts/`
**Total:** 40 scripts
**Last audit:** 2026-02-03

## Categories

### Instagram Operations
| Script | Purpose | Status |
|--------|---------|--------|
| ig-ops.py | Main IG operations | ⚠️ Check |
| ig-tracker.py | Account tracking | ✅ Active |
| ig-tracker-v2.py | Updated tracker | ✅ Active |
| ig-tracker-login.py | Login helper | ⚠️ Session issues |
| ig-tracker-login-v2.py | Updated login | ⚠️ Check |
| ig-check-challenge.py | Challenge detection | ⚠️ Check |
| ig-posting-times.py | Best posting times | ✅ Active |

### Content Creation
| Script | Purpose | Status |
|--------|---------|--------|
| caption-generator.py | Generate captions | ✅ Active |
| content-ideas-generator.py | Generate content ideas | ✅ Active |
| content-ideas.py | Simpler idea gen | ⚠️ Duplicate? |
| hashtag-generator.py | Generate hashtags | ✅ Active |
| hashtag-rotator.py | Rotate hashtags | ✅ Active |

### Video Processing
| Script | Purpose | Status |
|--------|---------|--------|
| process-video.sh | Video processing | ✅ Active |
| video-sanitizer.py | Remove metadata | ✅ Active |
| video-screenshot.py | Extract frames | ✅ Active |
| batch-extract.sh | Batch frame extraction | ✅ Active |
| batch-sanitize.sh | Batch sanitization | ✅ Active |
| batch-workflow.sh | Full batch pipeline | ✅ Active |

### Transcription
| Script | Purpose | Status |
|--------|---------|--------|
| transcribe-audio.sh | Basic transcription | ✅ Active |
| transcribe-faster.py | Faster-whisper | ✅ Active |
| transcribe-groq.sh | Groq API transcription | ✅ Active |
| voice-dump.sh | Voice note transcription | ✅ Active |

### Analytics & Tracking
| Script | Purpose | Status |
|--------|---------|--------|
| analytics.py | General analytics | ⚠️ Check |
| account-health.py | Account health check | ✅ Active |
| content-audit.py | Content audit | ⚠️ Check |
| engagement-calc.py | Engagement calculator | ✅ Active |
| job-tracker.py | Job tracking | ⚠️ Higgsfield? |
| revenue-projection.py | Revenue projections | ⚠️ Check |

### Scheduling
| Script | Purpose | Status |
|--------|---------|--------|
| posting-schedule.py | Post scheduling | ⚠️ Check |
| schedule-generator.py | Generate schedules | ⚠️ Check |

### Phone Farm
| Script | Purpose | Status |
|--------|---------|--------|
| phone-farm-bulk.sh | Bulk phone ops | ⚠️ Check |
| phone-farm-health.py | Phone health check | ✅ Active |

### Research
| Script | Purpose | Status |
|--------|---------|--------|
| subreddit-finder.py | Find subreddits | ✅ Active |
| youtube-research.py | YouTube research | ⚠️ Check |
| youtube-transcript.py | Get YT transcripts | ✅ Active |

### System
| Script | Purpose | Status |
|--------|---------|--------|
| auto-backup.sh | Auto backup | ✅ Active |
| daily-summary.sh | Daily summary | ⚠️ Check |
| dashboard.py | Dashboard | ⚠️ Replaced by 2nd-brain? |
| morning-brief.py | Morning brief | ⚠️ Check |
| workflow-status.sh | Workflow status | ⚠️ Check |

## Summary

- **✅ Active (likely working):** ~20 scripts
- **⚠️ Need checking:** ~20 scripts
- **Potential duplicates:** content-ideas.py vs content-ideas-generator.py

## Recommended Actions

1. Test each ⚠️ script to verify it works
2. Remove/archive duplicates
3. Consolidate dashboard.py if 2nd-brain replaces it
4. Document required env vars for each script
