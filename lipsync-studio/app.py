"""LipSync Studio — Video Dubbing Pipeline Dashboard.

Run with: uvicorn app:app --host 0.0.0.0 --port 8080
"""

import asyncio
import json
import os
import shutil
import time
import uuid
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

load_dotenv()

# Import pipeline modules
from pipeline import cost as cost_module
from pipeline.transcribe import extract_audio, get_video_duration, transcribe
from pipeline.translate import translate, LANGUAGE_NAMES
from pipeline.tts import synthesize
from pipeline.lipsync import apply_lipsync, replace_audio_only

app = FastAPI(title="LipSync Studio", version="2.0.0")

# Directories
UPLOAD_DIR = Path("uploads")
OUTPUT_DIR = Path("outputs")
VOICE_DIR = Path("voice_samples")
UPLOAD_DIR.mkdir(exist_ok=True)
OUTPUT_DIR.mkdir(exist_ok=True)
VOICE_DIR.mkdir(exist_ok=True)

# In-memory job tracker
jobs: dict[str, dict] = {}

# Stats tracker
stats = {
    "total_processed": 0,
    "total_cost": 0.0,
    "total_duration_sec": 0.0,
    "started_at": time.time(),
}


@app.get("/", response_class=HTMLResponse)
async def index():
    """Serve the dashboard."""
    return Path("static/index.html").read_text()


@app.get("/research", response_class=HTMLResponse)
async def research():
    """Serve the research dashboard."""
    return Path("static/research-dashboard.html").read_text()


@app.get("/api/health")
async def health():
    """Health check with provider status."""
    provider_status = {}
    
    # Check which API keys are configured
    provider_status["openai"] = bool(os.getenv("OPENAI_API_KEY"))
    provider_status["fish_audio"] = bool(os.getenv("FISH_AUDIO_API_KEY"))
    provider_status["elevenlabs"] = bool(os.getenv("ELEVENLABS_API_KEY"))
    provider_status["fal_ai"] = bool(os.getenv("FAL_API_KEY"))
    provider_status["deepl"] = bool(os.getenv("DEEPL_API_KEY"))
    
    # Check self-hosted endpoints
    try:
        from providers.xtts_local import check_health as xtts_health
        provider_status["xtts_local"] = await xtts_health()
    except Exception:
        provider_status["xtts_local"] = False
    
    try:
        from providers.musetalk_local import check_health as mt_health
        provider_status["musetalk_local"] = await mt_health()
    except Exception:
        provider_status["musetalk_local"] = False

    # Check ffmpeg
    import subprocess
    try:
        subprocess.run(["ffmpeg", "-version"], capture_output=True, timeout=5)
        provider_status["ffmpeg"] = True
    except Exception:
        provider_status["ffmpeg"] = False

    return {
        "status": "ok",
        "providers": provider_status,
        "stats": stats,
        "active_jobs": sum(1 for j in jobs.values() if j["status"] == "processing"),
    }


@app.get("/api/languages")
async def get_languages():
    """Get available target languages."""
    return {"languages": LANGUAGE_NAMES}


@app.get("/api/providers")
async def get_providers():
    """Get available TTS and lip sync providers with status."""
    tts_providers = {}
    for k, v in cost_module.TTS_COSTS.items():
        tts_providers[k] = {
            "name": v["name"],
            "quality": v["quality"],
            "has_voice_clone": v["has_voice_clone"],
            "languages": v.get("languages", []),
        }
    
    lipsync_providers = {}
    for k, v in cost_module.LIPSYNC_COSTS.items():
        lipsync_providers[k] = {
            "name": v["name"],
            "quality": v["quality"],
        }

    return {
        "tts": tts_providers,
        "lipsync": lipsync_providers,
        "bundles": cost_module.PIPELINE_BUNDLES,
    }


@app.get("/api/cost-estimate")
async def get_cost_estimate(
    duration: float = 45,
    chars: int = 900,
    tts_provider: Optional[str] = None,
    lipsync_provider: Optional[str] = None,
):
    """Get cost estimates for all bundles or a specific combo."""
    if tts_provider and lipsync_provider:
        est = cost_module.estimate_cost(duration, chars, tts_provider, lipsync_provider)
        return est.__dict__
    return {"estimates": cost_module.estimate_all(duration, chars)}


@app.post("/api/upload-voice")
async def upload_voice_sample(file: UploadFile = File(...), name: str = Form("default")):
    """Upload a voice sample for cloning."""
    safe_name = name.replace(" ", "_").lower()
    ext = Path(file.filename).suffix or ".wav"
    dest = VOICE_DIR / f"{safe_name}{ext}"
    with open(dest, "wb") as f:
        shutil.copyfileobj(file.file, f)
    return {"voice_sample": str(dest), "name": safe_name}


