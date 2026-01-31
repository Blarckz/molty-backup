#!/usr/bin/env python3
"""
IG Operations Master Control
Unified CLI for managing the AI influencer phone farm operation.

Usage:
  python ig-ops.py status              # Full system status
  python ig-ops.py devices             # Phone farm health
  python ig-ops.py schedule            # Generate today's posting schedule
  python ig-ops.py hashtags            # Generate hashtag sets
  python ig-ops.py ideas               # Generate content ideas
  python ig-ops.py daily               # Full daily prep (schedule + hashtags + ideas)
  python ig-ops.py report              # Generate daily report
"""

import argparse
import subprocess
import sys
import json
from datetime import datetime
from pathlib import Path

SCRIPTS_DIR = Path(__file__).parent
CLAWD_DIR = SCRIPTS_DIR.parent
DOCS_DIR = CLAWD_DIR / "2nd-brain" / "docs"

def run_script(name: str, args: list = None) -> str:
    """Run another script and return output."""
    script_path = SCRIPTS_DIR / name
    cmd = [sys.executable, str(script_path)] + (args or [])
    try:
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=60)
        return result.stdout
    except Exception as e:
        return f"Error running {name}: {e}"

def cmd_status():
    """Show full system status."""
    print("╔══════════════════════════════════════════════════════════════╗")
    print("║           📱 IG OPERATIONS STATUS                            ║")
    print(f"║           {datetime.now().strftime('%Y-%m-%d %H:%M:%S'):^42} ║")
    print("╠══════════════════════════════════════════════════════════════╣")
    
    # Run dashboard
    dashboard_output = run_script("dashboard.py")
    # Extract key stats
    for line in dashboard_output.split('\n'):
        if any(x in line for x in ['ACTIVITY', 'DOCUMENTATION', 'TOOLS', 'Total', 'Scripts']):
            print(f"║  {line:<58} ║")
    
    print("╠══════════════════════════════════════════════════════════════╣")
    print("║  📋 QUICK COMMANDS                                           ║")
    print("║    ig-ops devices   - Check phone farm health               ║")
    print("║    ig-ops schedule  - Generate posting schedule             ║")
    print("║    ig-ops hashtags  - Generate hashtag sets                 ║")
    print("║    ig-ops ideas     - Generate content ideas                ║")
    print("║    ig-ops daily     - Full daily prep                       ║")
    print("╚══════════════════════════════════════════════════════════════╝")

def cmd_devices():
    """Check phone farm device health."""
    print("📱 PHONE FARM STATUS")
    print("="*60)
    output = run_script("phone-farm-health.py")
    print(output)

def cmd_schedule(accounts: int = 30, posts: int = 2):
    """Generate today's posting schedule."""
    print(f"📅 POSTING SCHEDULE ({accounts} accounts, {posts} posts/day)")
    print("="*60)
    output = run_script("ig-posting-times.py", [
        "--accounts", str(accounts),
        "--posts-per-day", str(posts),
        "--days", "1",
        "--timezone", "CET"
    ])
    print(output)

def cmd_hashtags(niche: str = "fitness", sets: int = 30):
    """Generate hashtag sets."""
    print(f"#️⃣ HASHTAG SETS ({sets} unique sets for {niche})")
    print("="*60)
    output = run_script("hashtag-rotator.py", [
        "--niche", niche,
        "--sets", str(sets),
        "--count", "8"
    ])
    print(output)

def cmd_ideas(niche: str = "fitness", count: int = 10):
    """Generate content ideas."""
    print(f"💡 CONTENT IDEAS ({count} ideas for {niche})")
    print("="*60)
    output = run_script("content-ideas-generator.py", [
        "--niche", niche,
        "--count", str(count)
    ])
    print(output)

def cmd_daily(niche: str = "fitness", accounts: int = 30):
    """Full daily preparation."""
    print("╔══════════════════════════════════════════════════════════════╗")
    print("║              🌅 DAILY PREP                                   ║")
    print(f"║              {datetime.now().strftime('%Y-%m-%d'):^42} ║")
    print("╚══════════════════════════════════════════════════════════════╝")
    
    print("\n" + "="*60)
    print("STEP 1: POSTING SCHEDULE")
    print("="*60)
    cmd_schedule(accounts, 2)
    
    print("\n" + "="*60)
    print("STEP 2: HASHTAG SETS")
    print("="*60)
    cmd_hashtags(niche, accounts)
    
    print("\n" + "="*60)
    print("STEP 3: CONTENT IDEAS")
    print("="*60)
    cmd_ideas(niche, 10)
    
    print("\n" + "="*60)
    print("STEP 4: WEEKLY CALENDAR")
    print("="*60)
    output = run_script("content-ideas-generator.py", ["--niche", niche, "--week"])
    print(output)
    
    print("\n╔══════════════════════════════════════════════════════════════╗")
    print("║  ✅ DAILY PREP COMPLETE                                      ║")
    print("║                                                              ║")
    print("║  Next steps:                                                 ║")
    print("║  1. Review posting schedule                                  ║")
    print("║  2. Assign hashtag sets to accounts                         ║")
    print("║  3. Select content ideas for today                          ║")
    print("║  4. Begin posting at scheduled times                        ║")
    print("╚══════════════════════════════════════════════════════════════╝")

