#!/bin/bash
# Usage: ./log-activity.sh "kind" "message"
# Example: ./log-activity.sh "file.edit" "Updated SOUL.md"

KIND="${1:-event}"
MSG="${2:-Activity logged}"
TS=$(date +%s)000

ACTIVITY_FILE="$HOME/clawd/2nd-brain/content/activity.jsonl"
mkdir -p "$(dirname "$ACTIVITY_FILE")"

echo "{\"ts\":$TS,\"kind\":\"$KIND\",\"msg\":\"$MSG\"}" >> "$ACTIVITY_FILE"
echo "Logged: $KIND - $MSG"
