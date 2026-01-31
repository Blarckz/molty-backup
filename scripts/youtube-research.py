#!/usr/bin/env python3
"""
YouTube Research Tool - Extract video info and transcripts
Usage:
    python youtube-research.py <search_query>
    python youtube-research.py --video <video_id>
    python youtube-research.py --transcript <video_id>
"""

import subprocess
import sys
import json
import os

def search_youtube(query, max_results=5):
    """Search YouTube and return video IDs and titles."""
    cmd = [
        "yt-dlp",
        f"ytsearch{max_results}:{query}",
        "--flat-playlist",
        "--dump-single-json",
        "--no-warnings"
    ]
    
    try:
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
        if result.returncode != 0:
            print(f"Error: {result.stderr}")
            return []
        
        data = json.loads(result.stdout)
        videos = []
        for entry in data.get('entries', []):
            videos.append({
                'id': entry.get('id'),
                'title': entry.get('title'),
                'duration': entry.get('duration'),
                'channel': entry.get('channel'),
                'upload_date': entry.get('upload_date')
            })
        return videos
    except Exception as e:
        print(f"Error: {e}")
        return []

def get_transcript(video_id):
    """Get auto-generated transcript for a video."""
    cmd = [
        "yt-dlp",
        f"https://youtube.com/watch?v={video_id}",
        "--write-auto-sub",
        "--sub-lang", "en",
        "--skip-download",
        "-o", f"/tmp/yt_{video_id}",
        "--no-warnings"
    ]
    
    try:
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=60)
        
        # Check for transcript file
        sub_file = f"/tmp/yt_{video_id}.en.vtt"
        if os.path.exists(sub_file):
            with open(sub_file) as f:
                content = f.read()
            os.remove(sub_file)
            
            # Clean up VTT to plain text
            lines = []
            for line in content.split('\n'):
                # Skip timestamps and headers
                if '-->' in line or line.startswith('WEBVTT') or line.strip() == '' or line[0].isdigit():
                    continue
                # Remove html-like tags
                clean = line.replace('<c>', '').replace('</c>', '').strip()
                if clean and clean not in lines[-1:]:  # Dedupe consecutive lines
                    lines.append(clean)
            
            return ' '.join(lines)
        else:
            return None
    except Exception as e:
        print(f"Error: {e}")
        return None

def main():
    if len(sys.argv) < 2:
        print(__doc__)
        return
    
    if sys.argv[1] == "--video":
        video_id = sys.argv[2]
        print(f"Video: https://youtube.com/watch?v={video_id}")
        
    elif sys.argv[1] == "--transcript":
        video_id = sys.argv[2]
        print(f"Getting transcript for {video_id}...")
        transcript = get_transcript(video_id)
        if transcript:
            print(f"\n--- Transcript ({len(transcript)} chars) ---\n")
            print(transcript[:3000] + "..." if len(transcript) > 3000 else transcript)
        else:
            print("No transcript available")
            
    else:
        query = ' '.join(sys.argv[1:])
        print(f"Searching: {query}\n")
        videos = search_youtube(query)
        
        for i, v in enumerate(videos, 1):
            mins = v['duration'] // 60 if v['duration'] else 0
            print(f"{i}. [{v['id']}] {v['title'][:60]}")
            print(f"   Channel: {v['channel']} | {mins}min | {v.get('upload_date', 'N/A')}")
            print()

if __name__ == "__main__":
    main()