@app.get("/api/voice-samples")
async def list_voice_samples():
    """List uploaded voice samples."""
    samples = []
    for f in VOICE_DIR.iterdir():
        if f.suffix in (".wav", ".mp3", ".ogg", ".m4a"):
            samples.append({"name": f.stem, "path": str(f), "size": f.stat().st_size})
    return {"samples": samples}


@app.get("/api/voice-sample-audio/{filename}")
async def serve_voice_sample(filename: str):
    """Serve a voice sample file for preview/playback."""
    safe_path = VOICE_DIR / filename
    if not safe_path.exists() or not safe_path.is_file():
        raise HTTPException(404, "Voice sample not found")
    # Security: ensure the path is within VOICE_DIR
    if not str(safe_path.resolve()).startswith(str(VOICE_DIR.resolve())):
        raise HTTPException(403, "Access denied")
    return FileResponse(safe_path)


@app.post("/api/process")
async def process_video(
    video: UploadFile = File(...),
    target_language: str = Form("fr"),
    tts_provider: str = Form("fish_audio"),
    lipsync_provider: str = Form("none"),
    voice_sample: str = Form(""),
    voice_id: str = Form(""),
    translation_method: str = Form("openai"),
    transcription_method: str = Form("api"),
):
    """Start processing a video through the dubbing pipeline."""
    job_id = str(uuid.uuid4())[:8]
    job_dir = OUTPUT_DIR / job_id
    job_dir.mkdir(parents=True, exist_ok=True)

    video_path = job_dir / f"input{Path(video.filename).suffix}"
    with open(video_path, "wb") as f:
        shutil.copyfileobj(video.file, f)

    jobs[job_id] = {
        "id": job_id,
        "status": "queued",
        "step": "uploaded",
        "progress": 0,
        "video_path": str(video_path),
        "target_language": target_language,
        "tts_provider": tts_provider,
        "lipsync_provider": lipsync_provider,
        "voice_sample": voice_sample,
        "voice_id": voice_id,
        "translation_method": translation_method,
        "transcription_method": transcription_method,
        "created_at": time.time(),
        "steps": {},
        "error": None,
        "output_path": None,
    }

    asyncio.create_task(run_pipeline(job_id))
    return {"job_id": job_id, "status": "queued"}


@app.post("/api/batch")
async def batch_process(
    videos: list[UploadFile] = File(...),
    target_language: str = Form("fr"),
    tts_provider: str = Form("fish_audio"),
    lipsync_provider: str = Form("none"),
    voice_sample: str = Form(""),
    voice_id: str = Form(""),
    translation_method: str = Form("openai"),
    transcription_method: str = Form("api"),
):
    """Batch process multiple videos."""
    batch_id = str(uuid.uuid4())[:8]
    job_ids = []

    for video in videos:
        job_id = f"{batch_id}-{len(job_ids)}"
        job_dir = OUTPUT_DIR / job_id
        job_dir.mkdir(parents=True, exist_ok=True)

        video_path = job_dir / f"input{Path(video.filename).suffix}"
        with open(video_path, "wb") as f:
            shutil.copyfileobj(video.file, f)

        jobs[job_id] = {
            "id": job_id,
            "batch_id": batch_id,
            "status": "queued",
            "step": "uploaded",
            "progress": 0,
            "video_path": str(video_path),
            "filename": video.filename,
            "target_language": target_language,
            "tts_provider": tts_provider,
            "lipsync_provider": lipsync_provider,
            "voice_sample": voice_sample,
            "voice_id": voice_id,
            "translation_method": translation_method,
            "transcription_method": transcription_method,
            "created_at": time.time(),
            "steps": {},
            "error": None,
            "output_path": None,
        }
        job_ids.append(job_id)

    # Process sequentially to avoid overloading
    asyncio.create_task(run_batch(job_ids))

    return {"batch_id": batch_id, "job_ids": job_ids, "count": len(job_ids)}


async def run_batch(job_ids: list[str]):
    """Run a batch of jobs sequentially."""
    for job_id in job_ids:
        await run_pipeline(job_id)


