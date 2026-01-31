#!/bin/bash
# Daily summary of all operations
# Usage: ./daily-summary.sh

SCRIPTS_DIR="$(dirname "$0")"

echo "=========================================="
echo "   DAILY OPERATIONS SUMMARY"
echo "   $(date '+%Y-%m-%d %H:%M:%S')"
echo "=========================================="
echo ""

# Video Pipeline
echo "📹 VIDEO PIPELINE"
echo "------------------"
python3 "$SCRIPTS_DIR/analytics.py" 2>/dev/null | grep -A20 "Pipeline Files:" | head -10
echo ""

# Job Status
echo "📋 JOB TRACKER"
echo "--------------"
python3 "$SCRIPTS_DIR/job-tracker.py" list 2>/dev/null | head -10
echo ""

# Content Ideas
echo "💡 TODAY'S CONTENT IDEAS"
echo "------------------------"
python3 "$SCRIPTS_DIR/content-ideas.py" 3 2>/dev/null | grep -A1 "Hook:"
echo ""

# Workflow Status
echo "🔄 WORKFLOW STATUS"
echo "------------------"
"$SCRIPTS_DIR/workflow-status.sh" 2>/dev/null | grep -A10 "Pipeline Status:"
echo ""

echo "=========================================="
echo "Run specific tools:"
echo "  ./workflow-status.sh    - Pipeline details"
echo "  ./analytics.py          - Full analytics"  
echo "  ./content-ideas.py 10   - More content ideas"
echo "=========================================="
