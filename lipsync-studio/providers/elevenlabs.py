"""ElevenLabs TTS API provider."""

import os
from pathlib import Path

import httpx


ELEVEN_API_BASE = "https://api.elevenlabs.io/v1"


async def list_voices(api_key: str = None) -> list[dict]:
    """List available ElevenLabs voices."""
    api_key = api_key or os.getenv("ELEVENLABS_API_KEY")
    if not api_key:
        raise ValueError("ELEVENLABS_API_KEY not set")

    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.get(
            f"{ELEVEN_API_BASE}/voices",
            headers={"xi-api-key": api_key},
        )
        resp.raise_for_status()
        voices = resp.json().get("voices", [])
        return [{"id": v["voice_id"], "name": v["name"]} for v in voices]


async def clone_voice(
    audio_path: str,
    voice_name: str = "cloned_voice",
    api_key: str = None,
) -> str:
    """Clone voice from audio. Returns voice_id."""
    api_key = api_key or os.getenv("ELEVENLABS_API_KEY")
    if not api_key:
        raise ValueError("ELEVENLABS_API_KEY not set")

    async with httpx.AsyncClient(timeout=120) as client:
        with open(audio_path, "rb") as f:
            files = {"files": (Path(audio_path).name, f, "audio/wav")}
            data = {
                "name": voice_name,
                "description": "Auto-cloned for dubbing",
            }
            resp = await client.post(
                f"{ELEVEN_API_BASE}/voices/add",
                headers={"xi-api-key": api_key},
                files=files,
                data=data,
            )
            resp.raise_for_status()
            return resp.json()["voice_id"]


async def synthesize(
    text: str,
    voice_id: str,
    output_path: str,
    model_id: str = "eleven_multilingual_v2",
    stability: float = 0.4,
    similarity_boost: float = 0.8,
    api_key: str = None,
) -> str:
    """Synthesize speech. Returns path to output audio."""
    api_key = api_key or os.getenv("ELEVENLABS_API_KEY")
    if not api_key:
        raise ValueError("ELEVENLABS_API_KEY not set")

    async with httpx.AsyncClient(timeout=120) as client:
        resp = await client.post(
            f"{ELEVEN_API_BASE}/text-to-speech/{voice_id}",
            headers={
                "xi-api-key": api_key,
                "Content-Type": "application/json",
            },
            json={
                "text": text,
                "model_id": model_id,
                "voice_settings": {
                    "stability": stability,
                    "similarity_boost": similarity_boost,
                },
            },
        )
        resp.raise_for_status()

        with open(output_path, "wb") as f:
            f.write(resp.content)

    return output_path
