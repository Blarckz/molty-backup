# Voice Translation + Lip Sync Pipeline — Production Build

**Created:** 2026-02-07
**Status:** 🟡 Starting
**Priority:** P1 (Petar explicit: "odma kreni u produkciju")

---

## Goal
Build a production-ready voice translation + lip sync pipeline that:
- Takes input video (30-60s)
- Translates speech to target language (FR, DE, ES, IT, PT)
- Clones original voice in target language
- Applies lip sync to match new audio
- Outputs dubbed video
- Cost target: **much less than $0.50/video** (current Replicate cost)

## Research Summary (Done)
Full doc: `docs/research/voice-lipsync-research-2026.md`

**Best options:**
1. **Perso AI PRO ($44/mo)** — all-in-one, test quality first
2. **Fish Audio + MuseTalk self-hosted** — $0.06/video at scale
3. **Self-hosted XTTS v2 + MuseTalk** — $0.01-0.03/video (needs GPU server)

## Plan

### Phase 1: Test Perso AI (TODAY)
- [ ] Sign up for Perso AI PRO ($44/mo)
- [ ] Test with 5 sample videos
- [ ] Compare quality vs current Replicate output
- [ ] If quality acceptable → use for production while building self-hosted

### Phase 2: Build Dashboard/Tool
- [ ] Create `scripts/voice-pipeline-v2.py` or extend existing `video-dub-gui.py`
- [ ] Support multiple providers: Perso AI, Fish Audio, ElevenLabs
- [ ] Batch processing (queue 100 videos)
- [ ] Progress tracking + output preview
- [ ] Language selector (FR, DE, ES, IT, PT)

### Phase 3: Self-Hosted Stack (when volume demands it)
- [ ] Rent GPU on Vast.ai (RTX 4090, ~$0.20/hr)
- [ ] Set up XTTS v2 for voice cloning + TTS
- [ ] Set up MuseTalk for lip sync
- [ ] Build API wrapper for the pipeline
- [ ] Connect to dashboard

## Current State
- Existing GUI: `scripts/video-dub-gui.py` (Fal.ai lipsync, working)
- Existing research: `docs/research/voice-lipsync-research-2026.md`
- Fal.ai cost: ~$0.53/video (too expensive at 100/day = $1,575/mo)

## Success Criteria
- [ ] Pipeline processes video end-to-end
- [ ] Cost < $0.10/video
- [ ] Quality acceptable for social media (7+/10)
- [ ] Batch processing works
- [ ] Dashboard for monitoring
