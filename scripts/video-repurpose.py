#!/usr/bin/env python3
"""
Video Repurpose Script - Generate unique versions for IG reupload

Usage:
  python3 video-repurpose.py input.mp4 --count 10
  python3 video-repurpose.py input.mp4 --count 5 --output-dir ./variants
"""

import subprocess
import random
import string
import os
import sys
import argparse
from datetime import datetime, timedelta

# Fake device metadata options
DEVICES = [
    "iPhone 15 Pro",
    "iPhone 14 Pro Max", 
    "iPhone 13",
    "Samsung Galaxy S24",
    "Samsung Galaxy S23 Ultra",
    "Google Pixel 8 Pro",
    "OnePlus 12",
]

SOFTWARE = [
    "Instagram",
    "CapCut",
    "InShot", 
    "Adobe Premiere",
    "VN Video Editor",
]

def random_date(days_back=14):
    """Generate random date within last N days."""
    delta = timedelta(days=random.randint(0, days_back), 
                      hours=random.randint(0, 23),
                      minutes=random.randint(0, 59))
    dt = datetime.now() - delta
    return dt.strftime("%Y-%m-%dT%H:%M:%S")

def generate_variant(input_path, output_path, variant_num):
    """Generate one unique variant of the video."""
    
    # Random parameters
    speed = random.uniform(1.02, 1.04)
    crop_top = random.uniform(0.01, 0.03)
    crop_bottom = random.uniform(0.01, 0.03)
    crop_left = random.uniform(0.01, 0.03)
    crop_right = random.uniform(0.01, 0.03)
    brightness = random.uniform(-0.05, 0.08)
    saturation = random.uniform(0.92, 1.12)
    noise_strength = random.randint(5, 12)
    bitrate = random.uniform(3.5, 5.0)
    
    # Fake metadata
    device = random.choice(DEVICES)
    software = random.choice(SOFTWARE)
    creation_date = random_date()
    
    print(f"\n🎬 Variant {variant_num}:")
    print(f"   Speed: {speed:.3f}x")
    print(f"   Crop: T{crop_top:.1%} B{crop_bottom:.1%} L{crop_left:.1%} R{crop_right:.1%}")
    print(f"   Brightness: {brightness:+.1%}, Saturation: {saturation:.0%}")
    print(f"   Noise: {noise_strength}, Bitrate: {bitrate:.1f}M")
    print(f"   Device: {device}, Date: {creation_date}")
    
    # Build FFmpeg filter chain
    # Crop calculation: crop=out_w:out_h:x:y
    crop_filter = f"crop=iw*{1-crop_left-crop_right}:ih*{1-crop_top-crop_bottom}:iw*{crop_left}:ih*{crop_top}"
    
    # Video filters
    vf_filters = [
        crop_filter,
        "scale=1080:1920:force_original_aspect_ratio=decrease",
        "pad=1080:1920:(ow-iw)/2:(oh-ih)/2",
        f"eq=brightness={brightness}:saturation={saturation}",
        f"noise=alls={noise_strength}:allf=t",
    ]
    
    # Audio filter for speed (atempo for audio, setpts for video)
    # Speed up video: setpts=PTS/speed, audio: atempo=speed
    vf_filters.insert(0, f"setpts=PTS/{speed}")
    af_filter = f"atempo={speed}"
    
    vf = ",".join(vf_filters)
    
    # FFmpeg command
    cmd = [
        "ffmpeg", "-y", "-i", input_path,
        "-vf", vf,
        "-af", af_filter,
        "-c:v", "libx264",
        "-preset", "medium",
        "-b:v", f"{bitrate}M",
        "-c:a", "aac",
        "-b:a", "128k",
        "-map_metadata", "-1",  # Strip all metadata
        "-metadata", f"creation_time={creation_date}",
        "-metadata", f"encoder={software}",
        "-metadata", f"comment=Filmed on {device}",
        "-movflags", "+faststart",
        output_path
    ]
    
    result = subprocess.run(cmd, capture_output=True, text=True)
    
    if result.returncode == 0:
        size_mb = os.path.getsize(output_path) / (1024*1024)
        print(f"   ✅ Saved: {output_path} ({size_mb:.1f}MB)")
        return True
    else:
        print(f"   ❌ Failed: {result.stderr[-200:]}")
        return False

def main():
    parser = argparse.ArgumentParser(description='Generate unique video variants for IG')
    parser.add_argument('input', help='Input video file')
    parser.add_argument('--count', '-n', type=int, default=10, help='Number of variants (default: 10)')
    parser.add_argument('--output-dir', '-o', default=None, help='Output directory (default: same as input)')
    
    args = parser.parse_args()
    
    if not os.path.exists(args.input):
        print(f"❌ Input file not found: {args.input}")
        sys.exit(1)
    
    # Setup output directory
    if args.output_dir:
        os.makedirs(args.output_dir, exist_ok=True)
        output_dir = args.output_dir
    else:
        output_dir = os.path.dirname(args.input) or "."
    
    base_name = os.path.splitext(os.path.basename(args.input))[0]
    
    print(f"🎥 Video Repurpose Tool")
    print(f"   Input: {args.input}")
    print(f"   Output: {output_dir}/")
    print(f"   Variants: {args.count}")
    
    success = 0
    for i in range(1, args.count + 1):
        output_path = os.path.join(output_dir, f"{base_name}_v{i}.mp4")
        if generate_variant(args.input, output_path, i):
            success += 1
    
    print(f"\n🏁 Done! {success}/{args.count} variants created")

if __name__ == "__main__":
    main()
