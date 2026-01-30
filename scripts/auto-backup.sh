#!/bin/bash

# Backup clawdbot config & sessions
mkdir -p /home/petar/clawd/.clawdbot-backup
cp ~/.clawdbot/clawdbot.json /home/petar/clawd/.clawdbot-backup/
cp -r ~/.clawdbot/agents /home/petar/clawd/.clawdbot-backup/ 2>/dev/null || true
cp -r ~/.clawdbot/cron /home/petar/clawd/.clawdbot-backup/ 2>/dev/null || true

# Commit and push
cd /home/petar/clawd
git add -A
git commit -m "Auto-backup $(date '+%Y-%m-%d %H:%M')" 2>/dev/null || true
git push origin master 2>/dev/null || true
