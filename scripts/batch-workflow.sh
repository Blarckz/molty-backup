#!/bin/bash
# Batch Video Workflow - Process multiple source videos
# Usage: ./batch-workflow.sh videos/source/ videos/output/

set -e

SOURCE_DIR="${1:-videos/source}"
OUTPUT_DIR="${2:-videos}"

echo "=== Batch Video Workflow ==="
echo "Source: $SOURCE_DIR"
echo "Output: $OUTPUT_DIR"
echo ""

# Create output directories
mkdir -p "$OUTPUT_DIR"/{frames,references,selected,kling,final}

# Count source videos
VIDEO_COUNT=$(find "$SOURCE_DIR" -name "*.mp4" -o -name "*.mov" -o -name "*.webm" | wc -l)
echo "Found $VIDEO_COUNT videos to process"
echo ""

# Step 1: Extract screenshots from all videos
echo "=== Step 1: Extracting screenshots ==="
PROCESSED=0
shopt -s nullglob
for video in "$SOURCE_DIR"/*.mp4 "$SOURCE_DIR"/*.mov "$SOURCE_DIR"/*.webm; do
    [ -f "$video" ] || continue
    
    name=$(basename "${video%.*}")
    frame_dir="$OUTPUT_DIR/frames/$name"
    
    if [ -d "$frame_dir" ]; then
        echo "  Skipping $name (already extracted)"
        continue
    fi
    
    echo "  Processing: $name"
    SCRIPTS_DIR="$(dirname "$0")"
    python3 "$SCRIPTS_DIR/video-screenshot.py" "$video" "$frame_dir/" --count 8
    PROCESSED=$((PROCESSED + 1))
done
echo "  Extracted frames from $PROCESSED videos"
echo ""

# Step 2: Report status
echo "=== Status Report ==="
echo "Frames extracted: $(find "$OUTPUT_DIR/frames" -type d | wc -l) videos"
echo "Ready for Nano Banana Pro generation"
echo ""
echo "Next steps:"
echo "1. Upload frames to Higgsfield Nano Banana Pro"
echo "2. Generate 8 references per video"
echo "3. Save to $OUTPUT_DIR/references/"
echo "4. Use Video Pipeline dashboard for selection"
echo ""

# Create a job manifest
echo "=== Creating job manifest ==="
MANIFEST="$OUTPUT_DIR/jobs.json"
echo "[" > "$MANIFEST"
FIRST=true
shopt -s nullglob
for video in "$SOURCE_DIR"/*.mp4 "$SOURCE_DIR"/*.mov "$SOURCE_DIR"/*.webm; do
    [ -f "$video" ] || continue
    
    name=$(basename "${video%.*}")
    frame_dir="$OUTPUT_DIR/frames/$name"
    
    if [ "$FIRST" = true ]; then
        FIRST=false
    else
        echo "," >> "$MANIFEST"
    fi
    
    cat >> "$MANIFEST" << EOF
  {
    "name": "$name",
    "source": "$video",
    "frames": "$frame_dir",
    "status": "frames-extracted",
    "created": "$(date -Iseconds)"
  }
EOF
done
echo "]" >> "$MANIFEST"

echo "Job manifest created: $MANIFEST"
echo ""
echo "=== Done ==="
