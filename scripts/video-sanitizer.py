#!/usr/bin/env python3
"""
Video Sanitizer - Create unique MD5 hashes for mass posting
Modifies videos slightly to avoid duplicate detection on TikTok/IG

Usage:
    python video-sanitizer.py input.mp4 output.mp4 [--variations 5]
    python video-sanitizer.py input.mp4 output_dir/ --batch
"""

import subprocess
import sys
import os
import hashlib
import random
import argparse
from pathlib import Path


def get_md5(filepath: str) -> str:
    """Calculate MD5 hash of a file."""
    hash_md5 = hashlib.md5()
    with open(filepath, "rb") as f:
        for chunk in iter(lambda: f.read(4096), b""):
            hash_md5.update(chunk)
    return hash_md5.hexdigest()


def sanitize_video(input_path: str, output_path: str, variation_id: int = 0) -> dict:
    """
    Create a sanitized video with unique MD5 hash.
    
    Modifications applied:
    - Slight brightness adjustment (+/-1-3%)
    - Slight speed change (0.98x-1.02x)
    - Trim 0.1-0.5 seconds from end
    - Optional horizontal flip
    """
    
    # Random parameters for this variation
    brightness = random.uniform(-0.03, 0.03)  # -3% to +3%
    speed = random.uniform(0.98, 1.02)  # 98% to 102%
    trim_end = random.uniform(0.1, 0.5)  # Trim 0.1-0.5 seconds
    flip = variation_id % 2 == 1  # Flip every other variation
    
    # Build ffmpeg filter chain
    filters = []
    
    # Brightness adjustment
    if brightness != 0:
        filters.append(f"eq=brightness={brightness:.3f}")
    
    # Speed adjustment (video)
    if speed != 1.0:
        filters.append(f"setpts={1/speed:.4f}*PTS")
    
    # Horizontal flip
    if flip:
        filters.append("hflip")
    
    filter_chain = ",".join(filters) if filters else "null"
    
    # Audio speed adjustment
    audio_filter = f"atempo={speed:.4f}" if speed != 1.0 else "anull"
    
    # Build ffmpeg command
    cmd = [
        "ffmpeg", "-y", "-i", input_path,
        "-vf", filter_chain,
        "-af", audio_filter,
        "-t", f"-{trim_end:.2f}",  # Trim from end
        "-c:v", "libx264", "-preset", "fast",
        "-c:a", "aac",
        "-movflags", "+faststart",
        output_path
    ]
    
    # Run ffmpeg
    result = subprocess.run(cmd, capture_output=True, text=True)
    
    if result.returncode != 0:
        return {"success": False, "error": result.stderr}
    
    return {
        "success": True,
        "input": input_path,
        "output": output_path,
        "input_md5": get_md5(input_path),
        "output_md5": get_md5(output_path),
        "modifications": {
            "brightness": f"{brightness*100:.1f}%",
            "speed": f"{speed:.2f}x",
            "trim_end": f"{trim_end:.2f}s",
            "flipped": flip
        }
    }


def create_variations(input_path: str, output_dir: str, count: int = 5) -> list:
    """Create multiple sanitized variations of a video."""
    
    results = []
    input_name = Path(input_path).stem
    
    for i in range(count):
        output_path = os.path.join(output_dir, f"{input_name}_v{i+1}.mp4")
        result = sanitize_video(input_path, output_path, variation_id=i)
        results.append(result)
        
        if result["success"]:
            print(f"✓ Created variation {i+1}: {result['output_md5'][:8]}...")
        else:
            print(f"✗ Failed variation {i+1}: {result.get('error', 'Unknown error')[:50]}...")
    
    return results


def main():
    parser = argparse.ArgumentParser(description="Sanitize videos for unique MD5 hashes")
    parser.add_argument("input", help="Input video file")
    parser.add_argument("output", help="Output file or directory (with --batch)")
    parser.add_argument("--variations", type=int, default=1, help="Number of variations to create")
    parser.add_argument("--batch", action="store_true", help="Create multiple variations in output directory")
    
    args = parser.parse_args()
    
    if not os.path.exists(args.input):
        print(f"Error: Input file not found: {args.input}")
        sys.exit(1)
    
    if args.batch or args.variations > 1:
        # Create output directory if needed
        os.makedirs(args.output, exist_ok=True)
        results = create_variations(args.input, args.output, args.variations)
        
        print(f"\n=== Summary ===")
        print(f"Input MD5: {get_md5(args.input)}")
        print(f"Created {len([r for r in results if r['success']])} unique variations")
        
        # Show all unique MD5s
        md5s = [r['output_md5'] for r in results if r['success']]
        if len(md5s) == len(set(md5s)):
            print("✓ All MD5 hashes are unique!")
        else:
            print("⚠ Warning: Some MD5 hashes may be duplicated")
    else:
        # Single file sanitization
        result = sanitize_video(args.input, args.output)
        
        if result["success"]:
            print(f"✓ Sanitized video created")
            print(f"  Input MD5:  {result['input_md5']}")
            print(f"  Output MD5: {result['output_md5']}")
            print(f"  Modifications: {result['modifications']}")
        else:
            print(f"✗ Failed: {result.get('error', 'Unknown error')}")
            sys.exit(1)


if __name__ == "__main__":
    main()
