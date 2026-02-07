"""fal.ai cloud lip sync provider (sync-lipsync 1.9 / 2.0)."""

import os
import tempfile
from pathlib import Path

import httpx


async def lipsync(
    video_path: str,
    audio_path: str,
    output_path: str,
    model: str = "sync-lipsync-1.9.1",
    api_key: str = None,
) -> str:
    """Run lip sync via fal.ai API.
    
    Models:
        - sync-lipsync-1.9.1: $0.012/sec, good quality
        - sync-lipsync-2.0.1: $0.05/sec, best quality but expensive
    """
    api_key = api_key or os.getenv("FAL_API_KEY")
    if not api_key:
        raise ValueError("FAL_API_KEY not set")

    # Step 1: Upload video and audio to fal storage
    video_url = await _upload_file(video_path, api_key)
    audio_url = await _upload_file(audio_path, api_key)

    # Step 2: Submit lip sync job
    async with httpx.AsyncClient(timeout=600) as client:
        resp = await client.post(
            f"https://queue.fal.run/fal-ai/{model}",
            headers={
                "Authorization": f"Key {api_key}",
                "Content-Type": "application/json",
            },
            json={
                "video_url": video_url,
                "audio_url": audio_url,
                "sync_mode": "cut_off",
            },
        )
        resp.raise_for_status()
        result = resp.json()

        # Handle queued vs immediate
        if "request_id" in result:
            # Queued — poll for result
            request_id = result["request_id"]
            result = await _poll_result(model, request_id, api_key)

        # Download output video
        output_url = result.get("video", {}).get("url") or result.get("output", {}).get("url")
        if not output_url:
            raise RuntimeError(f"fal.ai returned no output URL: {result}")

        async with httpx.AsyncClient(timeout=300) as dl_client:
            dl_resp = await dl_client.get(output_url)
            dl_resp.raise_for_status()
            with open(output_path, "wb") as f:
                f.write(dl_resp.content)

    return output_path


async def _upload_file(file_path: str, api_key: str) -> str:
    """Upload a file to fal.ai storage. Returns URL."""
    filename = Path(file_path).name
    content_type = "video/mp4" if filename.endswith(".mp4") else "audio/wav"

    async with httpx.AsyncClient(timeout=120) as client:
        # Get upload URL
        resp = await client.post(
            "https://fal.run/fal-ai/file-upload/upload-url",
            headers={
                "Authorization": f"Key {api_key}",
                "Content-Type": "application/json",
            },
            json={
                "file_name": filename,
                "content_type": content_type,
            },
        )
        resp.raise_for_status()
        upload_data = resp.json()
        upload_url = upload_data["upload_url"]
        file_url = upload_data["file_url"]

        # Upload file
        with open(file_path, "rb") as f:
            resp = await client.put(
                upload_url,
                content=f.read(),
                headers={"Content-Type": content_type},
            )
            resp.raise_for_status()

    return file_url


async def _poll_result(
    model: str, request_id: str, api_key: str,
    max_wait: int = 600, interval: int = 5,
) -> dict:
    """Poll for fal.ai queue result."""
    import asyncio

    async with httpx.AsyncClient(timeout=30) as client:
        for _ in range(max_wait // interval):
            resp = await client.get(
                f"https://queue.fal.run/fal-ai/{model}/requests/{request_id}/status",
                headers={"Authorization": f"Key {api_key}"},
            )
            resp.raise_for_status()
            status = resp.json()

            if status.get("status") == "COMPLETED":
                # Fetch result
                resp = await client.get(
                    f"https://queue.fal.run/fal-ai/{model}/requests/{request_id}",
                    headers={"Authorization": f"Key {api_key}"},
                )
                resp.raise_for_status()
                return resp.json()
            elif status.get("status") == "FAILED":
                raise RuntimeError(f"fal.ai job failed: {status}")

            await asyncio.sleep(interval)

    raise TimeoutError(f"fal.ai job timed out after {max_wait}s")


async def check_health(api_key: str = None) -> bool:
    """Check if fal.ai API is reachable."""
    api_key = api_key or os.getenv("FAL_API_KEY")
    if not api_key:
        return False
    try:
        async with httpx.AsyncClient(timeout=5) as client:
            resp = await client.get(
                "https://fal.run/fal-ai/sync-lipsync-1.9.1",
                headers={"Authorization": f"Key {api_key}"},
            )
            return resp.status_code in (200, 422)  # 422 = missing params = API alive
    except Exception:
        return False
