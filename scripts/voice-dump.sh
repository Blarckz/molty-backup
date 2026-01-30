#!/bin/bash
# Voice Dump Processor
# Usage: ./voice-dump.sh <audio_file> [context]

AUDIO_FILE="$1"
CONTEXT="${2:-}"

if [ -z "$AUDIO_FILE" ]; then
  echo "Usage: $0 <audio_file> [context]"
  exit 1
fi

if [ ! -f "$AUDIO_FILE" ]; then
  echo "Error: File not found: $AUDIO_FILE"
  exit 1
fi

echo "Processing: $AUDIO_FILE"

# Send to local API
RESPONSE=$(curl -s -X POST http://localhost:3000/api/voice-dump \
  -F "audio=@$AUDIO_FILE" \
  -F "context=$CONTEXT")

# Check if successful
if echo "$RESPONSE" | jq -e '.ok' > /dev/null 2>&1; then
  echo ""
  echo "=== SUMMARY ==="
  echo "$RESPONSE" | jq -r '.extracted.SUMMARY'
  echo ""
  echo "=== ACTION ITEMS ==="
  echo "$RESPONSE" | jq -r '.extracted.ACTION_ITEMS[]?' 2>/dev/null || echo "(none)"
  echo ""
  echo "=== TRANSCRIPT ==="
  echo "$RESPONSE" | jq -r '.transcript'
  echo ""
  echo "Saved to: $(echo "$RESPONSE" | jq -r '.memoryFile // "not saved"')"
else
  echo "Error: $RESPONSE"
  exit 1
fi
