#!/usr/bin/env python3
"""
Video Dubbing GUI
Translates video speech to another language with lip sync.

Features:
- Drag & drop video upload
- Auto language detection
- Voice selection from ElevenLabs library
- Real-time progress
- Preview & download result

Requirements:
    pip install gradio requests

Usage:
    python video-dub-gui.py
    (Opens in browser at http://localhost:7860)
"""

import os
import sys
import json
import subprocess
import tempfile
import time
import threading
from pathlib import Path
from datetime import datetime

try:
    import gradio as gr
    import requests
except ImportError:
    print("Installing required packages...")
    subprocess.run([sys.executable, "-m", "pip", "install", "gradio", "requests", "-q"])
    import gradio as gr
    import requests

# API Keys (hardcoded for convenience)
GROQ_API_KEY = os.environ.get('GROQ_API_KEY') or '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'
ELEVENLABS_API_KEY = os.environ.get('ELEVENLABS_API_KEY') or 'sk_cdabf45097ad349e1e8fae54b512bcdd5fe8bcb31afd0962'
REPLICATE_API_TOKEN = os.environ.get('REPLICATE_API_TOKEN') or 'r8_PdD7CBaFVaEGzZYC3EBstKJd0ddia982QDRXY'

# Supported languages
LANGUAGES = [
    "Spanish", "French", "German", "Italian", "Portuguese", "Polish",
    "Dutch", "Russian", "Japanese", "Chinese", "Korean", "Arabic",
    "Hindi", "Turkish", "Swedish", "Norwegian", "Danish", "Finnish",
    "Greek", "Czech", "Romanian", "Hungarian", "Croatian", "Serbian",
    "Bulgarian", "Ukrainian", "Vietnamese", "Thai", "Indonesian", "Malay"
]

# Cache for voices
VOICES_CACHE = None

def check_api_keys():
    """Check if all API keys are configured."""
    missing = []
    if not GROQ_API_KEY:
        missing.append("GROQ_API_KEY")
    if not ELEVENLABS_API_KEY:
        missing.append("ELEVENLABS_API_KEY")
    if not REPLICATE_API_TOKEN:
        missing.append("REPLICATE_API_TOKEN")
    return missing

def get_elevenlabs_voices():
    """Fetch available voices from ElevenLabs API."""
    global VOICES_CACHE
    
    if VOICES_CACHE is not None:
        return VOICES_CACHE
    
    if not ELEVENLABS_API_KEY:
        return {"Rachel (Default)": "21m00Tcm4TlvDq8ikWAM"}
    
    try:
        response = requests.get(
            "https://api.elevenlabs.io/v1/voices",
            headers={"xi-api-key": ELEVENLABS_API_KEY}
        )
        if response.status_code == 200:
            voices = response.json().get('voices', [])
            VOICES_CACHE = {
                f"{v['name']} ({v.get('labels', {}).get('accent', 'neutral')})": v['voice_id']
                for v in voices
            }
            return VOICES_CACHE
    except Exception as e:
        print(f"Failed to fetch voices: {e}")
    
    # Fallback to default voices
    VOICES_CACHE = {
        "Rachel (American)": "21m00Tcm4TlvDq8ikWAM",
        "Domi (American)": "AZnzlk1XvdvUeBnXmlld",
        "Bella (American)": "EXAVITQu4vr4xnSDxMaL",
        "Antoni (American)": "ErXwobaYiN019PkySvjV",
        "Elli (American)": "MF3mGyEYCl7XYWbV9V6O",
        "Josh (American)": "TxGEqnHWrfWFTfGW9XjX",
        "Arnold (American)": "VR6AewLTigWG4xSOukaG",
        "Adam (American)": "pNInz6obpgDQGcFmaJgB",
        "Sam (American)": "yoZ06aMxZJJ28mfd3POQ",
    }
    return VOICES_CACHE

def extract_audio(video_path: str, output_path: str) -> str:
    """Extract audio from video using ffmpeg."""
    cmd = [
        'ffmpeg', '-i', video_path,
        '-vn', '-acodec', 'libmp3lame', '-q:a', '2',
        '-y', output_path
    ]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        raise Exception(f"ffmpeg failed: {result.stderr}")
    return output_path

def transcribe_audio(audio_path: str) -> dict:
    """Transcribe audio using Groq Whisper API."""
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
        raise Exception(f"Transcription failed: {response.text}")
    
    result = response.json()
    return {
        "text": result.get('text', ''),
        "language": result.get('language', 'unknown')
    }

