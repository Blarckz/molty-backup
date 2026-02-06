# Video Dubbing Pipeline Upgrade

**Created:** 2026-02-05 23:00 UTC
**Status:** In Progress
**Goal:** Make video dubbing 20x better - fix robotic voice, find cheaper lipsync options

## Success Criteria
- Voice output sounds natural, not robotic
- Cost per video reduced (currently ~$0.50-0.60)
- Multiple lipsync options with quality/cost tradeoffs
- Updated video-dub-gui.py with improvements

## Current Stack
- **Transcription:** Groq Whisper (FREE)
- **Translation:** Groq LLaMA (FREE)
- **Voice:** ElevenLabs (~$0.05/video)
- **Lipsync:** Replicate sync/lipsync-2 (~$0.50/video)

## Research Areas

### 1. Lipsync Alternatives
- [ ] Sync Labs (current - lipsync-2)
- [ ] Heygen (Petar mentioned)
- [ ] Wav2Lip (open source)
- [ ] Hedra
- [ ] SadTalker
- [ ] Video Retalking
- [ ] MuseTalk

### 2. Voice Quality Issues
- [ ] Why ElevenLabs sounds robotic
- [ ] Stability/similarity/style settings optimization
- [ ] Alternative TTS providers
- [ ] Voice cloning quality improvements
- [ ] Prosody and emotion preservation

### 3. Cost Optimization
- [ ] Compare all lipsync costs
- [ ] Open source alternatives that run locally
- [ ] Batch processing discounts

## Attempts Log

### Attempt 1: Research lipsync alternatives
**Time:** 23:00 UTC
**Approach:** Web search for current lipsync options 2026
**Result:** SUCCESS - comprehensive list compiled

## Research Findings

### Lipsync Options Comparison

| Tool | Cost | Quality | Speed | Notes |
|------|------|---------|-------|-------|
| **Sync Labs (lipsync-2)** | ~$0.50/video | Good | 1-2 min | Current in our pipeline |
| **A2E.ai** | 90% cheaper than Heygen | Good | Fast | Claims same quality as Heygen |
| **HeyGen** | $29-89/mo | Excellent (v3) | 1-3 min | Best for avatars, 40+ languages |
| **Kling AI** | $49-499/mo | Excellent | 30s/10s video | Best for dubbing |
| **Wav2Lip** | FREE (local) | Limited 96x96 | Fast | Needs GPU, open source |
| **Pika** | $8/mo unlimited | Medium | Fast | Unlimited lipsync on cheap tier! |
| **Hedra** | FREE tier exists | Good | 5-10s free | Good for testing |
| **Runway** | $15-95/mo | Pro-grade 4K | 1-2 min | Best controls |

**WINNER FOR COST:** Pika at $8/mo for unlimited lipsyncs
**WINNER FOR QUALITY:** Kling AI or HeyGen v3
**BEST FREE:** Hedra or Wav2Lip (if GPU available)

### Voice Quality - Why It Sounds Robotic

**Root Cause:** ElevenLabs settings wrong!
- **High stability = monotone/robotic**
- **Low stability (0.30-0.50) = natural, varied intonation**

**Optimal Settings:**
- Stability: 0.30-0.40 (NOT high!)
- Similarity: 0.75-0.85
- Style: 0.50-0.70
- Speaker Boost: ON

**Alternative TTS (if ElevenLabs still robotic):**
1. **VibeVoice Large** (Microsoft, open source) - claimed "most natural" by LocalLLaMA community
   - Clone any voice with 10-60 sec sample
   - Multi-speaker support
   - FREE, runs locally with GPU
2. **Chatterbox** - open source, sounds like ElevenLabs
3. **Fish Audio** - another open option
4. **CosyVoice3** - mentioned as excellent

### Cost Optimization Summary

**Current stack cost:** ~$0.55/video
- Groq transcribe: FREE
- Groq translate: FREE
- ElevenLabs TTS: ~$0.05
- Sync Labs lipsync: ~$0.50

**Optimized options:**
1. **Switch to Pika ($8/mo unlimited):** $0.05/video at 160 videos/mo = break-even at 16 videos
2. **Switch to A2E:** ~$0.05 lipsync + $0.05 voice = ~$0.10/video (80% savings)
3. **Local stack (GPU required):** VibeVoice + Wav2Lip = $0/video (FREE)

## Implementation Plan

1. [x] Fix ElevenLabs settings in video-dub-gui.py (stability LOW, not high)
2. [ ] Add Pika as lipsync option (best value at $8/mo unlimited)
3. [ ] Add A2E as lipsync option (cheaper per-video)
4. [ ] Test VibeVoice for better voice quality
5. [ ] Add Hedra free tier as option

