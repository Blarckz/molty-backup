"""Audio transcription using Whisper (via OpenAI API or local)."""

import json
import os
import subprocess
import tempfile
from pathlib import Path

import httpx


async def extract_audio(video_path: str, output_path: str = None) -> str:
    """Extract audio from video using ffmpeg."""
    if output_path is None:
        output_path = video_path.rsplit(".", 1)[0] + ".wav"

    cmd = [
        "ffmpeg", "-y", "-i", video_path,
        "-vn", "-acodec", "pcm_s16le", "-ar", "16000", "-ac", "1",
        output_path
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"ffmpeg failed: {proc.stderr}")
    return output_path


async def get_video_duration(video_path: str) -> float:
    """Get video duration in seconds."""
    cmd = [
        "ffprobe", "-v", "quiet", "-print_format", "json",
        "-show_format", video_path
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"ffprobe failed: {proc.stderr}")
    data = json.loads(proc.stdout)
    return float(data["format"]["duration"])


async def transcribe_whisper_api(audio_path: str, language: str = None) -> dict:
    """Transcribe using OpenAI Whisper API."""
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise ValueError("OPENAI_API_KEY not set")

    async with httpx.AsyncClient(timeout=120) as client:
        with open(audio_path, "rb") as f:
            files = {"file": (Path(audio_path).name, f, "audio/wav")}
            data = {"model": "whisper-1", "response_format": "verbose_json"}
            if language:
                data["language"] = language

            resp = await client.post(
                "https://api.openai.com/v1/audio/transcriptions",
                headers={"Authorization": f"Bearer {api_key}"},
                files=files,
                data=data,
            )
            resp.raise_for_status()
            return resp.json()


async def transcribe_whisper_local(audio_path: str, model: str = "base") -> dict:
    """Transcribe using local Whisper (if installed)."""
    try:
        cmd = [
            "whisper", audio_path,
            "--model", model,
            "--output_format", "json",
            "--output_dir", str(Path(audio_path).parent),
        ]
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=300)
        if proc.returncode != 0:
            raise RuntimeError(f"Local whisper failed: {proc.stderr}")

        json_path = audio_path.rsplit(".", 1)[0] + ".json"
        with open(json_path) as f:
            return json.load(f)
    except FileNotFoundError:
        raise RuntimeError("Local whisper not installed. Use 'pip install openai-whisper'")


async def transcribe(audio_path: str, method: str = "api", language: str = None) -> dict:
    """Transcribe audio. Returns dict with 'text', 'language', 'segments'."""
    if method == "api":
        result = await transcribe_whisper_api(audio_path, language)
        return {
            "text": result.get("text", ""),
            "language": result.get("language", "en"),
            "segments": result.get("segments", []),
        }
    elif method == "local":
        result = await transcribe_whisper_local(audio_path)
        return {
            "text": result.get("text", ""),
            "language": result.get("language", "en"),
            "segments": result.get("segments", []),
        }
    else:
        raise ValueError(f"Unknown transcription method: {method}")
