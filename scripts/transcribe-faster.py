#!/usr/bin/env python3
"""Fast audio transcription using faster-whisper."""
import sys
from faster_whisper import WhisperModel

def transcribe(audio_path: str, model_size: str = "small", language: str = "hr"):
    # Use int8 for speed on CPU
    model = WhisperModel(model_size, device="cpu", compute_type="int8")
    segments, info = model.transcribe(audio_path, language=language, beam_size=5)
    
    text_parts = []
    for segment in segments:
        text_parts.append(segment.text.strip())
    
    return " ".join(text_parts)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: transcribe-faster.py <audio_file> [model_size] [language]", file=sys.stderr)
        sys.exit(1)
    
    audio_file = sys.argv[1]
    model_size = sys.argv[2] if len(sys.argv) > 2 else "small"
    language = sys.argv[3] if len(sys.argv) > 3 else "hr"
    
    result = transcribe(audio_file, model_size, language)
    print(result)
