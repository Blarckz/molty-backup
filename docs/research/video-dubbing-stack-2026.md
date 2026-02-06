# Video Dubbing Stack Research 2026

**Date:** 2026-02-05
**Purpose:** Find best combination of tools for natural-sounding video dubbing at lowest cost

## Current Pipeline

| Step | Tool | Cost | Notes |
|------|------|------|-------|
| Transcription | Groq Whisper | FREE | Fast, accurate |
| Translation | Groq LLaMA | FREE | Good quality |
| Voice (TTS) | ElevenLabs | ~$0.05/video | Was sounding robotic |
| Lipsync | Sync Labs (lipsync-2) | ~$0.50/video | Good quality |
| **Total** | | ~$0.55/video | |

## Lipsync Options

### Tier 1: Premium Quality
| Tool | Cost | Quality | Speed | Best For |
|------|------|---------|-------|----------|
| **HeyGen v3** | $29-89/mo | Excellent | 1-3 min | Avatars, 40+ languages |
| **Kling AI** | $49-499/mo | Excellent | 30s/10s | Dubbing, multilingual |
| **Runway** | $15-95/mo | Pro-grade 4K | 1-2 min | Professional editing |

### Tier 2: Budget Options
| Tool | Cost | Quality | Speed | Best For |
|------|------|---------|-------|----------|
| **Pika Standard** | $8/mo (700 credits) | Good | Fast | Budget lipsync (free on this tier) |
| **Pika Unlimited** | $28/mo (2000 credits) | Good | Fast | Higher volume |
| **A2E.ai** | 90% cheaper than Heygen | Good | Fast | API access |
| **Hedra** | FREE tier | Good | 5-10s | Testing |

#### Pika Pricing Update (Feb 2026)
| Plan | Cost | Credits | Lip Sync |
|------|------|---------|----------|
| Basic (Free) | $0 | 250/mo + 30/day refill | 2 credits/gen |
| Standard | $8/mo | 700/mo + 30/day refill | FREE |
| Unlimited | $28/mo | 2000/mo + 30/day | FREE + extended lengths |
| Pro | $58/mo | Unlimited | FREE + early access |

**Note:** Lip sync was Pro-only at launch (Feb 2024), now available on all tiers. Standard ($8/mo) is best value for light-medium use.

### Tier 3: Open Source (GPU Required)
| Tool | Cost | Quality | Limitation |
|------|------|---------|------------|
| **Wav2Lip** | FREE | Limited | 96x96 resolution only |
| **Video Retalking** | FREE | Good | Needs setup |
| **SadTalker** | FREE | Good | Single images |

### Recommendation
**For light use (≤100 videos/mo):** Pika Standard $8/mo - 700 credits with FREE lipsync
**For volume work (100-300 videos/mo):** Pika Unlimited $28/mo - 2000 credits  
**For API integration:** A2E.ai claims 90% cheaper than Heygen (no subscription needed)
**For testing:** Hedra free tier or Pika Basic (free, 250 credits)

## Voice Quality - The Robotic Problem

### Root Cause
ElevenLabs default settings create monotone output!

### Voice Settings Explained
| Setting | Low Value | High Value |
|---------|-----------|------------|
| **Stability** | Expressive, natural, varied | Monotone, robotic, consistent |
| **Similarity** | Less like original | More like original voice |
| **Style** | Neutral delivery | Emotional, dramatic |

### Optimal Settings for Natural Sound
```
Stability:  0.30-0.40  (NOT 0.5+!)
Similarity: 0.75-0.85
Style:      0.50-0.70
Speaker Boost: ON
```

### Alternative TTS Providers
If ElevenLabs still sounds robotic:

1. **VibeVoice Large** (Microsoft, Open Source)
   - Clone voice with 10-60 sec sample
   - Multi-speaker support
   - FREE, runs locally
   - Claimed "most natural" by r/LocalLLaMA

2. **Chatterbox** (Open Source)
   - Sounds like ElevenLabs
   - FREE

3. **Fish Audio** 
   - Good for voice cloning
   - Check licensing

## Cost Comparison (100 videos/month)

| Stack | Monthly Cost | Per Video |
|-------|--------------|-----------|
| Current (Sync Labs) | $55 | $0.55 |
| Pika Standard + ElevenLabs | $13 | $0.13 |
| Pika Unlimited + ElevenLabs | $33 | $0.33 |
| A2E + ElevenLabs | ~$15 | ~$0.15 |
| Full local (VibeVoice + Wav2Lip) | $0 | $0.00 |

**Note:** Pika Standard (700 credits) may run short at 100 videos/mo if each video needs ~10 credits. Monitor usage.

## Updated Pipeline Recommendations

### Option A: Best Value (API-based)
- Transcription: Groq (FREE)
- Translation: Groq (FREE)
- Voice: ElevenLabs with optimized settings (~$0.05)
- Lipsync: Pika $8/mo unlimited
- **Cost: $8/mo + ~$5 voice = ~$13/mo for 100 videos**

### Option B: Cheapest Per-Video
- Same as above but A2E.ai for lipsync (~$0.05)
- **Cost: ~$0.10/video**

### Option C: Completely Free (requires GPU)
- Transcription: Groq or local Whisper
- Translation: Groq or local LLaMA
- Voice: VibeVoice Large
- Lipsync: Wav2Lip or Video Retalking
- **Cost: $0 (GPU electricity only)**

## Implementation Status

- [x] Fixed ElevenLabs settings in video-dub-gui.py
- [ ] Test with new settings
- [x] Research Pika pricing - Standard $8/mo best value (Feb 2026)
- [ ] Add Pika integration option to GUI
- [ ] Add A2E integration option
- [ ] Test VibeVoice locally
