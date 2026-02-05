#!/usr/bin/env python3
"""
Instagram Account Tracker
Tracks follower counts, posts, and engagement for multiple accounts using a burner login.

Usage:
    python ig-tracker.py --login              # Interactive login, saves session
    python ig-tracker.py --add @username      # Add account to track
    python ig-tracker.py --remove @username   # Remove account from tracking
    python ig-tracker.py --list               # List tracked accounts
    python ig-tracker.py --run                # Run tracking (fetch all metrics)
    python ig-tracker.py --export             # Export to CSV

Config: ~/.clawdbot/ig-tracker/
"""

import argparse
import json
import os
import sys
from datetime import datetime
from pathlib import Path

# Check for instagrapi
try:
    from instagrapi import Client
    from instagrapi.exceptions import LoginRequired, ChallengeRequired
except ImportError:
    print("Error: instagrapi not installed")
    print("Run: pip install instagrapi")
    sys.exit(1)

CONFIG_DIR = Path.home() / ".clawdbot" / "ig-tracker"
SESSION_FILE = CONFIG_DIR / "session.json"
ACCOUNTS_FILE = CONFIG_DIR / "accounts.json"
DATA_FILE = CONFIG_DIR / "data.json"


def ensure_config():
    """Create config directory if needed."""
    CONFIG_DIR.mkdir(parents=True, exist_ok=True)
    if not ACCOUNTS_FILE.exists():
        ACCOUNTS_FILE.write_text("[]")
    if not DATA_FILE.exists():
        DATA_FILE.write_text('{"snapshots": [], "accounts": {}}')


def load_accounts():
    """Load list of accounts to track."""
    ensure_config()
    return json.loads(ACCOUNTS_FILE.read_text())


def save_accounts(accounts):
    """Save list of accounts to track."""
    ensure_config()
    ACCOUNTS_FILE.write_text(json.dumps(accounts, indent=2))


def load_data():
    """Load historical tracking data."""
    ensure_config()
    return json.loads(DATA_FILE.read_text())


def save_data(data):
    """Save tracking data."""
    ensure_config()
    DATA_FILE.write_text(json.dumps(data, indent=2))


def get_client():
    """Get authenticated Instagram client."""
    cl = Client()
    
    if SESSION_FILE.exists():
        try:
            cl.load_settings(SESSION_FILE)
            cl.login_by_sessionid(cl.sessionid)
            # Test if session is valid
            cl.account_info()
            return cl
        except Exception as e:
            print(f"Session expired or invalid: {e}")
            print("Please run with --login to re-authenticate")
            return None
    else:
        print("No session found. Run with --login first.")
        return None


def do_login():
    """Interactive login flow."""
    ensure_config()
    
    username = input("Instagram username: ").strip()
    password = input("Instagram password: ").strip()
    
    cl = Client()
    
    try:
        cl.login(username, password)
        cl.dump_settings(SESSION_FILE)
        print(f"✅ Logged in as {username}")
        print(f"Session saved to {SESSION_FILE}")
        return True
    except ChallengeRequired:
        print("⚠️ Challenge required (verification code)")
        print("Check your email/phone for verification code")
        code = input("Enter verification code: ").strip()
        try:
            cl.challenge_code_handler(code)
            cl.dump_settings(SESSION_FILE)
            print(f"✅ Logged in as {username}")
            return True
        except Exception as e:
            print(f"❌ Challenge failed: {e}")
            return False
    except Exception as e:
        print(f"❌ Login failed: {e}")
        return False


def add_account(username):
    """Add account to tracking list."""
    username = username.lstrip("@").lower()
    accounts = load_accounts()
    
    if username in accounts:
        print(f"Account @{username} already being tracked")
        return
    
    accounts.append(username)
    save_accounts(accounts)
    print(f"✅ Added @{username} to tracking list")


def remove_account(username):
    """Remove account from tracking list."""
    username = username.lstrip("@").lower()
    accounts = load_accounts()
    
    if username not in accounts:
        print(f"Account @{username} not in tracking list")
        return
    
    accounts.remove(username)
    save_accounts(accounts)
    print(f"✅ Removed @{username} from tracking list")


def list_accounts():
    """List all tracked accounts."""
    accounts = load_accounts()
    if not accounts:
        print("No accounts being tracked")
        print("Add with: python ig-tracker.py --add @username")
        return
    
    print(f"Tracking {len(accounts)} accounts:")
    for acc in accounts:
        print(f"  @{acc}")


