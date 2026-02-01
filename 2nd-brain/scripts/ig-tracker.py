#!/usr/bin/env python3
"""
Instagram Tracker - Track follower growth and post performance.
Uses direct Instagram API with cookie auth (no instaloader dependency issues).

Usage:
    python ig-tracker.py --list            # List tracked accounts
    python ig-tracker.py --add @username   # Add account to track
    python ig-tracker.py --remove @user    # Remove account from tracking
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
import requests
from datetime import datetime, timezone, timedelta
from pathlib import Path
from urllib.parse import quote

# Paths
DATA_DIR = Path.home() / ".clawdbot" / "ig-tracker"
COOKIES_FILE = DATA_DIR / "cookies.json"
ACCOUNTS_FILE = DATA_DIR / "accounts.json"
DATA_FILE = DATA_DIR / "data-v2.json"

# Rate limiting
MIN_DELAY = 3
MAX_DELAY = 6
ACCOUNT_DELAY = 10


def ensure_dirs():
    DATA_DIR.mkdir(parents=True, exist_ok=True)


def load_cookies() -> dict:
    """Load cookies from file."""
    if COOKIES_FILE.exists():
        with open(COOKIES_FILE) as f:
            return json.load(f)
    return {}


def save_cookies(cookies: dict):
    """Save cookies to file."""
    ensure_dirs()
    with open(COOKIES_FILE, 'w') as f:
        json.dump(cookies, f, indent=2)


def load_accounts() -> list:
    """Load list of tracked accounts."""
    if ACCOUNTS_FILE.exists():
        return json.loads(ACCOUNTS_FILE.read_text())
    return []


def save_accounts(accounts: list):
    """Save list of tracked accounts."""
    ensure_dirs()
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
    data["last_updated"] = datetime.now(timezone.utc).isoformat()
    DATA_FILE.write_text(json.dumps(data, indent=2))


def get_session() -> requests.Session:
    """Create requests session with Instagram cookies."""
    cookies = load_cookies()
    if not cookies:
        print("⚠ No cookies found. Set cookies via dashboard Settings tab.")
        return None
    
    session = requests.Session()
    
    # Set cookies
    for name, value in cookies.items():
        session.cookies.set(name, value, domain='.instagram.com', path='/')
    
    # Set headers
    csrf = cookies.get('csrftoken', '')
    session.headers.update({
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'X-CSRFToken': csrf,
        'X-IG-App-ID': '936619743392459',
        'X-ASBD-ID': '129477',
        'X-IG-WWW-Claim': '0',
        'Accept': '*/*',
        'Accept-Language': 'en-US,en;q=0.9',
        'Referer': 'https://www.instagram.com/',
        'Origin': 'https://www.instagram.com'
    })
    
    return session


def fetch_profile(session: requests.Session, username: str) -> dict:
    """Fetch profile data for a username."""
    url = f'https://www.instagram.com/api/v1/users/web_profile_info/?username={quote(username)}'
    
    try:
        resp = session.get(url, timeout=15)
        
        if resp.status_code == 404:
            return {'error': 'Account not found'}
        
        if resp.status_code == 401:
            return {'error': 'Unauthorized - cookies may have expired'}
        
        if resp.status_code != 200:
            return {'error': f'HTTP {resp.status_code}'}
        
        data = resp.json()
        
        if 'data' not in data or 'user' not in data['data']:
            return {'error': 'Invalid response structure'}
        
        user = data['data']['user']
        user_id = user.get('id', '')
        is_private = user.get('is_private', False)
        
        result = {
            'followers': user.get('edge_followed_by', {}).get('count', 0),
            'following': user.get('edge_follow', {}).get('count', 0),
            'posts': user.get('edge_owner_to_timeline_media', {}).get('count', 0),
            'is_private': is_private,
            'is_verified': user.get('is_verified', False),
            'bio': (user.get('biography') or '')[:200],
            'full_name': user.get('full_name', ''),
            'profile_pic': user.get('profile_pic_url_hd', ''),
            'user_id': user_id,
            'recent_posts': []
        }
        
        # Fetch posts via feed endpoint (works better than web_profile_info)
        # Note: deep scrape fetches all posts, handled in cmd_run
        if user_id and not is_private:
            posts = fetch_user_posts(session, user_id)
            result['recent_posts'] = posts
        
        return result
        
    except requests.exceptions.Timeout:
        return {'error': 'Request timeout'}
    except requests.exceptions.RequestException as e:
        return {'error': f'Request error: {str(e)[:50]}'}
    except json.JSONDecodeError:
        return {'error': 'Invalid JSON response'}
    except Exception as e:
        return {'error': str(e)[:50]}


def fetch_user_posts(session: requests.Session, user_id: str, count: int = 12) -> list:
    """Fetch recent posts for a user via feed endpoint."""
    url = f'https://www.instagram.com/api/v1/feed/user/{user_id}/?count={count}'
    
    try:
        resp = session.get(url, timeout=15)
        
        if resp.status_code != 200:
            return []
        
        data = resp.json()
        items = data.get('items', [])
        
        posts = []
        for item in items[:count]:
            post = {
                'id': item.get('code', ''),
                'type': 'video' if item.get('media_type') == 2 or item.get('video_versions') else 'image',
                'taken_at': datetime.fromtimestamp(
                    item.get('taken_at', 0),
                    tz=timezone.utc
                ).isoformat(),
                'likes': item.get('like_count', 0),
                'comments': item.get('comment_count', 0),
                'views': item.get('play_count', 0) or item.get('view_count', 0) or 0,
                'caption': (item.get('caption', {}) or {}).get('text', '')[:100] if item.get('caption') else ''
            }
            
            if post['id']:
                posts.append(post)
        
        return posts
        
    except Exception:
        return []


def fetch_all_posts(session: requests.Session, user_id: str, max_posts: int = 200) -> list:
    """Fetch all posts for a user with pagination (for deep scrape)."""
    all_posts = []
    max_id = None
    
    while len(all_posts) < max_posts:
        url = f'https://www.instagram.com/api/v1/feed/user/{user_id}/?count=12'
        if max_id:
            url += f'&max_id={max_id}'
        
        try:
            resp = session.get(url, timeout=15)
            
            if resp.status_code != 200:
                break
            
            data = resp.json()
            items = data.get('items', [])
            
            if not items:
                break
            
            for item in items:
                post = {
                    'id': item.get('code', ''),
                    'type': 'video' if item.get('media_type') == 2 or item.get('video_versions') else 'image',
                    'taken_at': datetime.fromtimestamp(
                        item.get('taken_at', 0),
                        tz=timezone.utc
                    ).isoformat(),
                    'likes': item.get('like_count', 0),
                    'comments': item.get('comment_count', 0),
                    'views': item.get('play_count', 0) or item.get('view_count', 0) or 0,
                    'caption': (item.get('caption', {}) or {}).get('text', '')[:100] if item.get('caption') else ''
                }
                
                if post['id']:
                    all_posts.append(post)
            
            # Get next page
            max_id = data.get('next_max_id')
            if not max_id or not data.get('more_available', False):
                break
            
            # Rate limit: wait between pages
            delay(2, 4)
            
        except Exception as e:
            print(f" [pagination error: {e}]", end="")
            break
    
    return all_posts[:max_posts]


def delay(min_s: float = MIN_DELAY, max_s: float = MAX_DELAY):
    """Random delay to avoid rate limits."""
    time.sleep(random.uniform(min_s, max_s))


def cmd_add(username: str):
    """Add account to tracking list."""
    ensure_dirs()
    username = username.lstrip("@").lower().strip()
    if not username:
        print("✗ Invalid username")
        return
    
    accounts = load_accounts()
    if username in accounts:
        print(f"⚠ @{username} is already tracked")
        return
    
    # Verify account exists
    print(f"Verifying @{username}...")
    session = get_session()
    if not session:
        # Add anyway without verification
        accounts.append(username)
        save_accounts(accounts)
        print(f"✓ Added @{username} (unverified - no session)")
        return
    
    result = fetch_profile(session, username)
    
    if 'error' in result:
        print(f"⚠ Warning: {result['error']}")
        # Add anyway
        accounts.append(username)
        save_accounts(accounts)
        print(f"✓ Added @{username} (with warning)")
    else:
        accounts.append(username)
        save_accounts(accounts)
        followers = result.get('followers', 0)
        private = " (private)" if result.get('is_private') else ""
        print(f"✓ Added @{username} ({followers:,} followers){private}")


def cmd_remove(username: str):
    """Remove account from tracking list."""
    username = username.lstrip("@").lower().strip()
    accounts = load_accounts()
    
    if username not in accounts:
        print(f"⚠ @{username} is not being tracked")
        return
    
    accounts.remove(username)
    save_accounts(accounts)
    print(f"✓ Removed @{username}")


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
        
        if latest and 'followers' in latest:
            followers = latest.get("followers", 0)
            engagement = latest.get("engagement_rate", 0)
            print(f"  @{username}: {followers:,} followers, {engagement:.2f}% engagement")
        else:
            print(f"  @{username}: (no data yet)")
    
    print()


def cmd_run(quick: bool = False, deep: bool = False):
    """Run a full scrape cycle."""
    ensure_dirs()
    
    accounts = load_accounts()
    if not accounts:
        print("No accounts to track.")
        print("Add accounts with: python ig-tracker.py --add @username")
        return
    
    session = get_session()
    if not session:
        print("Cannot run scrape without cookies.")
        print("Set cookies via dashboard Settings tab.")
        return
    
    mode = "Deep" if deep else ("Quick" if quick else "Full")
    print(f"\n📊 IG Tracker - {mode} Run")
    print("=" * 40)
    print(f"Tracking {len(accounts)} accounts")
    if deep:
        print("⚠️  Deep scrape: fetching ALL posts (slow, ~1-2 min per account)")
    print()
    
    data = load_data()
    
    if "accounts" not in data:
        data["accounts"] = {}
    if "posts_history" not in data:
        data["posts_history"] = {}
    
    timestamp = datetime.now(timezone.utc).isoformat()
    success_count = 0
    error_count = 0
    
    for i, username in enumerate(accounts):
        print(f"[{i+1}/{len(accounts)}] Fetching @{username}...", end=" ", flush=True)
        
        result = fetch_profile(session, username)
        
        if 'error' in result:
            print(f"⚠ {result['error']}")
            error_count += 1
            
            # Store error in data
            if username not in data["accounts"]:
                data["accounts"][username] = {"latest": {}, "history": [], "recent_posts": []}
            data["accounts"][username]["latest"]["error"] = result['error']
        else:
            followers = result.get('followers', 0)
            user_id = result.get('user_id', '')
            is_private = result.get('is_private', False)
            posts = result.get('recent_posts', [])
            
            # For deep scrape, fetch ALL posts
            all_posts = []
            if deep and user_id and not is_private:
                print("(fetching all posts...)", end=" ", flush=True)
                all_posts = fetch_all_posts(session, user_id, max_posts=200)
                print(f"({len(all_posts)} posts)", end=" ", flush=True)
            
            # Calculate RECENT stats (last 12 posts)
            engagement = 0
            if posts and followers > 0:
                total_interactions = sum(p['likes'] + p['comments'] for p in posts)
                engagement = (total_interactions / len(posts)) / followers * 100
            
            result['engagement_rate'] = round(engagement, 2)
            result['avg_likes'] = round(sum(p['likes'] for p in posts) / len(posts)) if posts else 0
            result['avg_comments'] = round(sum(p['comments'] for p in posts) / len(posts)) if posts else 0
            
            video_posts = [p for p in posts if p['type'] == 'video']
            result['avg_views'] = round(sum(p['views'] for p in video_posts) / len(video_posts)) if video_posts else 0
            
            # Calculate LIFETIME stats (all posts from deep scrape)
            if all_posts:
                lifetime_likes = sum(p['likes'] for p in all_posts)
                lifetime_comments = sum(p['comments'] for p in all_posts)
                lifetime_videos = [p for p in all_posts if p['type'] == 'video']
                lifetime_views = sum(p['views'] for p in lifetime_videos)
                
                result['lifetime_posts'] = len(all_posts)
                result['lifetime_avg_likes'] = round(lifetime_likes / len(all_posts)) if all_posts else 0
                result['lifetime_avg_comments'] = round(lifetime_comments / len(all_posts)) if all_posts else 0
                result['lifetime_avg_views'] = round(lifetime_views / len(lifetime_videos)) if lifetime_videos else 0
                result['lifetime_total_views'] = lifetime_views
                result['lifetime_total_likes'] = lifetime_likes
                
                # Lifetime engagement
                if followers > 0:
                    lifetime_eng = ((lifetime_likes + lifetime_comments) / len(all_posts)) / followers * 100
                    result['lifetime_engagement'] = round(lifetime_eng, 2)
            
            # Count recent posts
            now = datetime.now(timezone.utc)
            day_ago = now - timedelta(days=1)
            week_ago = now - timedelta(days=7)
            
            result['posts_24h'] = sum(1 for p in posts if datetime.fromisoformat(p['taken_at']) > day_ago)
            result['posts_7d'] = sum(1 for p in posts if datetime.fromisoformat(p['taken_at']) > week_ago)
            
            print(f"✓ {followers:,} followers, {engagement:.2f}% eng")
            success_count += 1
            
            # Update account data
            if username not in data["accounts"]:
                data["accounts"][username] = {"latest": {}, "history": [], "recent_posts": []}
            
            acc = data["accounts"][username]
            
            # Remove posts from latest (stored separately)
            latest_data = {k: v for k, v in result.items() if k != 'recent_posts'}
            if 'error' in acc.get('latest', {}):
                del acc['latest']['error']
            acc['latest'] = latest_data
            
            # Add to history
            acc['history'].append({
                "timestamp": timestamp,
                "followers": followers,
                "engagement_rate": engagement,
                "posts_24h": result.get('posts_24h', 0),
                "avg_views": result.get('avg_views', 0)
            })
            acc['history'] = acc['history'][-180:]  # Keep 180 entries
            
            # Update posts
            if not quick and posts:
                acc['recent_posts'] = posts
                
                # Track post history
                for post in posts:
                    post_id = post['id']
                    if post_id not in data['posts_history']:
                        data['posts_history'][post_id] = {
                            'username': username,
                            'type': post['type'],
                            'taken_at': post['taken_at'],
                            'snapshots': []
                        }
                    
                    data['posts_history'][post_id]['snapshots'].append({
                        'timestamp': timestamp,
                        'views': post['views'],
                        'likes': post['likes'],
                        'comments': post['comments']
                    })
                    data['posts_history'][post_id]['snapshots'] = \
                        data['posts_history'][post_id]['snapshots'][-60:]
        
        # Save after each account
        save_data(data)
        
        # Delay between accounts
        if i < len(accounts) - 1:
            delay(ACCOUNT_DELAY, ACCOUNT_DELAY + 5)
    
    # Clean old post history
    cutoff = (datetime.now(timezone.utc) - timedelta(days=30)).isoformat()
    old_posts = [
        pid for pid, pdata in data['posts_history'].items()
        if pdata['taken_at'] < cutoff and 
           (not pdata['snapshots'] or pdata['snapshots'][-1]['timestamp'] < cutoff)
    ]
    for pid in old_posts:
        del data['posts_history'][pid]
    
    save_data(data)
    
    print()
    print(f"✓ Done! {success_count} success, {error_count} errors")
    print(f"  Data saved to {DATA_FILE}")
    print(f"  View at: http://localhost:3000/ig-tracker")


def main():
    parser = argparse.ArgumentParser(
        description="Instagram Tracker - Track follower growth and post performance"
    )
    
    parser.add_argument("--add", metavar="@USER", help="Add account to track")
    parser.add_argument("--remove", metavar="@USER", help="Remove account from tracking")
    parser.add_argument("--list", action="store_true", help="List tracked accounts")
    parser.add_argument("--run", action="store_true", help="Run a scrape cycle")
    parser.add_argument("--quick", action="store_true", help="Quick mode (skip post details)")
    parser.add_argument("--deep", action="store_true", help="Deep scrape (fetch ALL posts for lifetime stats)")
    
    args = parser.parse_args()
    
    if args.add:
        cmd_add(args.add)
    elif args.remove:
        cmd_remove(args.remove)
    elif args.list:
        cmd_list()
    elif args.run:
        cmd_run(quick=args.quick, deep=args.deep)
    else:
        parser.print_help()


if __name__ == "__main__":
    main()
