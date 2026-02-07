"""Fish Audio TTS API provider."""

import os
from pathlib import Path

import httpx


FISH_API_BASE = "https://api.fish.audio"


async def list_voices(api_key: str = None) -> list[dict]:
    """List available Fish Audio voices."""
    api_key = api_key or os.getenv("FISH_AUDIO_API_KEY")
    if not api_key:
        raise ValueError("FISH_AUDIO_API_KEY not set")

    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.get(
            f"{FISH_API_BASE}/model",
            headers={"Authorization": f"Bearer {api_key}"},
            params={"page_size": 50},
        )
        resp.raise_for_status()
        return resp.json().get("items", [])


async def clone_voice(
    audio_path: str,
    voice_name: str = "cloned_voice",
    api_key: str = None,
) -> str:
    """Clone a voice from audio sample. Returns model_id."""
    api_key = api_key or os.getenv("FISH_AUDIO_API_KEY")
    if not api_key:
        raise ValueError("FISH_AUDIO_API_KEY not set")

    async with httpx.AsyncClient(timeout=120) as client:
        with open(audio_path, "rb") as f:
            files = {
                "voices": (Path(audio_path).name, f, "audio/wav"),
            }
            data = {
                "visibility": "private",
                "type": "tts",
                "title": voice_name,
                "train_mode": "fast",
            }
            resp = await client.post(
                f"{FISH_API_BASE}/model",
                headers={"Authorization": f"Bearer {api_key}"},
                files=files,
                data=data,
            )
            resp.raise_for_status()
            return resp.json()["_id"]


async def synthesize(
    text: str,
    model_id: str,
    output_path: str,
    language: str = None,
    api_key: str = None,
) -> str:
    """Synthesize speech. Returns path to output audio file."""
    api_key = api_key or os.getenv("FISH_AUDIO_API_KEY")
    if not api_key:
        raise ValueError("FISH_AUDIO_API_KEY not set")

    payload = {
        "text": text,
        "reference_id": model_id,
        "format": "wav",
        "latency": "normal",
    }

    async with httpx.AsyncClient(timeout=120) as client:
        resp = await client.post(
            f"{FISH_API_BASE}/v1/tts",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            json=payload,
        )
        resp.raise_for_status()

        with open(output_path, "wb") as f:
            f.write(resp.content)

    return output_path


async def synthesize_instant_clone(
    text: str,
    reference_audio_path: str,
    output_path: str,
    api_key: str = None,
) -> str:
    """Synthesize with instant voice cloning (no pre-training needed)."""
    api_key = api_key or os.getenv("FISH_AUDIO_API_KEY")
    if not api_key:
        raise ValueError("FISH_AUDIO_API_KEY not set")

    async with httpx.AsyncClient(timeout=120) as client:
        with open(reference_audio_path, "rb") as ref:
            # Fish Audio supports inline reference for instant clone
            files = {
                "reference_audio": (Path(reference_audio_path).name, ref, "audio/wav"),
            }
            data = {
                "text": text,
                "format": "wav",
                "latency": "normal",
            }
            resp = await client.post(
                f"{FISH_API_BASE}/v1/tts",
                headers={"Authorization": f"Bearer {api_key}"},
                files=files,
                data=data,
            )
            resp.raise_for_status()

            with open(output_path, "wb") as f:
                f.write(resp.content)

    return output_path
