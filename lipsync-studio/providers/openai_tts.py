"""OpenAI TTS provider."""

import os

import httpx


async def synthesize(
    text: str,
    output_path: str,
    voice: str = "nova",
    model: str = "tts-1",
    speed: float = 1.0,
    api_key: str = None,
) -> str:
    """Synthesize speech using OpenAI TTS. Returns path to output audio."""
    api_key = api_key or os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise ValueError("OPENAI_API_KEY not set")

    async with httpx.AsyncClient(timeout=120) as client:
        resp = await client.post(
            "https://api.openai.com/v1/audio/speech",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            json={
                "model": model,
                "input": text,
                "voice": voice,
                "response_format": "wav",
                "speed": speed,
            },
        )
        resp.raise_for_status()

        with open(output_path, "wb") as f:
            f.write(resp.content)

    return output_path


# Available voices (no cloning)
VOICES = {
    "alloy": "Neutral, balanced",
    "echo": "Warm, conversational",
    "fable": "Expressive, British",
    "onyx": "Deep, authoritative",
    "nova": "Friendly, upbeat (female)",
    "shimmer": "Clear, gentle (female)",
}
