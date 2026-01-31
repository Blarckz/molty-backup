#!/bin/bash
# Fast transcription using Groq Whisper API (free, fast, high quality)
# Usage: transcribe-groq.sh <audio_file> [language]

AUDIO_FILE="$1"
# Don't force language - auto-detect works better for mixed Croatian/English

if [ -z "$AUDIO_FILE" ]; then
    echo "Usage: $0 <audio_file> [language]" >&2
    exit 1
fi

if [ -z "$GROQ_API_KEY" ]; then
    GROQ_API_KEY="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"
fi

# Convert ogg to mp3 if needed (Groq prefers mp3)
EXT="${AUDIO_FILE##*.}"
if [ "$EXT" = "ogg" ] || [ "$EXT" = "oga" ]; then
    TMP_FILE="/tmp/groq-audio-$$.mp3"
    ffmpeg -y -i "$AUDIO_FILE" -acodec libmp3lame -q:a 2 "$TMP_FILE" 2>/dev/null
    AUDIO_FILE="$TMP_FILE"
fi

# Call Groq Whisper API
RESPONSE=$(curl -s "https://api.groq.com/openai/v1/audio/transcriptions" \
    -H "Authorization: Bearer $GROQ_API_KEY" \
    -F "file=@$AUDIO_FILE" \
    -F "model=whisper-large-v3-turbo" \
    -F "response_format=text")

# Cleanup temp file
[ -n "$TMP_FILE" ] && rm -f "$TMP_FILE"

echo "$RESPONSE"
