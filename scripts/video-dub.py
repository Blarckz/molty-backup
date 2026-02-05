#!/usr/bin/env python3
"""
Video Dubbing Pipeline
Translates video speech to another language with lip sync.

Usage:
    python video-dub.py <video_file> --to <language>
    python video-dub.py video.mp4 --to spanish
    python video-dub.py video.mp4 --to german --voice "Rachel"

Pipeline:
    1. Extract audio (ffmpeg)
    2. Transcribe (Groq Whisper)
    3. Translate (Claude)
    4. Generate voice (ElevenLabs)
    5. Lip sync (Replicate sync/lipsync-2)

Required env vars:
    GROQ_API_KEY - for transcription
    ELEVENLABS_API_KEY - for voice synthesis
    REPLICATE_API_TOKEN - for lip sync
"""

import os
import sys
import json
import argparse
import subprocess
import tempfile
import time
from pathlib import Path
import requests

# API Keys from environment
GROQ_API_KEY = os.environ.get('GROQ_API_KEY')
ELEVENLABS_API_KEY = os.environ.get('ELEVENLABS_API_KEY') or 'sk_cdabf45097ad349e1e8fae54b512bcdd5fe8bcb31afd0962'
REPLICATE_API_TOKEN = os.environ.get('REPLICATE_API_TOKEN')

def check_dependencies():
    """Check all required tools and API keys."""
    errors = []
    
    # Check ffmpeg
    try:
        subprocess.run(['ffmpeg', '-version'], capture_output=True)
    except FileNotFoundError:
        errors.append("ffmpeg not found - install with: apt install ffmpeg")
    
    # Check API keys
    if not GROQ_API_KEY:
        errors.append("GROQ_API_KEY not set")
    if not ELEVENLABS_API_KEY:
        errors.append("ELEVENLABS_API_KEY not set")
    if not REPLICATE_API_TOKEN:
        errors.append("REPLICATE_API_TOKEN not set - get free at replicate.com")
    
    if errors:
        print("❌ Missing dependencies:")
        for e in errors:
            print(f"   • {e}")
        sys.exit(1)
    
    print("✅ All dependencies OK")

def extract_audio(video_path: str, output_path: str) -> str:
    """Extract audio from video using ffmpeg."""
    print(f"📤 Extracting audio from {video_path}...")
    
    cmd = [
        'ffmpeg', '-i', video_path,
        '-vn', '-acodec', 'libmp3lame', '-q:a', '2',
        '-y', output_path
    ]
    
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        raise Exception(f"ffmpeg failed: {result.stderr}")
    
    print(f"   ✅ Audio saved to {output_path}")
    return output_path

def transcribe_audio(audio_path: str) -> dict:
    """Transcribe audio using Groq Whisper API."""
    print(f"🎤 Transcribing audio...")
    
    url = "https://api.groq.com/openai/v1/audio/transcriptions"
    
    with open(audio_path, 'rb') as f:
        response = requests.post(
            url,
            headers={"Authorization": f"Bearer {GROQ_API_KEY}"},
            files={"file": (Path(audio_path).name, f, "audio/mpeg")},
            data={
                "model": "whisper-large-v3",
                "response_format": "verbose_json"
            }
        )
    
    if response.status_code != 200:
        raise Exception(f"Groq transcription failed: {response.text}")
    
    result = response.json()
    text = result.get('text', '')
    language = result.get('language', 'unknown')
    
    print(f"   ✅ Transcribed ({language}): {text[:100]}...")
    return {"text": text, "language": language}

def translate_text(text: str, target_lang: str) -> str:
    """Translate text using OpenAI-compatible API (Groq)."""
    print(f"🌍 Translating to {target_lang}...")
    
    # Use Groq's LLM for translation (free, fast)
    response = requests.post(
        "https://api.groq.com/openai/v1/chat/completions",
        headers={
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json"
        },
        json={
            "model": "llama-3.3-70b-versatile",
            "messages": [
                {"role": "system", "content": f"You are a translator. Translate the following text to {target_lang}. Output ONLY the translated text, nothing else."},
                {"role": "user", "content": text}
            ],
            "temperature": 0.3
        }
    )
    
    if response.status_code != 200:
        raise Exception(f"Translation failed: {response.text}")
    
    translated = response.json()['choices'][0]['message']['content'].strip()
    print(f"   ✅ Translated: {translated[:100]}...")
    return translated

def generate_voice(text: str, voice: str = "Rachel", output_path: str = None) -> str:
    """Generate speech using ElevenLabs API."""
    print(f"🔊 Generating voice ({voice})...")
    
    # ElevenLabs voices (common ones)
    voice_ids = {
        "rachel": "21m00Tcm4TlvDq8ikWAM",
        "domi": "AZnzlk1XvdvUeBnXmlld",
        "bella": "EXAVITQu4vr4xnSDxMaL",
        "antoni": "ErXwobaYiN019PkySvjV",
        "elli": "MF3mGyEYCl7XYWbV9V6O",
        "josh": "TxGEqnHWrfWFTfGW9XjX",
        "arnold": "VR6AewLTigWG4xSOukaG",
        "adam": "pNInz6obpgDQGcFmaJgB",
        "sam": "yoZ06aMxZJJ28mfd3POQ",
    }
    
    voice_id = voice_ids.get(voice.lower(), voice_ids["rachel"])
    
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}"
    
    response = requests.post(
        url,
        headers={
            "xi-api-key": ELEVENLABS_API_KEY,
            "Content-Type": "application/json"
        },
        json={
            "text": text,
            "model_id": "eleven_multilingual_v2",
            "voice_settings": {
                "stability": 0.5,
                "similarity_boost": 0.75
            }
        }
    )
    
    if response.status_code != 200:
        raise Exception(f"ElevenLabs failed: {response.text}")
    
    if output_path is None:
        output_path = tempfile.mktemp(suffix='.mp3')
    
    with open(output_path, 'wb') as f:
        f.write(response.content)
    
    print(f"   ✅ Voice saved to {output_path}")
    return output_path