def translate_text(text: str, target_lang: str) -> str:
    """Translate text using Groq LLM."""
    response = requests.post(
        "https://api.groq.com/openai/v1/chat/completions",
        headers={
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json"
        },
        json={
            "model": "llama-3.3-70b-versatile",
            "messages": [
                {
                    "role": "system",
                    "content": f"You are a translator. Translate the following text to {target_lang}. "
                               f"Output ONLY the translated text, nothing else. "
                               f"Preserve the tone, emotion, and speaking style."
                },
                {"role": "user", "content": text}
            ],
            "temperature": 0.3
        }
    )
    
    if response.status_code != 200:
        raise Exception(f"Translation failed: {response.text}")
    
    return response.json()['choices'][0]['message']['content'].strip()

def clone_voice_from_audio(audio_path: str, name: str = "cloned_voice") -> str:
    """Clone a voice from audio sample using ElevenLabs Instant Voice Cloning."""
    url = "https://api.elevenlabs.io/v1/voices/add"
    
    with open(audio_path, 'rb') as f:
        response = requests.post(
            url,
            headers={"xi-api-key": ELEVENLABS_API_KEY},
            data={
                "name": name,
                "description": "Auto-cloned voice for dubbing"
            },
            files={"files": (Path(audio_path).name, f, "audio/mpeg")}
        )
    
    if response.status_code != 200:
        raise Exception(f"Voice cloning failed: {response.text}")
    
    return response.json().get("voice_id")

def delete_cloned_voice(voice_id: str):
    """Delete a cloned voice to clean up."""
    try:
        requests.delete(
            f"https://api.elevenlabs.io/v1/voices/{voice_id}",
            headers={"xi-api-key": ELEVENLABS_API_KEY}
        )
    except:
        pass  # Ignore errors on cleanup

def speech_to_speech(audio_path: str, voice_id: str, output_path: str,
                     stability: float = 0.5, similarity: float = 0.75,
                     style: float = 0.0) -> str:
    """Convert speech using ElevenLabs Speech-to-Speech (preserves cadence)."""
    url = f"https://api.elevenlabs.io/v1/speech-to-speech/{voice_id}"
    
    with open(audio_path, 'rb') as f:
        response = requests.post(
            url,
            headers={"xi-api-key": ELEVENLABS_API_KEY},
            data={
                "model_id": "eleven_multilingual_sts_v2",
                "voice_settings": json.dumps({
                    "stability": stability,
                    "similarity_boost": similarity,
                    "style": style
                })
            },
            files={"audio": (Path(audio_path).name, f, "audio/mpeg")}
        )
    
    if response.status_code != 200:
        raise Exception(f"Speech-to-Speech failed: {response.text}")
    
    with open(output_path, 'wb') as f:
        f.write(response.content)
    
    return output_path

def generate_voice(text: str, voice_id: str, output_path: str, 
                   stability: float = 0.5, similarity: float = 0.75, 
                   style: float = 0.0, speaker_boost: bool = True) -> str:
    """Generate speech using ElevenLabs API with advanced settings."""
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
                "stability": stability,
                "similarity_boost": similarity,
                "style": style,
                "use_speaker_boost": speaker_boost
            }
        }
    )
    
    if response.status_code != 200:
        raise Exception(f"Voice generation failed: {response.text}")
    
    with open(output_path, 'wb') as f:
        f.write(response.content)
    
    return output_path

def upload_file(file_path: str) -> str:
    """Upload file and get URL."""
    # Try tmpfiles.org first
    try:
        with open(file_path, 'rb') as f:
            response = requests.post(
                'https://tmpfiles.org/api/v1/upload',
                files={'file': f}
            )
        if response.status_code == 200:
            data = response.json()
            if data.get('status') == 'success':
                url = data['data']['url']
                url = url.replace('tmpfiles.org/', 'tmpfiles.org/dl/')
                return url
    except:
        pass
    
    # Fallback to 0x0.st
    with open(file_path, 'rb') as f:
        response = requests.post('https://0x0.st', files={'file': f})
    if response.status_code == 200:
        return response.text.strip()
    
    raise Exception("File upload failed")

