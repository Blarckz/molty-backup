"""Cost estimation for different provider combinations."""

from dataclasses import dataclass


@dataclass
class CostEstimate:
    provider_name: str
    tts_provider: str
    lipsync_provider: str
    tts_cost: float
    lipsync_cost: float
    total_cost: float
    monthly_cost_100_per_day: float
    quality_score: float  # 1-10
    speed_estimate_sec: float
    notes: str


# Cost models per provider
TTS_COSTS = {
    "fish_audio": {
        "name": "Fish Audio",
        "cost_per_char": 0.000015,  # $15/M UTF-8 bytes ≈ $0.015/1000 chars
        "quality": 8.0,
        "has_voice_clone": True,
        "languages": ["en", "fr", "de", "es", "it", "pt", "ja", "ko"],
        "speed_sec_per_45s": 5,
    },
    "elevenlabs": {
        "name": "ElevenLabs",
        "cost_per_char": 0.00018,  # Scale tier ~$0.165/1000 chars
        "quality": 9.5,
        "has_voice_clone": True,
        "languages": ["en", "fr", "de", "es", "it", "pt", "ja", "ko", "pl", "nl", "sv", "tr", "ar", "hi", "zh"],
        "speed_sec_per_45s": 3,
    },
    "openai_tts": {
        "name": "OpenAI TTS",
        "cost_per_char": 0.000012,  # $0.012/1000 chars (mini)
        "quality": 8.0,
        "has_voice_clone": False,
        "languages": ["en", "fr", "de", "es", "it", "pt", "ja", "ko", "pl", "nl", "sv", "tr", "ar", "hi", "zh"],
        "speed_sec_per_45s": 3,
    },
    "xtts_local": {
        "name": "XTTS v2 (Self-hosted)",
        "cost_per_char": 0.0,  # GPU rental only
        "gpu_cost_per_hour": 0.35,  # RTX 4090 on Vast.ai
        "quality": 7.5,
        "has_voice_clone": True,
        "languages": ["en", "fr", "de", "es", "it", "pt", "pl", "nl", "tr", "ar", "hi", "zh", "ja", "ko"],
        "speed_sec_per_45s": 15,
    },
    "cartesia": {
        "name": "Cartesia Sonic-3",
        "cost_per_char": 0.000025,  # ~$0.025/1000 chars
        "quality": 8.5,
        "has_voice_clone": True,
        "languages": ["en", "fr", "de", "es", "it", "pt", "ja", "ko", "pl", "nl", "sv", "tr"],
        "speed_sec_per_45s": 2,
    },
}

LIPSYNC_COSTS = {
    "musetalk_local": {
        "name": "MuseTalk (Self-hosted)",
        "cost_per_sec": 0.0,  # GPU rental only
        "gpu_cost_per_hour": 0.35,
        "quality": 8.0,
        "speed_sec_per_45s": 20,
    },
    "fal_sync_lipsync": {
        "name": "fal.ai sync-lipsync 1.9",
        "cost_per_sec": 0.012,  # ~$0.53 for 45s
        "quality": 8.0,
        "speed_sec_per_45s": 60,
    },
    "wav2lip_local": {
        "name": "Wav2Lip (Self-hosted)",
        "cost_per_sec": 0.0,
        "gpu_cost_per_hour": 0.20,
        "quality": 6.5,
        "speed_sec_per_45s": 10,
    },
    "none": {
        "name": "No Lip Sync (audio only)",
        "cost_per_sec": 0.0,
        "quality": 0,
        "speed_sec_per_45s": 0,
    },
}

