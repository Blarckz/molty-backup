"""TTS and Lip Sync provider modules.

TTS Providers:
    - fish_audio: Fish Audio API (voice clone, $0.014/vid)
    - elevenlabs: ElevenLabs API (best quality, $0.10-0.22/vid)
    - openai_tts: OpenAI TTS API (no clone, $0.011/vid)
    - xtts_local: Self-hosted XTTS v2 (GPU needed, free software)

Lip Sync Providers:
    - musetalk_local: Self-hosted MuseTalk (GPU needed, 30+ FPS)
    - fal_lipsync: fal.ai cloud API ($0.53/vid for sync-lipsync 1.9)
    - wav2lip: Self-hosted Wav2Lip (GPU needed, lower quality)
"""
