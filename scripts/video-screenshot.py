#!/usr/bin/env python3
"""
Video Screenshot Extractor
Extract frames from videos for Nano Banana Pro reference generation

Usage:
    python video-screenshot.py input.mp4 output_dir/ --count 8
    python video-screenshot.py input.mp4 output_dir/ --timestamps "0:05,0:15,0:25"
"""

import subprocess
import sys
import os
import argparse
from pathlib import Path


def get_video_duration(video_path: str) -> float:
    """Get video duration in seconds using ffprobe."""
    cmd = [
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        video_path
    ]
    result = subprocess.run(cmd, capture_output=True, text=True)
    return float(result.stdout.strip())


def extract_frame(video_path: str, output_path: str, timestamp: float) -> bool:
    """Extract a single frame at a specific timestamp."""
    cmd = [
        "ffmpeg", "-y",
        "-ss", str(timestamp),
        "-i", video_path,
        "-vframes", "1",
        "-q:v", "2",  # High quality JPEG
        output_path
    ]
    result = subprocess.run(cmd, capture_output=True, text=True)
    return result.returncode == 0


def extract_screenshots(
    video_path: str, 
    output_dir: str, 
    count: int = 8,
    timestamps: list = None
) -> list:
    """
    Extract multiple screenshots from a video.
    
    If timestamps provided, use those.
    Otherwise, distribute evenly across the video duration.
    """
    
    os.makedirs(output_dir, exist_ok=True)
    video_name = Path(video_path).stem
    
    results = []
    
    if timestamps:
        # Use provided timestamps
        times = timestamps
    else:
        # Distribute evenly across video
        duration = get_video_duration(video_path)
        # Skip first and last 5% of video (often not useful frames)
        start = duration * 0.05
        end = duration * 0.95
        interval = (end - start) / (count - 1) if count > 1 else 0
        times = [start + (i * interval) for i in range(count)]
    
    for i, t in enumerate(times):
        output_path = os.path.join(output_dir, f"{video_name}_frame_{i+1:02d}.jpg")
        success = extract_frame(video_path, output_path, t)
        
        result = {
            "timestamp": t,
            "output": output_path,
            "success": success
        }
        results.append(result)
        
        if success:
            print(f"✓ Frame {i+1}/{len(times)} at {t:.2f}s → {Path(output_path).name}")
        else:
            print(f"✗ Failed frame {i+1} at {t:.2f}s")
    
    return results


def parse_timestamps(timestamp_str: str) -> list:
    """Parse timestamp string like '0:05,0:15,0:25' or '5,15,25'."""
    timestamps = []
    for ts in timestamp_str.split(","):
        ts = ts.strip()
        if ":" in ts:
            # Format: M:SS or H:MM:SS
            parts = ts.split(":")
            if len(parts) == 2:
                timestamps.append(int(parts[0]) * 60 + float(parts[1]))
            elif len(parts) == 3:
                timestamps.append(int(parts[0]) * 3600 + int(parts[1]) * 60 + float(parts[2]))
        else:
            timestamps.append(float(ts))
    return timestamps


def main():
    parser = argparse.ArgumentParser(description="Extract screenshots from video for AI reference")
    parser.add_argument("input", help="Input video file")
    parser.add_argument("output", help="Output directory for screenshots")
    parser.add_argument("--count", type=int, default=8, help="Number of screenshots to extract (default: 8)")
    parser.add_argument("--timestamps", type=str, help="Specific timestamps (e.g., '0:05,0:15,0:25')")
    
    args = parser.parse_args()
    
    if not os.path.exists(args.input):
        print(f"Error: Input file not found: {args.input}")
        sys.exit(1)
    
    timestamps = None
    if args.timestamps:
        timestamps = parse_timestamps(args.timestamps)
        print(f"Using {len(timestamps)} specified timestamps")
    else:
        print(f"Extracting {args.count} evenly distributed frames")
    
    results = extract_screenshots(
        args.input, 
        args.output, 
        count=args.count,
        timestamps=timestamps
    )
    
    successful = len([r for r in results if r["success"]])
    print(f"\n=== Summary ===")
    print(f"Extracted {successful}/{len(results)} screenshots to {args.output}")


if __name__ == "__main__":
    main()
