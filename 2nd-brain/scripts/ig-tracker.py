#!/usr/bin/env python3
"""
Instagram Tracker - Track follower growth and post performance.

Usage:
    python ig-tracker.py --login           # Login to Instagram (stores session)
    python ig-tracker.py --add @username   # Add account to track
    python ig-tracker.py --remove @user    # Remove account from tracking
    python ig-tracker.py --list            # List tracked accounts
    python ig-tracker.py --run             # Run a scrape cycle
    python ig-tracker.py --run --quick     # Quick run (skip post history)

Data stored in: ~/.clawdbot/ig-tracker/
"""

import argparse
import json
import os
import random
import sys
import time
from datetime import datetime, timedelta
from pathlib import Path

try:
    import instaloader
except ImportError:
    print("ERROR: instaloader not installed. Run: pip install instaloader")
    sys.exit(1)

# Paths
DATA_DIR = Path.home() / ".clawdbot" / "ig-tracker"
SESSION_DIR = DATA_DIR / "session"
ACCOUNTS_FILE = DATA_DIR / "accounts.json"
DATA_FILE = DATA_DIR / "data-v2.json"

# Rate limiting
MIN_DELAY = 2  # seconds between requests
MAX_DELAY = 5
ACCOUNT_DELAY = 8  # seconds between accounts


