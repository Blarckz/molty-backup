#!/usr/bin/env python3
"""
Video Sanitizer - Create unique MD5 hashes for mass posting
Modifies videos slightly to avoid duplicate detection on TikTok/IG

Usage:
    python video-sanitizer.py input.mp4 output.mp4
    python video-sanitizer.py input.mp4 output_dir/ --variations 5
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


def get_duration(input_path: str) -> float:
    """Get video duration in seconds."""
    cmd = [
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        input_path
    ]
    result = subprocess.run(cmd, capture_output=True, text=True)
    try:
        return float(result.stdout.strip())
    except:
        return 10.0  # Default if can't detect


def sanitize_video(input_path: str, output_path: str, variation_id: int = 0) -> dict:
    """
    Create a sanitized video with unique MD5 hash.
    
    Modifications applied:
    - Slight brightness adjustment (+/-1-3%)
    - Slight saturation adjustment
    - Add invisible metadata change
    - Optional horizontal flip
    """
    
    # Random parameters for this variation
    brightness = random.uniform(-0.03, 0.03)  # -3% to +3%
    saturation = random.uniform(0.97, 1.03)  # Slight saturation change
    contrast = random.uniform(0.98, 1.02)
    flip = variation_id % 2 == 1  # Flip every other variation
    
    # Build ffmpeg filter chain
    filters = []
    
    # Color adjustments (always applied for uniqueness)
    filters.append(f"eq=brightness={brightness:.4f}:contrast={contrast:.4f}:saturation={saturation:.4f}")
    
    # Horizontal flip for some variations
    if flip:
        filters.append("hflip")
    
    filter_chain = ",".join(filters)
    
    # Random metadata to ensure unique file
    random_meta = f"variation_{variation_id}_{random.randint(10000, 99999)}"
    
    # Build ffmpeg command
    cmd = [
        "ffmpeg", "-y", "-i", input_path,
        "-vf", filter_chain,
        "-c:v", "libx264", "-preset", "fast", "-crf", "23",
        "-c:a", "aac", "-b:a", "128k",
        "-metadata", f"comment={random_meta}",
        "-movflags", "+faststart",
        output_path
    ]
    
    # Run ffmpeg
    result = subprocess.run(cmd, capture_output=True, text=True)
    
    success = result.returncode == 0 and os.path.exists(output_path) and os.path.getsize(output_path) > 0
    
    return {
        "success": success,
        "output": output_path,
        "md5": get_md5(output_path) if success else None,
        "brightness": brightness,
        "flip": flip,
        "error": result.stderr if not success else None
    }


def main():
    parser = argparse.ArgumentParser(description="Create unique video variations for mass posting")
    parser.add_argument("input", help="Input video file")
    parser.add_argument("output", help="Output file or directory")
    parser.add_argument("--variations", type=int, default=1, help="Number of variations to create")
    
    args = parser.parse_args()
    
    if not os.path.exists(args.input):
        print(f"Error: Input file not found: {args.input}")
        sys.exit(1)
    
    input_md5 = get_md5(args.input)
    print(f"Input: {args.input}")
    print(f"Input MD5: {input_md5}")
    print(f"Creating {args.variations} variation(s)...")
    print()
    
    # Determine output path(s)
    if args.variations == 1 and not args.output.endswith('/'):
        outputs = [args.output]
    else:
        os.makedirs(args.output, exist_ok=True)
        base_name = Path(args.input).stem
        outputs = [os.path.join(args.output, f"{base_name}_v{i+1}.mp4") for i in range(args.variations)]
    
    # Create variations
    results = []
    md5s = set([input_md5])
    
    for i, output_path in enumerate(outputs):
        result = sanitize_video(args.input, output_path, i)
        results.append(result)
        
        if result["success"]:
            if result["md5"] in md5s:
                print(f"⚠ Variation {i+1}: MD5 collision, regenerating...")
                # Try again with different random seed
                result = sanitize_video(args.input, output_path, i + 100)
            
            md5s.add(result["md5"])
            flip_str = " (flipped)" if result["flip"] else ""
            print(f"✓ Variation {i+1}: {Path(output_path).name}{flip_str}")
            print(f"  MD5: {result['md5']}")
        else:
            print(f"✗ Failed variation {i+1}")
            if result.get("error"):
                print(f"  Error: {result['error'][:200]}")
    
    print()
    print(f"=== Summary ===")
    print(f"Input MD5: {input_md5}")
    successful = len([r for r in results if r["success"]])
    print(f"Created {successful}/{len(outputs)} unique variations")
    
    unique_md5s = len(set([r["md5"] for r in results if r["success"]]))
    if unique_md5s == successful:
        print("✓ All MD5 hashes are unique!")
    else:
        print(f"⚠ Warning: Only {unique_md5s} unique hashes")


if __name__ == "__main__":
    main()