def run_tracking():
    """Fetch metrics for all tracked accounts."""
    cl = get_client()
    if not cl:
        return
    
    accounts = load_accounts()
    if not accounts:
        print("No accounts to track. Add some first.")
        return
    
    data = load_data()
    timestamp = datetime.now().isoformat()
    
    snapshot = {
        "timestamp": timestamp,
        "metrics": {}
    }
    
    print(f"Tracking {len(accounts)} accounts...")
    
    for username in accounts:
        try:
            print(f"  Fetching @{username}...", end=" ", flush=True)
            
            # Get user info
            user_id = cl.user_id_from_username(username)
            info = cl.user_info(user_id)
            
            # Get recent posts for engagement calc
            medias = cl.user_medias(user_id, amount=12)
            
            total_likes = 0
            total_comments = 0
            post_count = len(medias)
            
            for media in medias:
                total_likes += media.like_count or 0
                total_comments += media.comment_count or 0
            
            avg_likes = total_likes / post_count if post_count > 0 else 0
            avg_comments = total_comments / post_count if post_count > 0 else 0
            engagement_rate = ((avg_likes + avg_comments) / info.follower_count * 100) if info.follower_count > 0 else 0
            
            metrics = {
                "followers": info.follower_count,
                "following": info.following_count,
                "posts": info.media_count,
                "avg_likes": round(avg_likes, 1),
                "avg_comments": round(avg_comments, 1),
                "engagement_rate": round(engagement_rate, 2),
                "bio": info.biography[:100] if info.biography else "",
                "is_private": info.is_private,
                "is_verified": info.is_verified
            }
            
            snapshot["metrics"][username] = metrics
            
            # Update account history
            if username not in data["accounts"]:
                data["accounts"][username] = {"history": []}
            
            data["accounts"][username]["latest"] = metrics
            data["accounts"][username]["history"].append({
                "timestamp": timestamp,
                "followers": metrics["followers"],
                "engagement_rate": metrics["engagement_rate"]
            })
            
            # Keep last 90 days of history
            data["accounts"][username]["history"] = data["accounts"][username]["history"][-90:]
            
            print(f"✅ {metrics['followers']:,} followers, {metrics['engagement_rate']}% eng")
            
        except Exception as e:
            print(f"❌ Error: {e}")
            snapshot["metrics"][username] = {"error": str(e)}
    
    # Save snapshot
    data["snapshots"].append(snapshot)
    data["snapshots"] = data["snapshots"][-30:]  # Keep 30 snapshots
    data["last_updated"] = timestamp
    
    save_data(data)
    print(f"\n✅ Tracking complete. Data saved.")


def export_csv():
    """Export latest data to CSV."""
    data = load_data()
    
    if not data.get("accounts"):
        print("No data to export")
        return
    
    output_file = CONFIG_DIR / f"ig-export-{datetime.now().strftime('%Y%m%d')}.csv"
    
    with open(output_file, "w") as f:
        f.write("account,followers,following,posts,avg_likes,avg_comments,engagement_rate,is_private\n")
        
        for username, acc_data in data["accounts"].items():
            if "latest" in acc_data:
                m = acc_data["latest"]
                f.write(f"@{username},{m.get('followers',0)},{m.get('following',0)},{m.get('posts',0)},{m.get('avg_likes',0)},{m.get('avg_comments',0)},{m.get('engagement_rate',0)},{m.get('is_private',False)}\n")
    
    print(f"✅ Exported to {output_file}")


def main():
    parser = argparse.ArgumentParser(description="Instagram Account Tracker")
    parser.add_argument("--login", action="store_true", help="Login interactively")
    parser.add_argument("--add", metavar="USERNAME", help="Add account to track")
    parser.add_argument("--remove", metavar="USERNAME", help="Remove account from tracking")
    parser.add_argument("--list", action="store_true", help="List tracked accounts")
    parser.add_argument("--run", action="store_true", help="Run tracking")
    parser.add_argument("--export", action="store_true", help="Export to CSV")
    parser.add_argument("--data", action="store_true", help="Print raw data (JSON)")
    
    args = parser.parse_args()
    
    if args.login:
        do_login()
    elif args.add:
        add_account(args.add)
    elif args.remove:
        remove_account(args.remove)
    elif args.list:
        list_accounts()
    elif args.run:
        run_tracking()
    elif args.export:
        export_csv()
    elif args.data:
        data = load_data()
        print(json.dumps(data, indent=2))
    else:
        parser.print_help()


if __name__ == "__main__":
    main()