def ensure_dirs():
    """Create necessary directories."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    SESSION_DIR.mkdir(parents=True, exist_ok=True)


def load_accounts() -> list:
    """Load list of tracked accounts."""
    if ACCOUNTS_FILE.exists():
        return json.loads(ACCOUNTS_FILE.read_text())
    return []


def save_accounts(accounts: list):
    """Save list of tracked accounts."""
    ACCOUNTS_FILE.write_text(json.dumps(accounts, indent=2))


def load_data() -> dict:
    """Load tracker data."""
    if DATA_FILE.exists():
        return json.loads(DATA_FILE.read_text())
    return {
        "last_updated": None,
        "accounts": {},
        "posts_history": {}
    }


def save_data(data: dict):
    """Save tracker data."""
    data["last_updated"] = datetime.utcnow().isoformat() + "Z"
    DATA_FILE.write_text(json.dumps(data, indent=2))


def get_loader(logged_in: bool = True) -> instaloader.Instaloader:
    """Get configured Instaloader instance."""
    L = instaloader.Instaloader(
        download_pictures=False,
        download_videos=False,
        download_video_thumbnails=False,
        download_geotags=False,
        download_comments=False,
        save_metadata=False,
        compress_json=False,
        quiet=True
    )
    
    if logged_in:
        session_file = SESSION_DIR / "session"
        if session_file.exists():
            try:
                L.load_session_from_file("", str(session_file))
                print("✓ Session loaded")
            except Exception as e:
                print(f"⚠ Failed to load session: {e}")
                print("  Run --login to create a new session")
        else:
            print("⚠ No session found. Run --login first for better results.")
    
    return L


def cmd_login():
    """Interactive login to Instagram."""
    ensure_dirs()
    
    L = instaloader.Instaloader(quiet=True)
    
    print("\n🔐 Instagram Login")
    print("=" * 40)
    print("Your credentials are used only for login.")
    print("Session is stored locally in:", SESSION_DIR)
    print()
    
    username = input("Username: ").strip()
    
    try:
        L.login(username, input("Password: "))
        session_file = SESSION_DIR / "session"
        L.save_session_to_file(str(session_file))
        print(f"\n✓ Logged in as {username}")
        print(f"✓ Session saved to {session_file}")
    except instaloader.exceptions.BadCredentialsException:
        print("\n✗ Invalid credentials")
        sys.exit(1)
    except instaloader.exceptions.TwoFactorAuthRequiredException:
        print("\n⚠ Two-factor authentication required")
        code = input("Enter 2FA code: ").strip()
        try:
            L.two_factor_login(code)
            session_file = SESSION_DIR / "session"
            L.save_session_to_file(str(session_file))
            print(f"\n✓ Logged in with 2FA")
            print(f"✓ Session saved to {session_file}")
        except Exception as e:
            print(f"\n✗ 2FA failed: {e}")
            sys.exit(1)
    except Exception as e:
        print(f"\n✗ Login failed: {e}")
        sys.exit(1)


def cmd_add(username: str):
    """Add account to tracking list."""
    ensure_dirs()
    
    # Clean username
    username = username.lstrip("@").lower().strip()
    if not username:
        print("✗ Invalid username")
        sys.exit(1)
    
    accounts = load_accounts()
    
    if username in accounts:
        print(f"⚠ @{username} is already tracked")
        return
    
    # Verify account exists
    print(f"Verifying @{username}...")
    L = get_loader(logged_in=True)
    
    try:
        profile = instaloader.Profile.from_username(L.context, username)
        accounts.append(username)
        save_accounts(accounts)
        print(f"✓ Added @{username} ({profile.followers:,} followers)")
        
        if profile.is_private:
            print(f"  ⚠ Account is private - limited data available")
    except instaloader.exceptions.ProfileNotExistsException:
        print(f"✗ Account @{username} does not exist")
        sys.exit(1)
    except Exception as e:
        print(f"✗ Error: {e}")
        sys.exit(1)


def cmd_remove(username: str):
    """Remove account from tracking list."""
    username = username.lstrip("@").lower().strip()
    accounts = load_accounts()
    
    if username not in accounts:
        print(f"⚠ @{username} is not being tracked")
        return
    
    accounts.remove(username)
    save_accounts(accounts)
    print(f"✓ Removed @{username} from tracking")


def cmd_list():
    """List tracked accounts."""
    accounts = load_accounts()
    
    if not accounts:
        print("No accounts tracked yet.")
        print("Add accounts with: python ig-tracker.py --add @username")
        return
    
    print(f"\n📊 Tracking {len(accounts)} accounts:\n")
    
    data = load_data()
    for username in sorted(accounts):
        acc_data = data.get("accounts", {}).get(username, {})
        latest = acc_data.get("latest", {})
        
        if latest:
            followers = latest.get("followers", 0)
            engagement = latest.get("engagement_rate", 0)
            print(f"  @{username}: {followers:,} followers, {engagement:.2f}% engagement")
        else:
            print(f"  @{username}: (no data yet)")
    
    print()


def delay(min_s: float = MIN_DELAY, max_s: float = MAX_DELAY):
    """Random delay to avoid rate limits."""
    time.sleep(random.uniform(min_s, max_s))


def fetch_account_data(L: instaloader.Instaloader, username: str, quick: bool = False) -> dict:
    """Fetch data for a single account."""
    result = {
        "latest": {},
        "recent_posts": [],
        "error": None
    }
    
    try:
        profile = instaloader.Profile.from_username(L.context, username)
        
        # Basic metrics
        result["latest"] = {
            "followers": profile.followers,
            "following": profile.followees,
            "posts": profile.mediacount,
            "is_private": profile.is_private,
            "is_verified": profile.is_verified,
            "bio": profile.biography[:200] if profile.biography else None,
        }
        
        # Skip posts for private accounts
        if profile.is_private:
            result["latest"]["avg_likes"] = 0
            result["latest"]["avg_comments"] = 0
            result["latest"]["avg_views"] = 0
            result["latest"]["engagement_rate"] = 0
            return result
        
        if quick:
            # Quick mode: estimate from profile
            result["latest"]["avg_likes"] = 0
            result["latest"]["avg_comments"] = 0
            result["latest"]["engagement_rate"] = 0
            return result
        
        # Fetch recent posts
        posts = []
        post_count = 0
        max_posts = 12
        
        delay()  # Rate limit before fetching posts
        
        for post in profile.get_posts():
            if post_count >= max_posts:
                break
            
            post_data = {
                "id": post.shortcode,
                "type": "video" if post.is_video else "image",
                "taken_at": post.date_utc.isoformat() + "Z",
                "likes": post.likes,
                "comments": post.comments,
                "views": post.video_view_count if post.is_video else 0,
                "caption": (post.caption[:100] + "...") if post.caption and len(post.caption) > 100 else post.caption
            }
            posts.append(post_data)
            post_count += 1
            
            # Small delay between post fetches
            if post_count < max_posts:
                delay(0.5, 1.5)
        
        result["recent_posts"] = posts
        
        # Calculate averages
        if posts:
            total_likes = sum(p["likes"] for p in posts)
            total_comments = sum(p["comments"] for p in posts)
            total_views = sum(p["views"] for p in posts)
            video_count = sum(1 for p in posts if p["type"] == "video")
            
            result["latest"]["avg_likes"] = round(total_likes / len(posts))
            result["latest"]["avg_comments"] = round(total_comments / len(posts))
            result["latest"]["avg_views"] = round(total_views / video_count) if video_count > 0 else 0
            result["latest"]["total_views_recent"] = total_views
            
            # Engagement rate: (likes + comments) / followers * 100
            if profile.followers > 0:
                engagement = ((total_likes + total_comments) / len(posts)) / profile.followers * 100
                result["latest"]["engagement_rate"] = round(engagement, 2)
            else:
                result["latest"]["engagement_rate"] = 0
            
            # Count recent posts
            now = datetime.utcnow()
            day_ago = now - timedelta(days=1)
            week_ago = now - timedelta(days=7)
            
            result["latest"]["posts_24h"] = sum(1 for p in posts if datetime.fromisoformat(p["taken_at"].rstrip("Z")) > day_ago)
            result["latest"]["posts_7d"] = sum(1 for p in posts if datetime.fromisoformat(p["taken_at"].rstrip("Z")) > week_ago)
        else:
            result["latest"]["avg_likes"] = 0
            result["latest"]["avg_comments"] = 0
            result["latest"]["avg_views"] = 0
            result["latest"]["engagement_rate"] = 0
        
    except instaloader.exceptions.ProfileNotExistsException:
        result["error"] = "Account not found"
    except instaloader.exceptions.LoginRequiredException:
        result["error"] = "Login required"
    except instaloader.exceptions.ConnectionException as e:
        result["error"] = f"Connection error: {str(e)[:50]}"
    except Exception as e:
        result["error"] = str(e)[:100]
    
    return result


def cmd_run(quick: bool = False):
    """Run a full scrape cycle."""
    ensure_dirs()
    
    accounts = load_accounts()
    if not accounts:
        print("No accounts to track.")
        print("Add accounts with: python ig-tracker.py --add @username")
        return
    
    print(f"\n📊 IG Tracker - {'Quick' if quick else 'Full'} Run")
    print("=" * 40)
    print(f"Tracking {len(accounts)} accounts")
    print()
    
    L = get_loader(logged_in=True)
    data = load_data()
    
    # Initialize structures if needed
    if "accounts" not in data:
        data["accounts"] = {}
    if "posts_history" not in data:
        data["posts_history"] = {}
    
    timestamp = datetime.utcnow().isoformat() + "Z"
    
    for i, username in enumerate(accounts):
        print(f"[{i+1}/{len(accounts)}] Fetching @{username}...", end=" ", flush=True)
        
        result = fetch_account_data(L, username, quick=quick)
        
        if result["error"]:
            print(f"⚠ {result['error']}")
        else:
            followers = result["latest"].get("followers", 0)
            engagement = result["latest"].get("engagement_rate", 0)
            print(f"✓ {followers:,} followers, {engagement:.2f}% eng")
        
        # Update account data
        if username not in data["accounts"]:
            data["accounts"][username] = {
                "latest": {},
                "history": [],
                "recent_posts": []
            }
        
        acc = data["accounts"][username]
        
        # Update latest
        if result["latest"]:
            acc["latest"] = result["latest"]
        
        # Add to history
        if result["latest"] and not result["error"]:
            history_entry = {
                "timestamp": timestamp,
                "followers": result["latest"].get("followers", 0),
                "engagement_rate": result["latest"].get("engagement_rate", 0),
                "posts_24h": result["latest"].get("posts_24h", 0),
                "avg_views": result["latest"].get("avg_views", 0)
            }
            acc["history"].append(history_entry)
            # Keep last 90 days of history
            acc["history"] = acc["history"][-180:]
        
        # Update recent posts
        if result["recent_posts"]:
            acc["recent_posts"] = result["recent_posts"]
            
            # Track post history for view growth
            for post in result["recent_posts"]:
                post_id = post["id"]
                if post_id not in data["posts_history"]:
                    data["posts_history"][post_id] = {
                        "username": username,
                        "type": post["type"],
                        "taken_at": post["taken_at"],
                        "snapshots": []
                    }
                
                # Add snapshot
                data["posts_history"][post_id]["snapshots"].append({
                    "timestamp": timestamp,
                    "views": post["views"],
                    "likes": post["likes"],
                    "comments": post["comments"]
                })
                
                # Keep last 60 snapshots per post
                data["posts_history"][post_id]["snapshots"] = \
                    data["posts_history"][post_id]["snapshots"][-60:]
        
        if result["error"]:
            acc["latest"]["error"] = result["error"]
        elif "error" in acc.get("latest", {}):
            del acc["latest"]["error"]
        
        # Save after each account (in case of crash)
        save_data(data)
        
        # Delay between accounts
        if i < len(accounts) - 1:
            delay(ACCOUNT_DELAY, ACCOUNT_DELAY + 5)
    
    # Clean up old post history (posts older than 30 days with no recent updates)
    cutoff = (datetime.utcnow() - timedelta(days=30)).isoformat() + "Z"
    old_posts = [
        pid for pid, pdata in data["posts_history"].items()
        if pdata["taken_at"] < cutoff and 
           (not pdata["snapshots"] or pdata["snapshots"][-1]["timestamp"] < cutoff)
    ]
    for pid in old_posts:
        del data["posts_history"][pid]
    
    save_data(data)
    
    print()
    print(f"✓ Done! Data saved to {DATA_FILE}")
    print(f"  View at: http://localhost:3000/ig-tracker")


def main():
    parser = argparse.ArgumentParser(
        description="Instagram Tracker - Track follower growth and post performance",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
    python ig-tracker.py --login           # Login to Instagram
    python ig-tracker.py --add @user       # Add account to track
    python ig-tracker.py --run             # Run full scrape
    python ig-tracker.py --run --quick     # Quick scrape (followers only)

Data stored in: ~/.clawdbot/ig-tracker/
        """
    )
    
    parser.add_argument("--login", action="store_true", help="Login to Instagram")
    parser.add_argument("--add", metavar="@USER", help="Add account to track")
    parser.add_argument("--remove", metavar="@USER", help="Remove account from tracking")
    parser.add_argument("--list", action="store_true", help="List tracked accounts")
    parser.add_argument("--run", action="store_true", help="Run a scrape cycle")
    parser.add_argument("--quick", action="store_true", help="Quick mode (skip post details)")
    
    args = parser.parse_args()
    
    if args.login:
        cmd_login()
    elif args.add:
        cmd_add(args.add)
    elif args.remove:
        cmd_remove(args.remove)
    elif args.list:
        cmd_list()
    elif args.run:
        cmd_run(quick=args.quick)
    else:
        parser.print_help()


if __name__ == "__main__":
    main()
