#!/usr/bin/env python3
"""
Content Audit - Analyze content in video workflow folders
Usage: python content-audit.py
"""

import os
from pathlib import Path
from datetime import datetime
import hashlib

VIDEOS_DIR = Path.home() / "clawd" / "videos"

def get_file_info(filepath):
    """Get basic info about a file."""
    stat = os.stat(filepath)
    return {
        "name": filepath.name,
        "size_mb": stat.st_size / (1024 * 1024),
        "modified": datetime.fromtimestamp(stat.st_mtime),
        "md5": get_md5(filepath) if stat.st_size < 100 * 1024 * 1024 else "skipped",  # Skip large files
    }

def get_md5(filepath):
    """Calculate MD5 hash."""
    hash_md5 = hashlib.md5()
    with open(filepath, "rb") as f:
        for chunk in iter(lambda: f.read(4096), b""):
            hash_md5.update(chunk)
    return hash_md5.hexdigest()[:12]  # Truncated for display

def scan_folder(folder, extensions=None):
    """Scan a folder for files."""
    if not folder.exists():
        return []
    
    files = []
    for f in folder.rglob("*"):
        if f.is_file():
            if extensions is None or f.suffix.lower() in extensions:
                files.append(get_file_info(f))
    return files

def main():
    print("=== Content Audit ===")
    print(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M')}")
    print(f"Videos dir: {VIDEOS_DIR}")
    print()
    
    # Define folders and their expected content
    folders = {
        "source": {"ext": [".mp4", ".mov", ".webm"], "desc": "Original viral videos"},
        "frames": {"ext": [".jpg", ".png"], "desc": "Extracted screenshots"},
        "references": {"ext": [".jpg", ".png"], "desc": "Nano Banana Pro outputs"},
        "selected": {"ext": [".jpg", ".png"], "desc": "Best references"},
        "kling": {"ext": [".mp4", ".mov"], "desc": "Motion Control outputs"},
        "final": {"ext": [".mp4"], "desc": "Sanitized variations"},
    }
    
    total_files = 0
    total_size = 0
    
    for folder_name, config in folders.items():
        folder = VIDEOS_DIR / folder_name
        files = scan_folder(folder, config["ext"])
        
        print(f"📁 {folder_name.upper()}/")
        print(f"   {config['desc']}")
        
        if files:
            size = sum(f["size_mb"] for f in files)
            total_files += len(files)
            total_size += size
            
            print(f"   Files: {len(files)}")
            print(f"   Size: {size:.1f} MB")
            
            # Show recent files
            recent = sorted(files, key=lambda x: x["modified"], reverse=True)[:3]
            if recent:
                print(f"   Recent:")
                for f in recent:
                    print(f"     - {f['name']} ({f['size_mb']:.1f}MB)")
        else:
            print(f"   Empty")
        
        print()
    
    # Summary
    print("=" * 50)
    print(f"Total files: {total_files}")
    print(f"Total size: {total_size:.1f} MB")
    
    # Check for duplicates in final folder
    final_folder = VIDEOS_DIR / "final"
    if final_folder.exists():
        final_files = scan_folder(final_folder, [".mp4"])
        if final_files:
            md5s = [f["md5"] for f in final_files if f["md5"] != "skipped"]
            unique = len(set(md5s))
            if len(md5s) > unique:
                print(f"\n⚠️ Warning: {len(md5s) - unique} duplicate MD5 hashes in final/")
            else:
                print(f"\n✅ All {len(md5s)} final videos have unique MD5 hashes")
    
    # Recommendations
    print("\n💡 Recommendations:")
    source_count = len(scan_folder(VIDEOS_DIR / "source", [".mp4", ".mov"]))
    final_count = len(scan_folder(VIDEOS_DIR / "final", [".mp4"]))
    
    if source_count == 0:
        print("   - Add source videos to start the pipeline")
    elif final_count == 0:
        print("   - Process source videos through the pipeline")
    else:
        accounts = final_count // 3  # Assuming 3 posts per account
        print(f"   - {final_count} videos ready for ~{accounts} accounts")

if __name__ == "__main__":
    main()
