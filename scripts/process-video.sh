#!/bin/bash
# Process a single video through the pipeline
# Usage: ./process-video.sh source_video.mp4 num_variations

set -e

SOURCE="$1"
VARIATIONS="${2:-20}"

if [ -z "$SOURCE" ]; then
    echo "Usage: ./process-video.sh source_video.mp4 [num_variations]"
    exit 1
fi

if [ ! -f "$SOURCE" ]; then
    echo "Error: File not found: $SOURCE"
    exit 1
fi

BASENAME=$(basename "$SOURCE" .mp4)
SCRIPTS_DIR="$(dirname "$0")"
VIDEOS_DIR="$(dirname "$SCRIPTS_DIR")/videos"

echo "=== Processing: $BASENAME ==="
echo "Variations: $VARIATIONS"
echo ""

# Step 1: Extract frames
echo "Step 1: Extracting screenshots..."
mkdir -p "$VIDEOS_DIR/frames/$BASENAME"
python3 "$SCRIPTS_DIR/video-screenshot.py" "$SOURCE" "$VIDEOS_DIR/frames/$BASENAME/" --count 8

echo ""
echo "Step 2: MANUAL - Generate references in Nano Banana Pro"
echo "  Upload frames from: $VIDEOS_DIR/frames/$BASENAME/"
echo "  Save references to: $VIDEOS_DIR/references/$BASENAME/"
echo ""
echo "Step 3: MANUAL - Select best reference"
echo "  Move best to: $VIDEOS_DIR/selected/${BASENAME}_selected.png"
echo ""
echo "Step 4: MANUAL - Run Kling Motion Control"
echo "  Source video: $SOURCE"
echo "  Reference: $VIDEOS_DIR/selected/${BASENAME}_selected.png"
echo "  Save output to: $VIDEOS_DIR/kling/${BASENAME}_kling.mp4"
echo ""
read -p "Press Enter when Kling output is ready, or Ctrl+C to exit..."

# Step 5: Sanitize
KLING_OUTPUT="$VIDEOS_DIR/kling/${BASENAME}_kling.mp4"
if [ ! -f "$KLING_OUTPUT" ]; then
    echo "Error: Kling output not found: $KLING_OUTPUT"
    exit 1
fi

echo ""
echo "Step 5: Creating $VARIATIONS sanitized variations..."
mkdir -p "$VIDEOS_DIR/final/$BASENAME"
python3 "$SCRIPTS_DIR/video-sanitizer.py" "$KLING_OUTPUT" "$VIDEOS_DIR/final/$BASENAME/" --variations "$VARIATIONS"

echo ""
echo "=== Complete! ==="
echo "Output: $VIDEOS_DIR/final/$BASENAME/"
echo "Files ready for distribution to accounts."
