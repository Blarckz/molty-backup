# LipSync Studio — Full Build

**Created:** 2026-02-07
**Status:** ✅ Done
**Priority:** P1
**Kanban:** t53

## Goal
Build a standalone Python FastAPI app for video dubbing:
- Upload video → transcribe → translate → TTS → lip sync → output
- Multiple backend support (self-hosted, Fish Audio, ElevenLabs, OpenAI)
- Cost estimates per provider
- Clean dark UI matching RedditPulse style
- Must cost < $0.50/video (target $0.01-0.10)

## Success Criteria
- [ ] App runs at `/home/petar/clawd/lipsync-studio/`
- [ ] Upload video UI works
- [ ] Full pipeline executes end-to-end
- [ ] Cost estimates displayed for all bundles
- [ ] Multiple TTS backends (Fish Audio, ElevenLabs, OpenAI, XTTS v2)
- [ ] Multiple lip sync backends (MuseTalk, Wav2Lip, fal.ai, none)
- [ ] Clean dark UI with glassmorphism/gradients
- [ ] Batch processing support
- [ ] Job history with download

## Architecture
```
lipsync-studio/
├── app.py                 # FastAPI main
├── requirements.txt
├── .env.example
├── static/
│   └── index.html         # Dashboard UI
├── pipeline/
│   ├── __init__.py
│   ├── transcribe.py      # Whisper (API + local)
│   ├── translate.py       # OpenAI GPT / DeepL
│   ├── tts.py             # TTS dispatcher
│   ├── lipsync.py         # Lip sync dispatcher
│   └── cost.py            # Cost estimation
├── providers/
│   ├── __init__.py
│   ├── fish_audio.py
│   ├── elevenlabs.py
│   ├── openai_tts.py
│   ├── xtts_local.py
│   ├── musetalk_local.py
│   └── fal_lipsync.py     # NEW: fal.ai cloud lip sync
├── uploads/
├── outputs/
└── voice_samples/
```

## Pipeline Flow
```
Input Video
  → ffmpeg: extract audio (WAV 16kHz mono)
  → Whisper: transcribe (API or local)
  → GPT-4o-mini / DeepL: translate to target language
  → TTS provider: synthesize dubbed audio
  → Lip sync provider: apply to video
  → Output: dubbed + lip-synced video
```

## Cost Targets (45s video, 900 chars)
| Bundle | Per Video | 100/day Monthly |
|--------|-----------|-----------------|
| Budget (XTTS + MuseTalk self-hosted) | $0.01-0.03 | ~$252/mo (GPU) |
| Balanced (Fish + MuseTalk) | $0.05-0.10 | ~$186/mo |
| Quality (ElevenLabs + MuseTalk) | ~$0.16 | ~$474/mo |
| Cloud (Fish + fal.ai) | ~$0.55 | ~$1,650/mo |
| Audio Only (Fish, no lipsync) | $0.014 | ~$42/mo |

## Attempts Log
1. **2026-02-07 ~20:00** — Read research doc, existing code. Foundation already exists. Need: UI overhaul, fal.ai provider, batch support, visual polish.
2. **2026-02-07 ~20:15** — Building: fal.ai provider, upgraded UI, batch processing, providers init, .env.example, task doc.
