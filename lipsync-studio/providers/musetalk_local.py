"""Self-hosted MuseTalk lip sync provider."""

import os
import subprocess

import httpx


async def lipsync_api(
    video_path: str,
    audio_path: str,
    output_path: str,
    server_url: str = None,
) -> str:
    """Run lip sync via MuseTalk HTTP API (if running as a service)."""
    server_url = server_url or os.getenv("MUSETALK_SERVER_URL", "http://localhost:8002")

    async with httpx.AsyncClient(timeout=600) as client:
        with open(video_path, "rb") as v, open(audio_path, "rb") as a:
            files = {
                "video": (os.path.basename(video_path), v, "video/mp4"),
                "audio": (os.path.basename(audio_path), a, "audio/wav"),
            }
            resp = await client.post(
                f"{server_url}/api/lipsync",
                files=files,
            )
            resp.raise_for_status()

            with open(output_path, "wb") as f:
                f.write(resp.content)

    return output_path


async def lipsync_cli(
    video_path: str,
    audio_path: str,
    output_path: str,
    musetalk_dir: str = None,
) -> str:
    """Run MuseTalk via CLI (SSH to GPU box or local)."""
    musetalk_dir = musetalk_dir or os.getenv("MUSETALK_DIR", "/workspace/MuseTalk")

    cmd = [
        "python", "-m", "musetalk.inference",
        "--video_path", video_path,
        "--audio_path", audio_path,
        "--output_path", output_path,
    ]

    proc = subprocess.run(
        cmd,
        capture_output=True,
        text=True,
        cwd=musetalk_dir,
        timeout=600,
    )

    if proc.returncode != 0:
        raise RuntimeError(f"MuseTalk failed: {proc.stderr}")

    return output_path


async def check_health(server_url: str = None) -> bool:
    """Check if MuseTalk server is running."""
    server_url = server_url or os.getenv("MUSETALK_SERVER_URL", "http://localhost:8002")
    try:
        async with httpx.AsyncClient(timeout=5) as client:
            resp = await client.get(f"{server_url}/health")
            return resp.status_code == 200
    except Exception:
        return False
