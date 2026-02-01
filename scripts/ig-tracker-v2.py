#!/usr/bin/env python3
"""
Instagram Account Tracker v2
Enhanced tracking with post-level stats, views, and trends.

Usage:
    python ig-tracker-v2.py --run                # Full tracking run
    python ig-tracker-v2.py --quick              # Quick run (followers only)
    python ig-tracker-v2.py --stats @username    # Detailed stats for one account
"""

import argparse
import json
import os
import sys
from datetime import datetime, timedelta
from pathlib import Path
from typing import Optional

try:
    from instagrapi import Client
    from instagrapi.types import Media
except ImportError:
    print("Error: instagrapi not installed")
    sys.exit(1)

CONFIG_DIR = Path.home() / ".clawdbot" / "ig-tracker"
SESSION_FILE = CONFIG_DIR / "session.json"
ACCOUNTS_FILE = CONFIG_DIR / "accounts.json"
DATA_FILE = CONFIG_DIR / "data-v2.json"


def ensure_config():
    CONFIG_DIR.mkdir(parents=True, exist_ok=True)
    if not ACCOUNTS_FILE.exists():
        ACCOUNTS_FILE.write_text("[]")
    if not DATA_FILE.exists():
        DATA_FILE.write_text('{"snapshots": [], "accounts": {}, "posts": {}}')


def load_accounts():
    ensure_config()
    return json.loads(ACCOUNTS_FILE.read_text())


def load_data():
    ensure_config()
    try:
        return json.loads(DATA_FILE.read_text())
    except:
        return {"snapshots": [], "accounts": {}, "posts": {}}


def save_data(data):
    ensure_config()
    DATA_FILE.write_text(json.dumps(data, indent=2, default=str))


def get_client():
    cl = Client()
    if SESSION_FILE.exists():
        try:
            cl.load_settings(SESSION_FILE)
            cl.login_by_sessionid(cl.sessionid)
            return cl
        except Exception as e:
            print(f"Session error: {e}")
            return None
    return None


def get_post_stats(media) -> dict:
    """Extract stats from a media object."""
    stats = {
        "id": str(media.pk),
        "type": str(media.media_type),  # 1=photo, 2=video, 8=carousel
        "taken_at": media.taken_at.isoformat() if media.taken_at else None,
        "likes": media.like_count or 0,
        "comments": media.comment_count or 0,
        "caption": (media.caption_text or "")[:100],
    }
    
    # Try to get view count for videos/reels
    if hasattr(media, 'view_count') and media.view_count:
        stats["views"] = media.view_count
    elif hasattr(media, 'play_count') and media.play_count:
        stats["views"] = media.play_count
    else:
        stats["views"] = 0
    
    return stats


