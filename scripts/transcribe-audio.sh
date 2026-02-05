#!/bin/bash
# Audio transcription via Whisper
# Usage: transcribe-audio.sh <audio_file> [language]

AUDIO_FILE="$1"
LANG="${2:-hr}"  # Default to Croatian

if [ -z "$AUDIO_FILE" ] || [ ! -f "$AUDIO_FILE" ]; then
    echo "Error: Audio file not found: $AUDIO_FILE" >&2
    exit 1
fi

# Check if pip has whisper, if not try to install it
if ! pip list | grep -q "openai-whisper"; then
  echo "Installing whisper..."
  pip install --user openai-whisper
fi

# Run whisper, output to stdout
python -c "
import whisper
import sys
import warnings
warnings.filterwarnings('ignore')

model = whisper.load_model('small')
result = model.transcribe('$AUDIO_FILE', language='$LANG')
print(result['text'].strip())
" 2>/dev/null