def cmd_report():
    """Generate daily activity report."""
    print("╔══════════════════════════════════════════════════════════════╗")
    print("║              📊 DAILY REPORT                                 ║")
    print(f"║              {datetime.now().strftime('%Y-%m-%d'):^42} ║")
    print("╚══════════════════════════════════════════════════════════════╝")
    
    # Activity log stats
    activity_file = CLAWD_DIR / "2nd-brain" / "content" / "activity.jsonl"
    if activity_file.exists():
        today_count = 0
        total_count = 0
        today_str = datetime.now().strftime("%Y-%m-%d")
        today_start = datetime.now().replace(hour=0, minute=0, second=0).timestamp() * 1000
        
        with open(activity_file) as f:
            for line in f:
                if line.strip():
                    total_count += 1
                    try:
                        entry = json.loads(line)
                        if entry.get("ts", 0) >= today_start:
                            today_count += 1
                    except:
                        pass
        
        print(f"\n📝 Activity Log")
        print(f"   Today: {today_count} entries")
        print(f"   Total: {total_count} entries")
    
    # Research docs
    research_dir = DOCS_DIR / "research"
    if research_dir.exists():
        docs = list(research_dir.glob("*.md"))
        print(f"\n📚 Research Docs: {len(docs)}")
        recent = sorted(docs, key=lambda x: x.stat().st_mtime, reverse=True)[:3]
        for doc in recent:
            print(f"   • {doc.name}")
    
    # Scripts
    scripts = list(SCRIPTS_DIR.glob("*.py")) + list(SCRIPTS_DIR.glob("*.sh"))
    print(f"\n🛠️  Scripts: {len(scripts)}")
    
    # Git status
    try:
        result = subprocess.run(
            ["git", "log", "--oneline", "-5"],
            capture_output=True, text=True,
            cwd=CLAWD_DIR
        )
        print(f"\n📦 Recent Commits:")
        for line in result.stdout.strip().split('\n')[:5]:
            print(f"   {line}")
    except:
        pass
    
    print("\n" + "="*60)

def main():
    parser = argparse.ArgumentParser(
        description='IG Operations Master Control',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Commands:
  status     Full system status overview
  devices    Check phone farm device health
  schedule   Generate posting schedule for today
  hashtags   Generate unique hashtag sets
  ideas      Generate content ideas
  daily      Full daily preparation (schedule + hashtags + ideas)
  report     Generate daily activity report

Examples:
  python ig-ops.py status
  python ig-ops.py daily --niche fitness --accounts 30
  python ig-ops.py hashtags --niche beauty --sets 50
        """
    )
    
    parser.add_argument('command', nargs='?', default='status',
                        choices=['status', 'devices', 'schedule', 'hashtags', 
                                'ideas', 'daily', 'report'],
                        help='Command to run')
    parser.add_argument('--niche', type=str, default='fitness',
                        choices=['fitness', 'lifestyle', 'beauty', 'fashion'],
                        help='Content niche')
    parser.add_argument('--accounts', type=int, default=30,
                        help='Number of accounts')
    parser.add_argument('--sets', type=int, default=30,
                        help='Number of hashtag sets')
    parser.add_argument('--count', type=int, default=10,
                        help='Number of items to generate')
    
    args = parser.parse_args()
    
    if args.command == 'status':
        cmd_status()
    elif args.command == 'devices':
        cmd_devices()
    elif args.command == 'schedule':
        cmd_schedule(args.accounts, 2)
    elif args.command == 'hashtags':
        cmd_hashtags(args.niche, args.sets)
    elif args.command == 'ideas':
        cmd_ideas(args.niche, args.count)
    elif args.command == 'daily':
        cmd_daily(args.niche, args.accounts)
    elif args.command == 'report':
        cmd_report()

if __name__ == '__main__':
    main()
