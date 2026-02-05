#!/bin/bash
# Sanitize all videos in kling/
# Usage: ./batch-sanitize.sh [variations_per_video]

VARIATIONS="${1:-20}"
SCRIPTS_DIR="$(dirname "$0")"
VIDEOS_DIR="$(dirname "$SCRIPTS_DIR")/videos"

echo "=== Batch Sanitization ==="
echo "Source: $VIDEOS_DIR/kling/"
echo "Variations per video: $VARIATIONS"
echo ""

COUNT=0
shopt -s nullglob
for video in "$VIDEOS_DIR/kling"/*.mp4; do
    [ -f "$video" ] || continue
    
    BASENAME=$(basename "$video" .mp4 | sed 's/_kling$//')
    OUTPUT_DIR="$VIDEOS_DIR/final/$BASENAME"
    
    if [ -d "$OUTPUT_DIR" ] && [ "$(ls -A "$OUTPUT_DIR" 2>/dev/null)" ]; then
        echo "Skipping $BASENAME (already sanitized)"
        continue
    fi
    
    echo "Processing: $BASENAME"
    mkdir -p "$OUTPUT_DIR"
    python3 "$SCRIPTS_DIR/video-sanitizer.py" "$video" "$OUTPUT_DIR/" --variations "$VARIATIONS"
    COUNT=$((COUNT + 1))
    echo ""
done

echo "=== Done ==="
echo "Processed $COUNT videos"
echo "Output: $VIDEOS_DIR/final/"
