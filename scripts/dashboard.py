#!/usr/bin/env python3
"""
Quick Dashboard - Show status of all systems
Usage: python dashboard.py
"""

import json
from datetime import datetime
from pathlib import Path
import subprocess
import os

def get_git_status():
    """Get git repo status."""
    try:
        result = subprocess.run(["git", "status", "--porcelain"], 
                              capture_output=True, text=True, cwd=Path.home() / "clawd")
        changed = len(result.stdout.strip().split('\n')) if result.stdout.strip() else 0
        return {"changed_files": changed}
    except:
        return {"changed_files": "unknown"}

def get_activity_stats():
    """Get recent activity stats."""
    activity_file = Path.home() / "clawd" / "2nd-brain" / "content" / "activity.jsonl"
    if not activity_file.exists():
        return {"total": 0, "today": 0}
    
    total = 0
    today = 0
    today_start = datetime.now().replace(hour=0, minute=0, second=0).timestamp() * 1000
    
    with open(activity_file) as f:
        for line in f:
            if line.strip():
                total += 1
                try:
                    entry = json.loads(line)
                    if entry.get("ts", 0) >= today_start:
                        today += 1
                except:
                    pass
    
    return {"total": total, "today": today}

def get_content_stats():
    """Get content folder stats."""
    videos_dir = Path.home() / "clawd" / "videos"
    
    counts = {}
    for folder in ["source", "frames", "references", "selected", "kling", "final"]:
        folder_path = videos_dir / folder
        if folder_path.exists():
            counts[folder] = len(list(folder_path.glob("*")))
        else:
            counts[folder] = 0
    
    return counts

def get_docs_stats():
    """Get documentation stats."""
    docs_dir = Path.home() / "clawd" / "2nd-brain" / "docs"
    
    counts = {
        "research": len(list((docs_dir / "research").glob("*.md"))) if (docs_dir / "research").exists() else 0,
        "business": len(list((docs_dir / "business-plans").glob("*.md"))) if (docs_dir / "business-plans").exists() else 0,
        "workflows": len(list((docs_dir / "workflows").glob("*.md"))) if (docs_dir / "workflows").exists() else 0,
    }
    
    return counts

def get_scripts_count():
    """Count scripts."""
    scripts_dir = Path.home() / "clawd" / "scripts"
    if not scripts_dir.exists():
        return 0
    return len(list(scripts_dir.glob("*.py"))) + len(list(scripts_dir.glob("*.sh")))

def main():
    print("╔══════════════════════════════════════════════════════════════╗")
    print("║                    📊 SYSTEM DASHBOARD                       ║")
    print("╠══════════════════════════════════════════════════════════════╣")
    print(f"║  Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S'):<44} ║")
    print("╠══════════════════════════════════════════════════════════════╣")
    
    # Activity
    activity = get_activity_stats()
    print(f"║  📝 ACTIVITY                                                 ║")
    print(f"║     Total logged: {activity['total']:<10} Today: {activity['today']:<18} ║")
    
    # Content Pipeline
    content = get_content_stats()
    print("╠══════════════════════════════════════════════════════════════╣")
    print(f"║  🎬 CONTENT PIPELINE                                         ║")
    print(f"║     Source: {content.get('source', 0):<8} Frames: {content.get('frames', 0):<8} Refs: {content.get('references', 0):<11} ║")
    print(f"║     Selected: {content.get('selected', 0):<6} Kling: {content.get('kling', 0):<9} Final: {content.get('final', 0):<10} ║")
    
    # Documentation
    docs = get_docs_stats()
    print("╠══════════════════════════════════════════════════════════════╣")
    print(f"║  📚 DOCUMENTATION                                            ║")
    print(f"║     Research: {docs.get('research', 0):<6} Business: {docs.get('business', 0):<6} Workflows: {docs.get('workflows', 0):<9} ║")
    
    # Tools
    scripts = get_scripts_count()
    print("╠══════════════════════════════════════════════════════════════╣")
    print(f"║  🛠️  TOOLS                                                    ║")
    print(f"║     Scripts: {scripts:<48} ║")
    
    # Git
    git = get_git_status()
    print("╠══════════════════════════════════════════════════════════════╣")
    print(f"║  📦 REPOSITORY                                               ║")
    print(f"║     Uncommitted changes: {git.get('changed_files', 'unknown'):<36} ║")
    
    print("╚══════════════════════════════════════════════════════════════╝")

if __name__ == "__main__":
    main()