def upload_to_replicate(file_path: str) -> str:
    """Upload file to Replicate and get URL."""
    # Use tmpfiles.org for temporary hosting (more reliable)
    print(f"      Uploading {Path(file_path).name}...")
    with open(file_path, 'rb') as f:
        response = requests.post(
            'https://tmpfiles.org/api/v1/upload',
            files={'file': f}
        )
    if response.status_code == 200:
        data = response.json()
        if data.get('status') == 'success':
            # Convert tmpfiles.org URL to direct download URL
            url = data['data']['url']
            # https://tmpfiles.org/1234/file.mp4 -> https://tmpfiles.org/dl/1234/file.mp4
            url = url.replace('tmpfiles.org/', 'tmpfiles.org/dl/')
            return url
    
    # Fallback: try 0x0.st
    print("      Trying backup upload...")
    with open(file_path, 'rb') as f:
        response = requests.post(
            'https://0x0.st',
            files={'file': f}
        )
    if response.status_code == 200:
        return response.text.strip()
    
    raise Exception(f"File upload failed: {response.text}")

def lipsync_video(video_path: str, audio_path: str, output_path: str) -> str:
    """Apply lip sync using Replicate API (sync/lipsync-2)."""
    print(f"👄 Applying lip sync...")
    
    # Upload files to get URLs
    print("   📤 Uploading video...")
    video_url = upload_to_replicate(video_path)
    print("   📤 Uploading audio...")
    audio_url = upload_to_replicate(audio_path)
    
    # Start prediction using model endpoint (auto-resolves version)
    print("   🚀 Starting lip sync...")
    response = requests.post(
        "https://api.replicate.com/v1/models/sync/lipsync-2/predictions",
        headers={
            "Authorization": f"Bearer {REPLICATE_API_TOKEN}",
            "Content-Type": "application/json"
        },
        json={
            "input": {
                "video": video_url,
                "audio": audio_url
            }
        }
    )
    
    if response.status_code not in [200, 201]:
        raise Exception(f"Replicate API failed: {response.text}")
    
    prediction = response.json()
    prediction_id = prediction.get('id')
    
    # Poll for completion
    print("   ⏳ Processing (this may take a minute)...")
    while True:
        time.sleep(5)
        status_response = requests.get(
            f"https://api.replicate.com/v1/predictions/{prediction_id}",
            headers={"Authorization": f"Bearer {REPLICATE_API_TOKEN}"}
        )
        status = status_response.json()
        
        if status.get('status') == 'succeeded':
            output_url = status.get('output')
            break
        elif status.get('status') == 'failed':
            raise Exception(f"Lip sync failed: {status.get('error')}")
        
        print(f"      Status: {status.get('status')}...")
    
    # Download result
    print("   📥 Downloading result...")
    video_response = requests.get(output_url)
    with open(output_path, 'wb') as f:
        f.write(video_response.content)
    
    print(f"   ✅ Lip-synced video saved to {output_path}")
    return output_path

def main():
    parser = argparse.ArgumentParser(description='Dub video to another language with lip sync')
    parser.add_argument('video', help='Input video file')
    parser.add_argument('--to', '-t', required=True, help='Target language (e.g., spanish, german, french)')
    parser.add_argument('--voice', '-v', default='Rachel', help='ElevenLabs voice (Rachel, Josh, Bella, etc.)')
    parser.add_argument('--output', '-o', help='Output file path')
    parser.add_argument('--keep-temp', action='store_true', help='Keep temporary files')
    
    args = parser.parse_args()
    
    # Check dependencies
    check_dependencies()
    
    video_path = Path(args.video)
    if not video_path.exists():
        print(f"❌ Video not found: {video_path}")
        sys.exit(1)
    
    # Output path
    if args.output:
        output_path = args.output
    else:
        output_path = video_path.stem + f"_{args.to}" + video_path.suffix
    
    # Create temp directory
    with tempfile.TemporaryDirectory() as tmpdir:
        try:
            # 1. Extract audio
            audio_path = os.path.join(tmpdir, 'audio.mp3')
            extract_audio(str(video_path), audio_path)
            
            # 2. Transcribe
            transcription = transcribe_audio(audio_path)
            
            # 3. Translate
            translated = translate_text(transcription['text'], args.to)
            
            # 4. Generate voice
            new_audio_path = os.path.join(tmpdir, 'translated_audio.mp3')
            generate_voice(translated, args.voice, new_audio_path)
            
            # 5. Lip sync
            lipsync_video(str(video_path), new_audio_path, output_path)
            
            print(f"\n🎉 Done! Output: {output_path}")
            
        except Exception as e:
            print(f"\n❌ Error: {e}")
            sys.exit(1)

if __name__ == '__main__':
    main()