def lipsync_video(video_path: str, audio_path: str, output_path: str, progress_callback=None) -> str:
    """Apply lip sync using Fal.ai API (faster & cheaper than Replicate)."""
    
    FAL_API_KEY = os.environ.get('FAL_KEY') or 'cbb184e7-c9a0-4767-ac68-b806c85f2949:8b379a2a7f1ef5e04e0a36ee2faa16e5'
    
    if progress_callback:
        progress_callback("Uploading video...")
    video_url = upload_file(video_path)
    
    if progress_callback:
        progress_callback("Uploading audio...")
    audio_url = upload_file(audio_path)
    
    if progress_callback:
        progress_callback("Starting lip sync (Fal.ai)...")
    
    # Submit to Fal.ai
    response = requests.post(
        "https://queue.fal.run/fal-ai/sync-lipsync",
        headers={
            "Authorization": f"Key {FAL_API_KEY}",
            "Content-Type": "application/json"
        },
        json={
            "video_url": video_url,
            "audio_url": audio_url
        }
    )
    
    if response.status_code not in [200, 201]:
        raise Exception(f"Fal.ai API failed: {response.text}")
    
    result = response.json()
    request_id = result.get('request_id')
    
    if not request_id:
        # Synchronous response
        output_url = result.get('video', {}).get('url') or result.get('output', {}).get('url')
        if output_url:
            if progress_callback:
                progress_callback("Downloading result...")
            video_response = requests.get(output_url)
            with open(output_path, 'wb') as f:
                f.write(video_response.content)
            return output_path
    
    # Poll for completion
    while True:
        time.sleep(3)
        status_response = requests.get(
            f"https://queue.fal.run/fal-ai/sync-lipsync/requests/{request_id}/status",
            headers={"Authorization": f"Key {FAL_API_KEY}"}
        )
        status = status_response.json()
        
        current_status = status.get('status')
        if progress_callback:
            progress_callback(f"Lip sync: {current_status}...")
        
        if current_status == 'COMPLETED':
            # Get result
            result_response = requests.get(
                f"https://queue.fal.run/fal-ai/sync-lipsync/requests/{request_id}",
                headers={"Authorization": f"Key {FAL_API_KEY}"}
            )
            result_data = result_response.json()
            output_url = result_data.get('video', {}).get('url') or result_data.get('output', {}).get('url')
            break
        elif current_status == 'FAILED':
            raise Exception(f"Lip sync failed: {status.get('error')}")
    
    # Download result
    if progress_callback:
        progress_callback("Downloading result...")
    
    video_response = requests.get(output_url)
    with open(output_path, 'wb') as f:
        f.write(video_response.content)
    
    return output_path

def process_video(video_file, target_language, voice_name, clone_voice, use_sts,
                   stability, similarity, style, speaker_boost, progress=gr.Progress()):
    """Main processing function."""
    
    # Check API keys
    missing = check_api_keys()
    if missing:
        return None, f"❌ Missing API keys: {', '.join(missing)}\n\nSet them as environment variables before running."
    
    if video_file is None:
        return None, "❌ Please upload a video file"
    
    voices = get_elevenlabs_voices()
    voice_id = voices.get(voice_name, "21m00Tcm4TlvDq8ikWAM")
    
    # Create output directory
    output_dir = Path.home() / "tools" / "dubbed"
    output_dir.mkdir(parents=True, exist_ok=True)
    
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    output_filename = f"dubbed_{target_language.lower()}_{timestamp}.mp4"
    output_path = str(output_dir / output_filename)
    
    log_messages = []
    
    def log(msg):
        log_messages.append(msg)
        return "\n".join(log_messages)
    
    try:
        with tempfile.TemporaryDirectory() as tmpdir:
            # Step 1: Extract audio
            progress(0.1, desc="Extracting audio...")
            log("📤 Extracting audio from video...")
            audio_path = os.path.join(tmpdir, 'audio.mp3')
            extract_audio(video_file, audio_path)
            log("✅ Audio extracted")
            
            # Step 2: Transcribe
            progress(0.2, desc="Transcribing...")
            log("🎤 Transcribing audio...")
            transcription = transcribe_audio(audio_path)
            detected_lang = transcription['language']
            original_text = transcription['text']
            log(f"✅ Transcribed ({detected_lang})")
            log(f"   Original: {original_text[:100]}...")
            
            # Step 3: Translate
            progress(0.4, desc="Translating...")
            log(f"🌍 Translating to {target_language}...")
            translated_text = translate_text(original_text, target_language)
            log(f"✅ Translated")
            log(f"   Result: {translated_text[:100]}...")
            
            # Step 4: Generate voice
            progress(0.5, desc="Generating voice...")
            
            cloned_voice_id = None
            if clone_voice or use_sts:
                log("🧬 Cloning voice from original video...")
                try:
                    cloned_voice_id = clone_voice_from_audio(audio_path, f"dub_clone_{timestamp}")
                    log("✅ Voice cloned successfully")
                except Exception as e:
                    log(f"⚠️ Voice cloning failed: {e}")
                    log("   Falling back to selected voice...")
                    cloned_voice_id = None
            
            new_audio_path = os.path.join(tmpdir, 'translated_audio.mp3')
            
            if use_sts and cloned_voice_id:
                # Speech-to-Speech approach: TTS first, then convert with cloned voice
                log("🔊 Generating intermediate TTS...")
                intermediate_audio = os.path.join(tmpdir, 'intermediate_tts.mp3')
                generate_voice(translated_text, voice_id, intermediate_audio,
                              stability=0.5, similarity=0.5, style=0.0, speaker_boost=True)
                
                log("🎭 Applying Speech-to-Speech (preserves natural cadence)...")
                speech_to_speech(intermediate_audio, cloned_voice_id, new_audio_path,
                                stability=stability, similarity=similarity, style=style)
                log("✅ Speech-to-Speech complete")
            else:
                # Standard TTS approach
                use_voice_id = cloned_voice_id if cloned_voice_id else voice_id
                log(f"🔊 Generating voice ({voice_name if not cloned_voice_id else 'Cloned Voice'})...")
                generate_voice(translated_text, use_voice_id, new_audio_path, 
                              stability=stability, similarity=similarity, 
                              style=style, speaker_boost=speaker_boost)
                log("✅ Voice generated")
            
            # Cleanup cloned voice
            if cloned_voice_id:
                delete_cloned_voice(cloned_voice_id)
                log("🧹 Cleaned up cloned voice")
            
            # Step 5: Lip sync
            progress(0.6, desc="Applying lip sync...")
            log("👄 Applying lip sync (this takes 1-2 minutes)...")
            
            def update_progress(msg):
                log(f"   {msg}")
            
            lipsync_video(video_file, new_audio_path, output_path, update_progress)
            log("✅ Lip sync complete")
            
            progress(1.0, desc="Done!")
            log(f"\n🎉 Done! Saved to: {output_path}")
            
            return output_path, "\n".join(log_messages)
            
    except Exception as e:
        log(f"\n❌ Error: {str(e)}")
        return None, "\n".join(log_messages)

