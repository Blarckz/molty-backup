#!/bin/bash
# Daily PostgreSQL backup for RedditPulse
BACKUP_DIR="/home/petar/clawd/redditpulse/backups"
TIMESTAMP=$(date +%Y-%m-%d_%H%M)
mkdir -p "$BACKUP_DIR"

# Dump database
PGPASSWORD=redditpulse pg_dump -U redditpulse -h localhost redditpulse | gzip > "$BACKUP_DIR/redditpulse_$TIMESTAMP.sql.gz"

# Keep only last 7 days of backups
find "$BACKUP_DIR" -name "*.sql.gz" -mtime +7 -delete

echo "Backup completed: redditpulse_$TIMESTAMP.sql.gz"
