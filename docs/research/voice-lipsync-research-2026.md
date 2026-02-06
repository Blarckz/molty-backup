# Voice Translation + Lip Sync for Video Dubbing — Research 2026

> **Last updated:** 2026-02-07
> **Context:** Petar's OF/marketing business. Needs to dub videos (30-60 sec avg) into FR, DE, ES, etc. Currently paying ~$0.50/video on Replicate. Processing 15+ videos/day, scaling to 100/day.

---

## TL;DR — RECOMMENDATIONS

### 🏆 CHEAPEST: Self-Hosted Stack (~$0.01-0.03/video)
**Whisper → Translate → XTTS v2 → MuseTalk**
- GPU server: RTX 4090 on Vast.ai = ~$0.16-0.35/hr (~$144/mo)
- At 100 videos/day: **~$30-90/month**
- Quality: 7/10 voice, 7-8/10 lip sync
- Effort: High setup, moderate maintenance

### 🏆 BEST VALUE: Fish Audio + MuseTalk (~$0.05-0.10/video)
**Fish Audio TTS API → Self-hosted MuseTalk**
- Fish Audio: $15/M UTF-8 bytes ≈ ~$0.014/video
- MuseTalk on GPU: ~$0.02-0.05/video
- At 100 videos/day: **~$150-300/month**
- Quality: 8/10 voice, 7-8/10 lip sync

### 🏆 BEST QUALITY: ElevenLabs + Sync Labs (~$0.30-0.60/video)
- ElevenLabs Scale: $330/mo for 2M credits
- Sync Labs: $0.04-0.05/sec
- At 100 videos/day: **~$900-1,800/month**
- Quality: 9.5/10 voice, 9/10 lip sync

### 🏆 ALL-IN-ONE CHEAPEST: Perso AI ($44/month)
- Includes voice cloning, translation, lip sync
- PRO: $44/mo for 60 min fast + unlimited slow
- Quality: 7-8/10 (good enough for social media)
- ⚠️ "Unlimited slow" = queue times

---

## 1. VOICE CLONING / TTS PRICING

**Assumptions:** 45s video, ~900 chars translated text, 100 videos/day

| Provider | Cost/Video | 100 vid/day Monthly | Quality | Voice Clone | Languages |
|----------|-----------|---------------------|---------|-------------|-----------|
| **Fish Audio** | $0.014 | **$42/mo** | 8/10 | Yes (10s) | 8 |
| **Google WaveNet** | $0.014 | **$43/mo** | 7/10 | No | 40+ |
| **OpenAI mini-tts** | $0.011 | **$34/mo** | 8/10 | No | Many |
| **Smallest.ai** | $0.008 | **$30/mo** | 7/10 | Yes | Growing |
| **Cartesia Sonic-3** | $0.023 | **$90/mo** | 8.5/10 | Yes (instant) | 40+ |
| **Resemble AI** | $0.023 | **$90/mo** | 8/10 | Yes | Multiple |
| **ElevenLabs Pro** | $0.10-0.22 | **$500-1,500/mo** | 9.5/10 | Yes (pro) | 29+ |
| **ElevenLabs Scale** | $0.05-0.16 | **$330-800/mo** | 9.5/10 | Yes (pro) | 29+ |

### Open Source TTS (FREE software, GPU rental only)

| Model | Quality | Voice Clone | Languages | GPU Needed |
|-------|---------|-------------|-----------|------------|
| **XTTS v2** (Coqui) ⭐ | 7-8/10 | Yes (6s sample) | 17 (FR,DE,ES,IT,PT) | 4-6GB VRAM |
| **Chatterbox** (Resemble) | 8-9/10 | Yes (excellent) | English mainly | 4-8GB |
| **OpenVoice v2** | 7/10 | Yes (zero-shot) | 6 | 4GB |
| **StyleTTS2** | 8/10 | Limited | English mainly | 4-6GB |

**⭐ Best for Petar: XTTS v2** — All target languages, voice cloning from 6s, runs on modest GPU.

---

## 2. LIP SYNC PRICING

### Cloud APIs

| Provider | Cost/Video (45s) | 100 vid/day Monthly | Quality |
|----------|-----------------|---------------------|---------|
| **fal.ai sync-lipsync 1.9** | $0.53 | **$1,575/mo** | 8/10 |
| **fal.ai Kling LipSync** | $0.63 | **$1,890/mo** | 7.5/10 |
| **D-ID** | $0.75 | **~$2,250/mo** | 7/10 |
| **Sync Labs Hobbyist** | $2.25 | **$6,750/mo** ❌ | 9/10 |
| **fal.ai sync-lipsync 2.0** | $2.25 | **$6,750/mo** ❌ | 9/10 |
| **HeyGen API** | ~$0.50 | **$1,500+/mo** | 8/10 |
| **Rask AI** | $1-2.50/min | **$1,500-3,000/mo** | 8/10 |