def preview_voice(voice_name, preview_lang):
    """Generate a voice preview sample."""
    voices = get_elevenlabs_voices()
    voice_id = voices.get(voice_name, "21m00Tcm4TlvDq8ikWAM")
    
    # Sample text in different languages
    samples = {
        "English": "Hello! This is a preview of how I sound. I can speak naturally in many languages.",
        "Spanish": "¡Hola! Esta es una vista previa de cómo sueno. Puedo hablar naturalmente en muchos idiomas.",
        "French": "Bonjour! Ceci est un aperçu de ma voix. Je peux parler naturellement dans plusieurs langues.",
        "German": "Hallo! Dies ist eine Vorschau meiner Stimme. Ich kann natürlich in vielen Sprachen sprechen.",
        "Croatian": "Bok! Ovo je pregled kako zvučim. Mogu govoriti prirodno na mnogo jezika.",
        "Italian": "Ciao! Questa è un'anteprima di come parlo. Posso parlare naturalmente in molte lingue.",
        "Portuguese": "Olá! Esta é uma prévia de como eu falo. Posso falar naturalmente em muitos idiomas.",
        "Japanese": "こんにちは！これは私の声のプレビューです。多くの言語で自然に話すことができます。",
        "Chinese": "你好！这是我声音的预览。我可以用多种语言自然地说话。",
        "Korean": "안녕하세요! 제 목소리 미리보기입니다. 여러 언어로 자연스럽게 말할 수 있습니다.",
    }
    
    text = samples.get(preview_lang, samples["English"])
    
    try:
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
            return None, f"❌ Preview failed: {response.text}"
        
        # Save to temp file
        preview_path = os.path.join(tempfile.gettempdir(), "voice_preview.mp3")
        with open(preview_path, 'wb') as f:
            f.write(response.content)
        
        return preview_path, f"✅ Playing: {voice_name}"
    except Exception as e:
        return None, f"❌ Error: {str(e)}"

