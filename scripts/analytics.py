#!/usr/bin/env python3
"""
Simple analytics for video pipeline
Usage: python analytics.py
"""

import json
import os
from datetime import datetime, timedelta
from pathlib import Path

JOBS_FILE = Path.home() / "clawd" / "2nd-brain" / "content" / "video-jobs.json"
VIDEOS_DIR = Path.home() / "clawd" / "videos"

def load_jobs():
    if not JOBS_FILE.exists():
        return []
    with open(JOBS_FILE) as f:
        return json.load(f)

def count_files(directory):
    if not directory.exists():
        return 0
    return len(list(directory.glob("**/*.mp4"))) + len(list(directory.glob("**/*.mov")))

def count_images(directory):
    if not directory.exists():
        return 0
    return len(list(directory.glob("**/*.jpg"))) + len(list(directory.glob("**/*.png")))

def main():
    jobs = load_jobs()
    
    # Job stats
    total_jobs = len(jobs)
    pending = len([j for j in jobs if j.get('status') == 'pending'])
    in_progress = len([j for j in jobs if j.get('status') in ['generating-refs', 'awaiting-selection', 'processing']])
    done = len([j for j in jobs if j.get('status') == 'done'])
    failed = len([j for j in jobs if j.get('status') == 'failed'])
    
    # File stats
    source_videos = count_files(VIDEOS_DIR / "source")
    frames = count_images(VIDEOS_DIR / "frames")
    kling_outputs = count_files(VIDEOS_DIR / "kling")
    final_videos = count_files(VIDEOS_DIR / "final")
    
    print("=== Video Pipeline Analytics ===")
    print(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print()
    
    print("📋 Job Status:")
    print(f"  Total jobs:    {total_jobs}")
    print(f"  Pending:       {pending}")
    print(f"  In Progress:   {in_progress}")
    print(f"  Done:          {done}")
    print(f"  Failed:        {failed}")
    print()
    
    print("📁 Pipeline Files:")
    print(f"  Source videos: {source_videos}")
    print(f"  Frames:        {frames}")
    print(f"  Kling outputs: {kling_outputs}")
    print(f"  Final (ready): {final_videos}")
    print()
    
    # Bottleneck detection
    print("🔍 Bottleneck Analysis:")
    if source_videos > 0 and frames == 0:
        print("  ⚠️ Source videos waiting - run batch-extract.sh")
    elif kling_outputs > 0 and final_videos == 0:
        print("  ⚠️ Kling outputs waiting - run batch-sanitize.sh")
    elif source_videos == 0:
        print("  📥 Add source videos to get started")
    else:
        print("  ✅ Pipeline flowing")
    
    # Capacity estimate
    if final_videos > 0:
        # Estimate how many accounts can be fed
        accounts_coverable = final_videos // 3  # 3 posts per account
        print()
        print("📊 Capacity:")
        print(f"  Videos ready: {final_videos}")
        print(f"  Can feed ~{accounts_coverable} accounts (3 posts each)")

if __name__ == "__main__":
    main()
