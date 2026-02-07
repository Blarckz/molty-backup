"""Lip sync dispatcher — routes to the right provider."""

import os
import subprocess

from providers import musetalk_local, fal_lipsync


async def apply_lipsync(
    video_path: str,
    audio_path: str,
    output_path: str,
    provider: str = "musetalk_local",
    **kwargs,
) -> str:
    """Apply lip sync to video with new audio.
    
    Args:
        video_path: Original video
        audio_path: New dubbed audio
        output_path: Where to save the lip-synced video
        provider: One of musetalk_local, wav2lip_local, fal_sync_lipsync, none
    
    Returns:
        Path to output video
    """
    if provider == "musetalk_local":
        return await musetalk_local.lipsync_api(video_path, audio_path, output_path)

    elif provider == "fal_sync_lipsync":
        model = kwargs.get("model", "sync-lipsync-1.9.1")
        return await fal_lipsync.lipsync(video_path, audio_path, output_path, model=model)

    elif provider == "wav2lip_local":
        wav2lip_dir = os.getenv("WAV2LIP_DIR", "/workspace/Wav2Lip")
        cmd = [
            "python", "inference.py",
            "--checkpoint_path", "checkpoints/wav2lip_gan.pth",
            "--face", video_path,
            "--audio", audio_path,
            "--outfile", output_path,
        ]
        proc = subprocess.run(cmd, capture_output=True, text=True, cwd=wav2lip_dir, timeout=600)
        if proc.returncode != 0:
            raise RuntimeError(f"Wav2Lip failed: {proc.stderr}")
        return output_path

    elif provider == "none":
        return await replace_audio_only(video_path, audio_path, output_path)

    else:
        raise ValueError(f"Unknown lip sync provider: {provider}")


async def replace_audio_only(
    video_path: str,
    audio_path: str,
    output_path: str,
) -> str:
    """Replace video's audio track without lip sync."""
    cmd = [
        "ffmpeg", "-y",
        "-i", video_path,
        "-i", audio_path,
        "-c:v", "copy",
        "-map", "0:v:0",
        "-map", "1:a:0",
        "-shortest",
        output_path,
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    if proc.returncode != 0:
        raise RuntimeError(f"ffmpeg audio replace failed: {proc.stderr}")
    return output_path