### Open Source Lip Sync (FREE)

| Model | Quality | Speed (RTX 4090) | VRAM | Notes |
|-------|---------|-----------------|------|-------|
| **MuseTalk** (Tencent) ⭐ | 8/10 | 30+ FPS | 4GB | Best quality-to-resource ratio |
| **LatentSync 1.5** (ByteDance) | 8.5/10 | Slower (diffusion) | 8-12GB | Newest, highest quality, but slow |
| **wav2lip + GFPGAN** | 7/10 | Moderate | 4-6GB | Classic combo, blur fix |
| **wav2lip** | 6.5/10 | Fast (real-time) | 2-4GB | Blurry mouth area |
| **Video ReTalking** | 7/10 | Moderate | 4-6GB | Good for far-camera |

**⭐ Best for Petar: MuseTalk** — 4GB VRAM, 30+ FPS, better than wav2lip quality.

---

## 3. FULL PIPELINE OPTIONS

| Provider | Cost at 100 vid/day | Includes | Quality |
|----------|---------------------|----------|---------|
| **Perso AI** PRO ($44/mo annual) | ~$44-100/mo | Translate+clone+lipsync | 7-8/10 |
| **Rask AI** Basic ($50/mo) | N/A (25 min only) | Translate+dub+lipsync | 8/10 |
| **Rask AI** Business ($500/mo) | ~$500-1,000/mo | 500 min/mo | 8/10 |
| **HeyGen** Creator ($29/mo) | N/A (limited) | Translate+dub | 8/10 |

⚠️ ElevenLabs Dubbing does NOT include lip sync.

---

## 4. SELF-HOSTED STACK

### The Pipeline
```
Input Video → Whisper (transcription) → GPT/DeepL (translation) → XTTS v2 (voice clone) → MuseTalk (lip sync) → Output
```

### Hardware
- **Minimum:** RTX 3060 12GB, 16GB RAM
- **Recommended:** RTX 4090 24GB, 32GB RAM

### GPU Rental (24/7)

| Provider | GPU | Price/mo |
|----------|-----|----------|
| **Vast.ai** ⭐ | RTX 4090 | **$115-252/mo** |
| **Vast.ai** | RTX 3090 | **$86-180/mo** |
| **RunPod** | RTX 4090 | **$317/mo** |
| **CloudRift** | RTX 4090 | **$238/mo** |

### Processing Speed (RTX 4090, 45s video)

| Step | Time |
|------|------|
| Whisper transcription | ~2-3 sec |
| Translation (API) | ~1 sec |
| XTTS v2 TTS | ~10-20 sec |
| MuseTalk lip sync | ~15-30 sec |
| **Total** | **~30-60 sec per video** |

At 60 sec/video → 1,440 videos/day capacity on single GPU.

### Can it run on Petar's VPS (no GPU)?
**NO.** TTS and lip sync require GPU. CPU inference = 10-50x slower.
**Hybrid approach:** Whisper + translation on VPS, XTTS + MuseTalk on GPU server.

---

## 5. RECOMMENDATION FOR PETAR

### Phase 1 (NOW — test quality):
**Perso AI PRO ($44/mo)** — test the all-in-one pipeline, see if quality is acceptable for social media. If yes, this is the cheapest production option for current volume (15 videos/day).

### Phase 2 (Scale to 100/day):
**Fish Audio + self-hosted MuseTalk on Vast.ai**
- Cost: ~$42/mo (Fish Audio) + ~$144/mo (GPU) = **~$186/mo for 100 videos/day**
- That's **$0.06/video** vs $0.50 on Replicate = **8x cheaper**

### Phase 3 (Premium quality at scale):
**ElevenLabs Scale ($330/mo) + MuseTalk self-hosted ($144/mo)**
- Cost: ~$474/mo for 100 videos/day = **$0.16/video**
- Best voice quality + good lip sync

---

## Key Twitter/Community Findings
- Realistic voice settings: lower stability (0.3-0.5), higher similarity boost
- MuseTalk outperforms wav2lip in every benchmark
- LatentSync 1.5 is the new SOTA but too slow for production
- Fish Audio's quality rivals ElevenLabs at 10% the cost
- Chatterbox (MIT license) is the best English-only voice cloner