async def run_pipeline(job_id: str):
    """Execute the full dubbing pipeline."""
    job = jobs[job_id]
    job_dir = OUTPUT_DIR / job_id

    try:
        job["status"] = "processing"
        start_time = time.time()

        # Step 1: Get video duration
        job["step"] = "analyzing"
        job["progress"] = 5
        duration = await get_video_duration(job["video_path"])
        job["steps"]["duration"] = duration

        # Step 2: Extract audio
        job["step"] = "extracting_audio"
        job["progress"] = 10
        audio_path = str(job_dir / "original_audio.wav")
        await extract_audio(job["video_path"], audio_path)
        job["steps"]["audio_path"] = audio_path

        # Step 3: Transcribe
        job["step"] = "transcribing"
        job["progress"] = 25
        transcript = await transcribe(audio_path, method=job["transcription_method"])
        job["steps"]["transcript"] = transcript["text"]
        job["steps"]["source_language"] = transcript["language"]

        # Step 4: Translate
        job["step"] = "translating"
        job["progress"] = 40
        translated_text = await translate(
            transcript["text"],
            target_language=job["target_language"],
            source_language=transcript["language"],
            method=job["translation_method"],
        )
        job["steps"]["translated_text"] = translated_text

        # Step 5: TTS
        job["step"] = "synthesizing_voice"
        job["progress"] = 60
        dubbed_audio_path = str(job_dir / "dubbed_audio.wav")
        voice_sample_path = job["voice_sample"] if job["voice_sample"] else audio_path
        await synthesize(
            text=translated_text,
            output_path=dubbed_audio_path,
            provider=job["tts_provider"],
            voice_id=job["voice_id"] if job["voice_id"] else None,
            voice_sample_path=voice_sample_path,
            language=job["target_language"],
        )
        job["steps"]["dubbed_audio"] = dubbed_audio_path

        # Step 6: Lip sync
        job["step"] = "lip_syncing"
        job["progress"] = 80
        output_path = str(job_dir / "output.mp4")
        await apply_lipsync(
            video_path=job["video_path"],
            audio_path=dubbed_audio_path,
            output_path=output_path,
            provider=job["lipsync_provider"],
        )

        # Step 7: Done!
        elapsed = time.time() - start_time
        job["step"] = "complete"
        job["progress"] = 100
        job["status"] = "done"
        job["output_path"] = output_path
        job["steps"]["elapsed_sec"] = round(elapsed, 1)

        # Cost estimate
        char_count = len(translated_text)
        est = cost_module.estimate_cost(
            duration, char_count,
            job["tts_provider"], job["lipsync_provider"]
        )
        job["steps"]["cost_estimate"] = est.__dict__

        # Update global stats
        stats["total_processed"] += 1
        stats["total_cost"] += est.total_cost
        stats["total_duration_sec"] += duration

    except ValueError as e:
        # Missing API keys or config — provide a helpful message
        job["status"] = "error"
        job["error"] = f"Configuration error: {e}"
        job["step"] = "failed"
        import traceback
        job["steps"]["traceback"] = traceback.format_exc()

    except Exception as e:
        job["status"] = "error"
        job["error"] = str(e)
        job["step"] = "failed"
        import traceback
        job["steps"]["traceback"] = traceback.format_exc()


@app.get("/api/job/{job_id}")
async def get_job_status(job_id: str):
    """Get job status and progress."""
    if job_id not in jobs:
        raise HTTPException(404, "Job not found")
    return jobs[job_id]


@app.get("/api/jobs")
async def list_jobs():
    """List all jobs, newest first."""
    sorted_jobs = sorted(jobs.values(), key=lambda j: j["created_at"], reverse=True)
    return {"jobs": sorted_jobs}


@app.get("/api/batch/{batch_id}")
async def get_batch_status(batch_id: str):
    """Get status of all jobs in a batch."""
    batch_jobs = [j for j in jobs.values() if j.get("batch_id") == batch_id]
    if not batch_jobs:
        raise HTTPException(404, "Batch not found")
    
    done = sum(1 for j in batch_jobs if j["status"] == "done")
    failed = sum(1 for j in batch_jobs if j["status"] == "error")
    total = len(batch_jobs)

    return {
        "batch_id": batch_id,
        "total": total,
        "done": done,
        "failed": failed,
        "progress": round(done / total * 100) if total > 0 else 0,
        "jobs": batch_jobs,
    }


@app.get("/api/download/{job_id}")
async def download_output(job_id: str):
    """Download the output video."""
    if job_id not in jobs:
        raise HTTPException(404, "Job not found")
    job = jobs[job_id]
    if job["status"] != "done" or not job["output_path"]:
        raise HTTPException(400, "Job not complete")
    return FileResponse(job["output_path"], filename=f"dubbed_{job_id}.mp4")


@app.delete("/api/job/{job_id}")
async def delete_job(job_id: str):
    """Delete a job and its files."""
    if job_id not in jobs:
        raise HTTPException(404, "Job not found")
    job_dir = OUTPUT_DIR / job_id
    if job_dir.exists():
        shutil.rmtree(job_dir)
    del jobs[job_id]
    return {"deleted": job_id}


@app.get("/api/stats")
async def get_stats():
    """Get usage statistics."""
    active = sum(1 for j in jobs.values() if j["status"] == "processing")
    done = sum(1 for j in jobs.values() if j["status"] == "done")
    failed = sum(1 for j in jobs.values() if j["status"] == "error")

    return {
        **stats,
        "active_jobs": active,
        "completed_jobs": done,
        "failed_jobs": failed,
        "uptime_sec": round(time.time() - stats["started_at"]),
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8080)
