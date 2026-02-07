# 🎬 LipSync Studio — Video Dubbing Pipeline

Turn any video into a dubbed version with voice cloning and lip sync. Built for OF marketing at scale.

## Pipeline
```
Upload Video → Extract Audio → Whisper Transcribe → GPT Translate → Voice Clone TTS → Lip Sync → Output
```

## Provider Options

| Pipeline | Cost/Video | Monthly (100/day) | Quality | Requirements |
|----------|-----------|-------------------|---------|-------------|
| 💰 Budget (XTTS + MuseTalk) | $0.01-0.03 | ~$252 | 7.5/10 | GPU server |
| ⚖️ Balanced (Fish + MuseTalk) | $0.05-0.10 | ~$186 | 8/10 | GPU + API key |
| 🏆 Quality (ElevenLabs + MuseTalk) | $0.16 | ~$474 | 8.75/10 | GPU + API key |
| ☁️ Cloud Only (Fish + fal.ai) | $0.55 | ~$1,650 | 8/10 | API keys only |
| 🎤 Audio Only (Fish, no lip sync) | $0.014 | ~$42 | 8/10 | API key only |

## Quick Start

```bash
# 1. Install
cd lipsync-studio
pip install -r requirements.txt

# 2. Configure
cp .env.example .env
# Edit .env with your API keys

# 3. Run
python app.py
# → Open http://localhost:8080
```

## API Keys Needed

- **OpenAI** (required) — for Whisper transcription + GPT translation + optionally TTS
- **Fish Audio** (recommended) — voice cloning TTS at $0.014/video
- **ElevenLabs** (optional) — premium voice quality
- **DeepL** (optional) — alternative translation

## Self-Hosted GPU Setup (Cheapest at Scale)

For XTTS v2 and MuseTalk, rent a GPU on Vast.ai:

```bash
# On Vast.ai RTX 4090 instance:

# Install XTTS v2 server
pip install TTS
tts-server --model_name tts_models/multilingual/multi-dataset/xtts_v2 --port 8001

# Install MuseTalk
git clone https://github.com/TMElyralab/MuseTalk.git
cd MuseTalk && pip install -r requirements.txt
python -m musetalk.server --port 8002
```

Then set in `.env`:
```
XTTS_SERVER_URL=http://<vast-ip>:8001
MUSETALK_SERVER_URL=http://<vast-ip>:8002
```

## Architecture

```
lipsync-studio/
├── app.py                 # FastAPI server + pipeline orchestrator
├── static/index.html      # Dashboard UI
├── pipeline/
│   ├── transcribe.py      # Whisper (API or local)
│   ├── translate.py       # GPT-4o-mini or DeepL
│   ├── tts.py             # TTS dispatcher
│   ├── lipsync.py         # Lip sync dispatcher
│   └── cost.py            # Cost estimation engine
├── providers/
│   ├── fish_audio.py      # Fish Audio API
│   ├── elevenlabs.py      # ElevenLabs API
│   ├── openai_tts.py      # OpenAI TTS
│   ├── xtts_local.py      # Self-hosted XTTS v2
│   └── musetalk_local.py  # Self-hosted MuseTalk
├── uploads/               # Uploaded videos
├── outputs/               # Processed outputs
└── voice_samples/         # Uploaded voice samples
```

## Supported Languages

French, German, Spanish, Italian, Portuguese, Dutch, Polish, Turkish, Arabic, Japanese, Korean, Chinese, Russian, Swedish, Croatian — and more depending on provider.

## Scaling Notes

- Single RTX 4090 handles ~1,440 videos/day (60s processing per 45s video)
- Fish Audio has no hard rate limits on paid tier
- Jobs are async — upload multiple and they queue
- For 100+ videos/day, the self-hosted stack pays for itself in <1 week vs Replicate