def run_tracking(full=True):
    """Run tracking for all accounts."""
    cl = get_client()
    if not cl:
        print("Not logged in. Run ig-tracker.py --login first.")
        return
    
    accounts = load_accounts()
    if not accounts:
        print("No accounts to track.")
        return
    
    data = load_data()
    timestamp = datetime.now().isoformat()
    now = datetime.now()
    
    snapshot = {
        "timestamp": timestamp,
        "metrics": {}
    }
    
    print(f"Tracking {len(accounts)} accounts...")
    
    for username in accounts:
        try:
            print(f"  @{username}...", end=" ", flush=True)
            
            # Get user info
            try:
                user_id = cl.user_id_from_username(username)
                info = cl.user_info(user_id)
            except Exception as e:
                print(f"❌ User not found: {e}")
                continue
            
            metrics = {
                "followers": info.follower_count,
                "following": info.following_count,
                "posts": info.media_count,
                "bio": (info.biography or "")[:100],
                "is_private": info.is_private,
            }
            
            # Get recent posts for detailed stats
            posts_24h = 0
            posts_7d = 0
            total_likes = 0
            total_comments = 0
            total_views = 0
            recent_posts = []
            
            if full and not info.is_private:
                try:
                    medias = cl.user_medias(user_id, amount=20)
                    
                    for media in medias:
                        try:
                            post_stats = get_post_stats(media)
                            recent_posts.append(post_stats)
                            
                            total_likes += post_stats["likes"]
                            total_comments += post_stats["comments"]
                            total_views += post_stats["views"]
                            
                            if post_stats["taken_at"]:
                                post_time = datetime.fromisoformat(post_stats["taken_at"].replace('Z', '+00:00'))
                                if hasattr(post_time, 'replace'):
                                    post_time = post_time.replace(tzinfo=None)
                                
                                age = now - post_time
                                if age < timedelta(hours=24):
                                    posts_24h += 1
                                if age < timedelta(days=7):
                                    posts_7d += 1
                        except Exception as e:
                            continue
                            
                except Exception as e:
                    # Media fetch failed, continue with basic stats
                    pass
            
            post_count = len(recent_posts) or 1
            metrics["posts_24h"] = posts_24h
            metrics["posts_7d"] = posts_7d
            metrics["avg_likes"] = round(total_likes / post_count, 1)
            metrics["avg_comments"] = round(total_comments / post_count, 1)
            metrics["avg_views"] = round(total_views / post_count, 1)
            metrics["total_views_recent"] = total_views
            
            # Engagement rate
            if info.follower_count > 0:
                metrics["engagement_rate"] = round(
                    ((metrics["avg_likes"] + metrics["avg_comments"]) / info.follower_count) * 100, 2
                )
            else:
                metrics["engagement_rate"] = 0
            
            snapshot["metrics"][username] = metrics
            
            # Update account data
            if username not in data["accounts"]:
                data["accounts"][username] = {"history": [], "posts": []}
            
            data["accounts"][username]["latest"] = metrics
            data["accounts"][username]["history"].append({
                "timestamp": timestamp,
                "followers": metrics["followers"],
                "engagement_rate": metrics["engagement_rate"],
                "posts_24h": posts_24h,
                "avg_views": metrics["avg_views"]
            })
            
            # Keep last 90 days
            data["accounts"][username]["history"] = data["accounts"][username]["history"][-90:]
            
            # Store recent posts
            if recent_posts:
                data["accounts"][username]["recent_posts"] = recent_posts[:10]
            
            print(f"✅ {metrics['followers']:,} followers, {posts_7d} posts/7d, {metrics['avg_views']:,.0f} avg views")
            
        except Exception as e:
            print(f"❌ Error: {e}")
            snapshot["metrics"][username] = {"error": str(e)}
    
    # Save
    data["snapshots"].append(snapshot)
    data["snapshots"] = data["snapshots"][-30:]
    data["last_updated"] = timestamp
    
    save_data(data)
    print(f"\n✅ Done. Data saved to {DATA_FILE}")


def show_stats(username):
    """Show detailed stats for one account."""
    data = load_data()
    username = username.lstrip("@").lower()
    
    if username not in data["accounts"]:
        print(f"No data for @{username}")
        return
    
    acc = data["accounts"][username]
    latest = acc.get("latest", {})
    history = acc.get("history", [])
    posts = acc.get("recent_posts", [])
    
    print(f"\n📊 @{username}")
    print("=" * 40)
    print(f"Followers: {latest.get('followers', 0):,}")
    print(f"Posts: {latest.get('posts', 0)}")
    print(f"Posts (24h): {latest.get('posts_24h', 0)}")
    print(f"Posts (7d): {latest.get('posts_7d', 0)}")
    print(f"Avg Likes: {latest.get('avg_likes', 0):,.1f}")
    print(f"Avg Comments: {latest.get('avg_comments', 0):,.1f}")
    print(f"Avg Views: {latest.get('avg_views', 0):,.0f}")
    print(f"Engagement: {latest.get('engagement_rate', 0)}%")
    
    # Growth
    if len(history) >= 2:
        first = history[0]
        last = history[-1]
        growth = last["followers"] - first["followers"]
        print(f"\nGrowth (tracking period): {'+' if growth >= 0 else ''}{growth:,}")
    
    # Recent posts
    if posts:
        print(f"\n📸 Recent Posts:")
        for p in posts[:5]:
            views_str = f", {p['views']:,} views" if p['views'] else ""
            print(f"  {p['likes']:,} likes, {p['comments']} comments{views_str}")
            if p['caption']:
                print(f"    \"{p['caption'][:50]}...\"")


def main():
    parser = argparse.ArgumentParser(description="IG Tracker v2")
    parser.add_argument("--run", action="store_true", help="Full tracking run")
    parser.add_argument("--quick", action="store_true", help="Quick run (followers only)")
    parser.add_argument("--stats", metavar="USERNAME", help="Show stats for account")
    
    args = parser.parse_args()
    
    if args.run:
        run_tracking(full=True)
    elif args.quick:
        run_tracking(full=False)
    elif args.stats:
        show_stats(args.stats)
    else:
        parser.print_help()


if __name__ == "__main__":
    main()
