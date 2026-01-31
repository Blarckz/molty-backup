#!/usr/bin/env python3
"""
Get YouTube video transcript
Usage: python youtube-transcript.py <video_id_or_url>
"""

import sys
import re

try:
    from youtube_transcript_api import YouTubeTranscriptApi
except ImportError:
    print("Installing youtube-transcript-api...")
    import subprocess
    subprocess.run([sys.executable, "-m", "pip", "install", "youtube-transcript-api", "--user", "-q"])
    from youtube_transcript_api import YouTubeTranscriptApi

def extract_video_id(url_or_id):
    """Extract video ID from URL or return as-is."""
    patterns = [
        r'(?:v=|/)([0-9A-Za-z_-]{11}).*',
        r'^([0-9A-Za-z_-]{11})$'
    ]
    for pattern in patterns:
        match = re.search(pattern, url_or_id)
        if match:
            return match.group(1)
    return url_or_id

def get_transcript(video_id):
    """Get transcript text."""
    try:
        transcript_list = YouTubeTranscriptApi.get_transcript(video_id)
        text = ' '.join([entry['text'] for entry in transcript_list])
        return text
    except Exception as e:
        return f"Error: {e}"

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    
    video_id = extract_video_id(sys.argv[1])
    print(f"Video ID: {video_id}")
    print("-" * 40)
    
    transcript = get_transcript(video_id)
    print(transcript[:4000] + "..." if len(transcript) > 4000 else transcript)
