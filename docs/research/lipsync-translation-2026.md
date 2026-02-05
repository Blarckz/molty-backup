# Lipsync & Audio Translation Tools Research

*Researched: 2026-02-05*

## Summary

For video dubbing with lip sync, the landscape is:
- **Free/Open Source**: Self-host Wav2Lip, MuseTalk, or LatentSync
- **Free Web Tool**: lipsync.video (10s-3min videos, 36+ languages)
- **Paid Commercial**: Sync.so, HeyGen, Vozo AI (~$29/month+)

## FREE OPTIONS

### Web Tools (No Setup)

| Tool | Limit | Languages | Quality | URL |
|------|-------|-----------|---------|-----|
| **lipsync.video** | 10s-3min | 36+ | Good | lipsync.video |
| Fal.ai (MuseTalk) | Free tier | Varies | Good | fal.ai |
| Replicate (LatentSync) | Free tier | Varies | Very Good | replicate.com |

### Open Source (Self-Host)

| Model | Best For | GPU Needed | Quality | GitHub |
|-------|----------|------------|---------|--------|
| **Wav2Lip** | Dubbing existing video | Moderate | High sync accuracy | github.com/Rudrabha/Wav2Lip |
| **MuseTalk** | Fast processing | Moderate | Good | github.com/TMElyralab/MuseTalk |
| **LatentSync** | Highest visual quality | High | Very High | github.com/bytedance/LatentSync |
| **SadTalker** | Photo → talking head | Moderate | Good | (one image avatars) |
| **LivePortrait** | Premium avatars | Heavy | Very High | Tencent ARC |
| **LipGAN** | Real-time/mobile | Low | Decent | Edge-deployable |

### Full Pipeline (Open Source Stack)

**Sync Labs Translation Starter** - Complete workflow:
- GitHub: github.com/synchronicity-labs/translation-starter
- Stack: Gladia (STT) + ElevenLabs (TTS/voice clone) + Sync Labs (lip sync)
- All have free tiers

## PAID OPTIONS

| Service | Price | Features | Best For |
|---------|-------|----------|----------|
| **Sync.so** | $0.95/min API | 4K output, API access | Developers |
| **HeyGen** | $29/mo | 175+ languages, avatars | Marketing |
| **Vozo AI** | $19/mo | Multi-character, 60min max | Content creators |
| **Dubly.ai** | Varies | Voice cloning + lip sync | Video translation |
| **Synthesia** | Enterprise | Corporate avatars | E-learning/LMS |

## RECOMMENDATIONS

### For Quick Testing
→ **lipsync.video** - Completely free, instant results, good quality

### For Production (Free)
→ **MuseTalk via Fal.ai** - Free tier, fast, good sync
→ Or self-host **Wav2Lip** if you have GPU

### For High Quality (Free)
→ **LatentSync via Replicate** - ByteDance model, highest visual quality but slower

### For Full Control
→ Self-host **Wav2Lip** + **ElevenLabs free tier** for voice cloning

## Technical Notes

### Wav2Lip
- Industry standard for dubbing
- Works on existing footage
- Inherits head motion from source
- Moderate GPU (batch-friendly)
- Best for: multilingual dubbing, e-learning

### MuseTalk
- By Tencent Music Entertainment
- Faster than diffusion models
- Good multi-modal input handling
- Best for: quick turnaround projects

### LatentSync
- By ByteDance (TikTok parent)
- Diffusion-based = slower but better visuals
- Prioritizes visual quality over sync accuracy
- Best for: high-resolution final outputs

## Setup Guide (Wav2Lip)

```bash
# Clone
git clone https://github.com/Rudrabha/Wav2Lip.git
cd Wav2Lip

# Install deps
pip install -r requirements.txt

# Download pretrained model
# See repo for model download links

# Run inference
python inference.py --checkpoint_path <model_path> \
    --face <video.mp4> --audio <audio.wav>
```

## Resources

- Sync Labs Open Source: github.com/synchronicity-labs/translation-starter
- Pixazo Guide: pixazo.ai/blog/best-open-source-lip-sync-models
- Sync.so Blog: sync.so/blog/the-best-free-open-source-lipsync-tools-2/
