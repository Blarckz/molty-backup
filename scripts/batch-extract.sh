#!/bin/bash
# Extract frames from all videos in source/
# Usage: ./batch-extract.sh

SCRIPTS_DIR="$(dirname "$0")"
VIDEOS_DIR="$(dirname "$SCRIPTS_DIR")/videos"

echo "=== Batch Frame Extraction ==="
echo "Source: $VIDEOS_DIR/source/"
echo ""

COUNT=0
shopt -s nullglob
for video in "$VIDEOS_DIR"/source/*.mp4 "$VIDEOS_DIR"/source/*.mov "$VIDEOS_DIR"/source/*.MP4 "$VIDEOS_DIR"/source/*.MOV; do
    [ -f "$video" ] || continue
    
    BASENAME=$(basename "$video" | sed 's/\.[^.]*$//')
    OUTPUT_DIR="$VIDEOS_DIR/frames/$BASENAME"
    
    if [ -d "$OUTPUT_DIR" ]; then
        echo "Skipping $BASENAME (already extracted)"
        continue
    fi
    
    echo "Processing: $BASENAME"
    mkdir -p "$OUTPUT_DIR"
    python3 "$SCRIPTS_DIR/video-screenshot.py" "$video" "$OUTPUT_DIR/" --count 8
    COUNT=$((COUNT + 1))
    echo ""
done

echo "=== Done ==="
echo "Processed $COUNT videos"
echo "Frames saved to: $VIDEOS_DIR/frames/"
