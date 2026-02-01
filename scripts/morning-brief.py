#!/usr/bin/env python3
"""
Morning Brief Generator
Generates a daily morning brief with weather, calendar, and activity summary.

Usage:
  python morning-brief.py
  python morning-brief.py --weather-only
  python morning-brief.py --no-weather
"""

import argparse
import subprocess
import json
from datetime import datetime, timedelta
from pathlib import Path

CLAWD_DIR = Path(__file__).parent.parent

def get_weather():
    """Get weather for Croatia using wttr.in."""
    try:
        result = subprocess.run(
            ['curl', '-s', 'wttr.in/Zagreb?format=%c+%t+%w+%h'],
            capture_output=True, text=True, timeout=10
        )
        return result.stdout.strip() if result.returncode == 0 else "Weather unavailable"
    except:
        return "Weather unavailable"

def get_weather_forecast():
    """Get 3-day forecast."""
    try:
        result = subprocess.run(
            ['curl', '-s', 'wttr.in/Zagreb?format=3'],
            capture_output=True, text=True, timeout=10
        )
        return result.stdout.strip() if result.returncode == 0 else None
    except:
        return None

def get_activity_summary():
    """Get activity summary from activity.jsonl."""
    activity_file = CLAWD_DIR / "2nd-brain" / "content" / "activity.jsonl"
    
    if not activity_file.exists():
        return {"today": 0, "yesterday": 0, "total": 0, "recent": []}
    
    today_start = datetime.now().replace(hour=0, minute=0, second=0).timestamp() * 1000
    yesterday_start = (datetime.now() - timedelta(days=1)).replace(hour=0, minute=0, second=0).timestamp() * 1000
    
    today = 0
    yesterday = 0
    total = 0
    recent = []
    
    with open(activity_file) as f:
        for line in f:
            if line.strip():
                total += 1
                try:
                    entry = json.loads(line)
                    ts = entry.get("ts", 0)
                    if ts >= today_start:
                        today += 1
                        recent.append(entry)
                    elif ts >= yesterday_start:
                        yesterday += 1
                except:
                    pass
    
    return {
        "today": today,
        "yesterday": yesterday,
        "total": total,
        "recent": recent[-5:]  # Last 5 entries
    }

def get_git_summary():
    """Get recent git activity."""
    try:
        result = subprocess.run(
            ['git', 'log', '--oneline', '--since=24 hours ago'],
            capture_output=True, text=True, cwd=CLAWD_DIR, timeout=10
        )
        commits = [l for l in result.stdout.strip().split('\n') if l]
        return len(commits)
    except:
        return 0

def get_docs_count():
    """Count documentation."""
    docs_dir = CLAWD_DIR / "2nd-brain" / "docs"
    counts = {}
    for subdir in ["research", "business-plans", "workflows"]:
        path = docs_dir / subdir
        if path.exists():
            counts[subdir] = len(list(path.glob("*.md")))
        else:
            counts[subdir] = 0
    return counts

def get_scripts_count():
    """Count scripts."""
    scripts_dir = CLAWD_DIR / "scripts"
    if scripts_dir.exists():
        return len(list(scripts_dir.glob("*.py"))) + len(list(scripts_dir.glob("*.sh")))
    return 0

def get_pending_items():
    """Get pending items from kanban."""
    kanban_file = CLAWD_DIR / "tasks" / "kanban.md"
    if not kanban_file.exists():
        return []
    
    pending = []
    in_todo = False
    
    with open(kanban_file) as f:
        for line in f:
            if "## 📥 TODO" in line:
                in_todo = True
            elif line.startswith("## ") and in_todo:
                break
            elif in_todo and line.strip().startswith("- [ ]"):
                item = line.strip()[6:].strip()
                if item:
                    pending.append(item)
    
    return pending[:5]  # Top 5

def generate_brief(include_weather=True):
    """Generate the morning brief."""
    now = datetime.now()
    
    print("╔══════════════════════════════════════════════════════════════╗")
    print("║                    🌅 MORNING BRIEF                          ║")
    print(f"║                    {now.strftime('%A, %B %d, %Y'):^38} ║")
    print(f"║                    {now.strftime('%H:%M CET'):^38} ║")
    print("╚══════════════════════════════════════════════════════════════╝")
    
    # Weather
    if include_weather:
        print("\n🌤️  WEATHER (Zagreb)")
        print("─" * 50)
        weather = get_weather()
        print(f"   Current: {weather}")
        forecast = get_weather_forecast()
        if forecast:
            print(f"   Forecast:\n{forecast}")
    
    # Activity Summary
    print("\n📊 ACTIVITY SUMMARY")
    print("─" * 50)
    activity = get_activity_summary()
    commits = get_git_summary()
    print(f"   Today: {activity['today']} activities")
    print(f"   Yesterday: {activity['yesterday']} activities")
    print(f"   Commits (24h): {commits}")
    
    # Documentation
    print("\n📚 DOCUMENTATION")
    print("─" * 50)
    docs = get_docs_count()
    scripts = get_scripts_count()
    print(f"   Research docs: {docs.get('research', 0)}")
    print(f"   Business plans: {docs.get('business-plans', 0)}")
    print(f"   Workflows: {docs.get('workflows', 0)}")
    print(f"   Scripts: {scripts}")
    
    # Pending Items
    print("\n📋 PENDING ITEMS")
    print("─" * 50)
    pending = get_pending_items()
    if pending:
        for item in pending:
            print(f"   • {item[:50]}{'...' if len(item) > 50 else ''}")
    else:
        print("   No pending items!")
    
    # Recent Activity
    if activity['recent']:
        print("\n🕐 RECENT ACTIVITY")
        print("─" * 50)
        for entry in activity['recent'][-3:]:
            kind = entry.get('kind', 'unknown')
            msg = entry.get('msg', '')[:60]
            print(f"   [{kind}] {msg}...")
    
    # Quick Commands
    print("\n⚡ QUICK COMMANDS")
    print("─" * 50)
    print("   ig-ops.py daily     — Full IG daily prep")
    print("   ig-ops.py report    — Activity report")
    print("   dashboard.py        — System status")
    
    print("\n" + "═" * 62)

def main():
    parser = argparse.ArgumentParser(description='Generate morning brief')
    parser.add_argument('--weather-only', action='store_true', help='Show only weather')
    parser.add_argument('--no-weather', action='store_true', help='Skip weather')
    
    args = parser.parse_args()
    
    if args.weather_only:
        print("🌤️  Weather for Zagreb:")
        print(get_weather())
        forecast = get_weather_forecast()
        if forecast:
            print(forecast)
    else:
        generate_brief(include_weather=not args.no_weather)

if __name__ == '__main__':
    main()
