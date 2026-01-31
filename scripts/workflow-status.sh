#!/bin/bash
# Show current workflow status
# Usage: ./workflow-status.sh

VIDEOS_DIR="$(dirname "$0")/../videos"

echo "=== Video Workflow Status ==="
echo "Time: $(date)"
echo ""

# Count files in each stage
SOURCE_COUNT=$(find "$VIDEOS_DIR/source" -name "*.mp4" -o -name "*.mov" 2>/dev/null | wc -l)
FRAMES_COUNT=$(find "$VIDEOS_DIR/frames" -type d -mindepth 1 2>/dev/null | wc -l)
REFS_COUNT=$(find "$VIDEOS_DIR/references" -type d -mindepth 1 2>/dev/null | wc -l)
SELECTED_COUNT=$(find "$VIDEOS_DIR/selected" -name "*.png" -o -name "*.jpg" 2>/dev/null | wc -l)
KLING_COUNT=$(find "$VIDEOS_DIR/kling" -name "*.mp4" 2>/dev/null | wc -l)
FINAL_DIRS=$(find "$VIDEOS_DIR/final" -type d -mindepth 1 2>/dev/null | wc -l)
FINAL_FILES=$(find "$VIDEOS_DIR/final" -name "*.mp4" 2>/dev/null | wc -l)

echo "Pipeline Status:"
echo "  1. Source videos:    $SOURCE_COUNT"
echo "  2. Frames extracted: $FRAMES_COUNT video(s)"
echo "  3. References:       $REFS_COUNT video(s)"
echo "  4. Selected:         $SELECTED_COUNT"
echo "  5. Kling outputs:    $KLING_COUNT"
echo "  6. Final (ready):    $FINAL_FILES files in $FINAL_DIRS batches"
echo ""

# Check for bottlenecks
if [ $SOURCE_COUNT -gt $FRAMES_COUNT ]; then
    echo "⚠ Action needed: Run batch-extract.sh ($((SOURCE_COUNT - FRAMES_COUNT)) videos pending)"
fi

if [ $KLING_COUNT -gt $FINAL_DIRS ]; then
    echo "⚠ Action needed: Run batch-sanitize.sh ($((KLING_COUNT - FINAL_DIRS)) videos pending)"
fi

if [ $SOURCE_COUNT -eq 0 ]; then
    echo "📥 Add source videos to: $VIDEOS_DIR/source/"
fi

echo ""
echo "=== Jobs ==="
python3 "$(dirname "$0")/job-tracker.py" list 2>/dev/null || echo "No jobs tracked"