# Pre-built pipeline bundles
PIPELINE_BUNDLES = {
    "budget": {
        "name": "💰 Budget (Self-hosted)",
        "tts": "xtts_local",
        "lipsync": "musetalk_local",
        "description": "XTTS v2 + MuseTalk on Vast.ai GPU. Cheapest at scale.",
    },
    "balanced": {
        "name": "⚖️ Balanced (Fish + MuseTalk)",
        "tts": "fish_audio",
        "lipsync": "musetalk_local",
        "description": "Fish Audio API + self-hosted MuseTalk. Best value.",
    },
    "quality": {
        "name": "🏆 Quality (ElevenLabs + MuseTalk)",
        "tts": "elevenlabs",
        "lipsync": "musetalk_local",
        "description": "Best voice quality + solid lip sync.",
    },
    "cloud_only": {
        "name": "☁️ Cloud Only (Fish + fal.ai)",
        "tts": "fish_audio",
        "lipsync": "fal_sync_lipsync",
        "description": "No GPU needed. Higher cost but zero setup.",
    },
    "audio_only": {
        "name": "🎤 Audio Dub Only (Fish, no lip sync)",
        "tts": "fish_audio",
        "lipsync": "none",
        "description": "Just replace audio track. Fastest, cheapest.",
    },
}


def estimate_cost(
    video_duration_sec: float,
    text_length_chars: int,
    tts_provider: str,
    lipsync_provider: str,
) -> CostEstimate:
    """Estimate cost for a single video."""
    tts = TTS_COSTS[tts_provider]
    ls = LIPSYNC_COSTS[lipsync_provider]

    # TTS cost
    if tts.get("cost_per_char", 0) > 0:
        tts_cost = text_length_chars * tts["cost_per_char"]
    else:
        # Self-hosted: GPU time cost
        processing_time_sec = tts["speed_sec_per_45s"] * (video_duration_sec / 45)
        tts_cost = (processing_time_sec / 3600) * tts.get("gpu_cost_per_hour", 0)

    # Lip sync cost
    if ls.get("cost_per_sec", 0) > 0:
        lipsync_cost = video_duration_sec * ls["cost_per_sec"]
    else:
        processing_time_sec = ls["speed_sec_per_45s"] * (video_duration_sec / 45)
        lipsync_cost = (processing_time_sec / 3600) * ls.get("gpu_cost_per_hour", 0)

    total = tts_cost + lipsync_cost

    # Monthly at 100 videos/day
    monthly = total * 100 * 30

    # If self-hosted, add base GPU rental
    gpu_monthly = 0
    if tts.get("gpu_cost_per_hour"):
        gpu_monthly += tts["gpu_cost_per_hour"] * 24 * 30  # ~$252
    if ls.get("gpu_cost_per_hour") and ls["gpu_cost_per_hour"] != tts.get("gpu_cost_per_hour"):
        gpu_monthly += ls["gpu_cost_per_hour"] * 24 * 30

    # For self-hosted, monthly is just the GPU rental (shared)
    if gpu_monthly > 0 and monthly < gpu_monthly:
        monthly = gpu_monthly

    speed = tts["speed_sec_per_45s"] + ls["speed_sec_per_45s"]
    quality = (tts["quality"] + ls["quality"]) / 2 if ls["quality"] > 0 else tts["quality"]

    notes = ""
    if tts.get("gpu_cost_per_hour"):
        notes += "Requires GPU server. "
    if not tts["has_voice_clone"]:
        notes += "No voice cloning (preset voices only). "

    return CostEstimate(
        provider_name=f"{tts['name']} + {ls['name']}",
        tts_provider=tts_provider,
        lipsync_provider=lipsync_provider,
        tts_cost=round(tts_cost, 4),
        lipsync_cost=round(lipsync_cost, 4),
        total_cost=round(total, 4),
        monthly_cost_100_per_day=round(monthly, 2),
        quality_score=round(quality, 1),
        speed_estimate_sec=round(speed, 1),
        notes=notes.strip(),
    )


def estimate_all(video_duration_sec: float = 45, text_length_chars: int = 900) -> list[dict]:
    """Get cost estimates for all pipeline bundles."""
    results = []
    for bundle_id, bundle in PIPELINE_BUNDLES.items():
        est = estimate_cost(video_duration_sec, text_length_chars, bundle["tts"], bundle["lipsync"])
        results.append({
            "bundle_id": bundle_id,
            "bundle_name": bundle["name"],
            "description": bundle["description"],
            **est.__dict__,
        })
    return results
