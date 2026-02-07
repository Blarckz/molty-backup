"""Self-hosted XTTS v2 provider (communicates with TTS server on GPU box)."""

import os

import httpx


async def synthesize(
    text: str,
    output_path: str,
    speaker_wav: str = None,
    language: str = "en",
    server_url: str = None,
) -> str:
    """Synthesize speech using self-hosted XTTS v2 server.
    
    The XTTS server should be running with:
        tts-server --model_name tts_models/multilingual/multi-dataset/xtts_v2
    
    Or the Coqui TTS Docker container.
    """
    server_url = server_url or os.getenv("XTTS_SERVER_URL", "http://localhost:8001")

    async with httpx.AsyncClient(timeout=300) as client:
        if speaker_wav:
            # With voice cloning
            with open(speaker_wav, "rb") as f:
                files = {"speaker_wav": (os.path.basename(speaker_wav), f, "audio/wav")}
                data = {
                    "text": text,
                    "language": language,
                }
                resp = await client.post(
                    f"{server_url}/api/tts",
                    files=files,
                    data=data,
                )
        else:
            # Without cloning (default speaker)
            resp = await client.post(
                f"{server_url}/api/tts",
                json={
                    "text": text,
                    "language": language,
                },
            )

        resp.raise_for_status()

        with open(output_path, "wb") as f:
            f.write(resp.content)

    return output_path


async def check_health(server_url: str = None) -> bool:
    """Check if XTTS server is running."""
    server_url = server_url or os.getenv("XTTS_SERVER_URL", "http://localhost:8001")
    try:
        async with httpx.AsyncClient(timeout=5) as client:
            resp = await client.get(f"{server_url}/health")
            return resp.status_code == 200
    except Exception:
        return False