def create_ui():
    """Create the Gradio interface."""
    
    # Get voices for dropdown
    voices = get_elevenlabs_voices()
    voice_choices = list(voices.keys())
    
    preview_languages = ["English", "Spanish", "French", "German", "Croatian", "Italian", "Portuguese", "Japanese", "Chinese", "Korean"]
    
    with gr.Blocks(title="Video Dubbing Studio") as app:
        gr.Markdown("""
        # 🎬 Video Dubbing Studio
        
        Translate and dub videos to any language with AI lip sync.
        
        **Pipeline:** Transcribe → Translate → Voice Clone → Lip Sync
        """)
        
        with gr.Row():
            with gr.Column(scale=1):
                video_input = gr.Video(label="📹 Upload Video", sources=["upload"])
                
                target_lang = gr.Dropdown(
                    choices=LANGUAGES,
                    value="Spanish",
                    label="🌍 Target Language"
                )
                
                voice_select = gr.Dropdown(
                    choices=voice_choices,
                    value=voice_choices[0] if voice_choices else "Rachel (Default)",
                    label="🎙️ Voice (ignored if cloning)"
                )
                
                with gr.Row():
                    preview_lang = gr.Dropdown(
                        choices=preview_languages,
                        value="English",
                        label="Preview Language",
                        scale=2
                    )
                    preview_btn = gr.Button("🔊 Preview Voice", scale=1)
                
                preview_audio = gr.Audio(label="Voice Preview", type="filepath")
                preview_status = gr.Textbox(label="", max_lines=1, show_label=False)
                
                gr.Markdown("### 🧬 Voice Cloning")
                clone_voice = gr.Checkbox(
                    label="Clone voice from input video (sounds like the same person)",
                    value=False
                )
                use_sts = gr.Checkbox(
                    label="🎭 Use Speech-to-Speech (better cadence, +$0.10)",
                    value=False
                )
                
                gr.Markdown("### 🎛️ Voice Settings (optimized for natural sound)")
                with gr.Row():
                    stability = gr.Slider(0, 1, value=0.35, step=0.05, 
                        label="Stability (lower=natural/expressive, higher=monotone)")
                    similarity = gr.Slider(0, 1, value=0.80, step=0.05,
                        label="Similarity (voice match)")
                with gr.Row():
                    style = gr.Slider(0, 1, value=0.50, step=0.05,
                        label="Style (emotional range)")
                    speaker_boost = gr.Checkbox(label="Speaker Boost (clarity)", value=True)
                
                process_btn = gr.Button("🚀 Start Dubbing", variant="primary", size="lg")
            
            with gr.Column(scale=1):
                video_output = gr.Video(label="📺 Result")
                log_output = gr.Textbox(label="📋 Progress Log", lines=15, max_lines=20)
        
        preview_btn.click(
            fn=preview_voice,
            inputs=[voice_select, preview_lang],
            outputs=[preview_audio, preview_status]
        )
        
        # Check API keys on load
        missing_keys = check_api_keys()
        if missing_keys:
            gr.Markdown(f"""
            ⚠️ **Missing API Keys:** {', '.join(missing_keys)}
            
            Set them in PowerShell before running:
            ```
            $env:GROQ_API_KEY="your_key"
            $env:ELEVENLABS_API_KEY="your_key"
            $env:REPLICATE_API_TOKEN="your_key"
            ```
            """)
        
        process_btn.click(
            fn=process_video,
            inputs=[video_input, target_lang, voice_select, clone_voice, use_sts,
                    stability, similarity, style, speaker_boost],
            outputs=[video_output, log_output]
        )
        
        gr.Markdown("""
        ---
        **🎯 Tips for Natural Sound:**
        - **Stability 0.30-0.40** = more natural, varied intonation (current: 0.35)
        - **Stability 0.70+** = monotone/robotic (avoid for natural speech)
        - **Style 0.50+** = more emotional expression
        - **Speech-to-Speech** = preserves original cadence (recommended!)
        
        **📹 Video Tips:**
        - Best with clear speech and good audio quality
        - Lip sync works best on front-facing talking head videos
        - Processing takes 1-3 minutes depending on video length
        
        **🎤 Voices:** Using ElevenLabs multilingual v2 (supports 29 languages)
        
        **💡 If still robotic:** Try even lower stability (0.25-0.30) or different voice
        """)
    
    return app

if __name__ == "__main__":
    # Check for ffmpeg
    try:
        subprocess.run(['ffmpeg', '-version'], capture_output=True)
    except FileNotFoundError:
        print("❌ ffmpeg not found. Install it first:")
        print("   Windows: winget install ffmpeg")
        print("   Mac: brew install ffmpeg")
        print("   Linux: apt install ffmpeg")
        sys.exit(1)
    
    print("🎬 Starting Video Dubbing Studio...")
    print("   Opening in browser at http://localhost:7860")
    
    app = create_ui()
    # Output directory
    output_dir = Path.home() / "tools" / "dubbed"
    output_dir.mkdir(parents=True, exist_ok=True)
    
    # Try multiple ports in case one is busy
    for port in [7860, 7861, 7862, 7863, 7864]:
        try:
            app.launch(
                server_name="127.0.0.1",
                server_port=port,
                share=False,
                inbrowser=True,
                allowed_paths=[str(output_dir), str(Path.home() / "tools")]
            )
            break
        except OSError:
            print(f"Port {port} busy, trying next...")
            continue
