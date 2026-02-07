#!/usr/bin/env python3
"""
Instagram Browser Tracker - Human-like browser automation for safe IG tracking.
Runs 24/7, checks accounts every ~20 min with natural behavior.

Usage:
    python ig-browser-tracker.py --login     # First time: manual login
    python ig-browser-tracker.py --run       # Start tracking (headless)
    python ig-browser-tracker.py --run --headed  # Start with visible browser
    python ig-browser-tracker.py --status    # Check current state
"""

import argparse
import json
import random
import sys
import time
import re
from datetime import datetime, timezone, timedelta
from pathlib import Path
from typing import Optional, Dict, List

from playwright.sync_api import sync_playwright, Page, BrowserContext

# Paths
DATA_DIR = Path.home() / ".clawdbot" / "ig-tracker"
# Dual profiles for load splitting - alternate to avoid rate limits
BROWSER_PROFILES = [
    Path.home() / ".clawdbot" / "ig-tracker-profile-1",
    Path.home() / ".clawdbot" / "ig-tracker-profile-2",
]
BROWSER_PROFILE = BROWSER_PROFILES[0]  # Default, will alternate in tracker loop
ACCOUNTS_FILE = DATA_DIR / "accounts.json"
DATA_FILE = DATA_DIR / "data-v2.json"
STATE_FILE = DATA_DIR / "browser-state.json"
THUMBNAILS_DIR = DATA_DIR / "thumbnails"
SCREENSHOTS_DIR = DATA_DIR / "screenshots"
ALERTS_FILE = DATA_DIR / "alerts.json"

# Milestones to track
FOLLOWER_MILESTONES = [100, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000]
VIEW_MILESTONES = [1000, 5000, 10000, 25000, 50000, 100000, 500000, 1000000]

# Timing (in seconds)
MIN_CHECK_INTERVAL = 5 * 60  # 5 min
MAX_CHECK_INTERVAL = 8 * 60  # 8 min
ACTION_DELAY_MIN = 1.5
ACTION_DELAY_MAX = 4.0
SCROLL_DELAY_MIN = 0.5
SCROLL_DELAY_MAX = 2.0

# Safety
MAX_DAILY_CHECKS = 100
BREAK_EVERY_HOURS = 3
BREAK_DURATION_MIN = 10 * 60  # 10 min
BREAK_DURATION_MAX = 20 * 60  # 20 min

# Scheduled check windows (4x per day)
# Format: hours in 24h format UTC (server time)
# CET = UTC+1, so: 08:00 CET = 07:00 UTC, etc.
CHECK_WINDOWS = [7, 11, 15, 19]  # 08:00, 12:00, 16:00, 20:00 CET
WINDOW_MODE = True  # Set to False for continuous mode


def ensure_dirs():
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    BROWSER_PROFILE.mkdir(parents=True, exist_ok=True)
    SCREENSHOTS_DIR.mkdir(parents=True, exist_ok=True)
    THUMBNAILS_DIR.mkdir(parents=True, exist_ok=True)


def load_accounts() -> List[str]:
    if ACCOUNTS_FILE.exists():
        return json.loads(ACCOUNTS_FILE.read_text())
    return []


def load_data() -> dict:
    if DATA_FILE.exists():
        return json.loads(DATA_FILE.read_text())
    return {"last_updated": None, "accounts": {}, "posts_history": {}}


def save_data(data: dict):
    data["last_updated"] = datetime.now(timezone.utc).isoformat()
    DATA_FILE.write_text(json.dumps(data, indent=2))


def load_state() -> dict:
    if STATE_FILE.exists():
        return json.loads(STATE_FILE.read_text())
    return {
        "last_check": None,
        "checks_today": 0,
        "today_date": None,
        "last_break": None,
        "queue_position": 0
    }


def save_state(state: dict):
    STATE_FILE.write_text(json.dumps(state, indent=2))


def random_delay(min_s: float = ACTION_DELAY_MIN, max_s: float = ACTION_DELAY_MAX):
    """Human-like random delay."""
    time.sleep(random.uniform(min_s, max_s))


def load_alerts() -> dict:
    """Load milestone alerts tracking."""
    if ALERTS_FILE.exists():
        return json.loads(ALERTS_FILE.read_text())
    return {"sent": {}, "pending": []}


def save_alerts(alerts: dict):
    """Save milestone alerts."""
    ALERTS_FILE.write_text(json.dumps(alerts, indent=2))


def check_milestones(username: str, old_data: dict, new_data: dict, alerts: dict) -> List[str]:
    """Check if account hit any milestones. Returns list of milestone messages."""
    messages = []
    sent_key = f"{username}"
    
    if sent_key not in alerts["sent"]:
        alerts["sent"][sent_key] = {"followers": [], "views": []}
    
    sent = alerts["sent"][sent_key]
    
    # Check follower milestones
    old_followers = old_data.get("followers", 0)
    new_followers = new_data.get("followers", 0)
    
    for milestone in FOLLOWER_MILESTONES:
        if milestone not in sent["followers"] and old_followers < milestone <= new_followers:
            messages.append(f"🎉 @{username} hit {milestone:,} followers!")
            sent["followers"].append(milestone)
    
    # Check view milestones (total views)
    old_views = old_data.get("total_views", 0)
    new_views = new_data.get("total_views", 0)
    
    for milestone in VIEW_MILESTONES:
        if milestone not in sent["views"] and old_views < milestone <= new_views:
            messages.append(f"🔥 @{username} hit {milestone:,} total views!")
            sent["views"].append(milestone)
    
    return messages


def queue_alert(alerts: dict, message: str):
    """Add alert to pending queue for Telegram delivery."""
    alerts["pending"].append({
        "message": message,
        "timestamp": datetime.now(timezone.utc).isoformat()
    })
    save_alerts(alerts)
    log(f"  📢 MILESTONE: {message}")


def log(msg: str):
    """Print with timestamp."""
    ts = datetime.now().strftime("%H:%M:%S")
    print(f"[{ts}] {msg}", flush=True)


class HumanBehavior:
    """Simulates human-like browser interactions."""
    
    def __init__(self, page: Page):
        self.page = page
    
    def random_mouse_move(self):
        """Move mouse to random position."""
        x = random.randint(100, 800)
        y = random.randint(100, 600)
        self.page.mouse.move(x, y)
    
    def human_scroll(self, direction: str = "down", amount: int = None):
        """Scroll like a human - variable speed, sometimes overshoots."""
        if amount is None:
            amount = random.randint(200, 500)
        
        if direction == "up":
            amount = -amount
        
        # Sometimes scroll in chunks
        if random.random() > 0.7:
            chunks = random.randint(2, 4)
            chunk_size = amount // chunks
            for _ in range(chunks):
                self.page.mouse.wheel(0, chunk_size)
                time.sleep(random.uniform(0.1, 0.3))
        else:
            self.page.mouse.wheel(0, amount)
        
        random_delay(SCROLL_DELAY_MIN, SCROLL_DELAY_MAX)
    
    def human_click(self, selector: str):
        """Click with slight position variance."""
        element = self.page.query_selector(selector)
        if element:
            box = element.bounding_box()
            if box:
                # Click slightly off-center like humans do
                x = box["x"] + box["width"] * random.uniform(0.3, 0.7)
                y = box["y"] + box["height"] * random.uniform(0.3, 0.7)
                self.page.mouse.click(x, y)
                random_delay()
                return True
        return False
    
    def browse_feed(self, duration_sec: int = 30):
        """Browse home feed naturally."""
        log("  Browsing feed...")
        self.page.goto("https://www.instagram.com/", wait_until="domcontentloaded")
        random_delay(2, 4)
        
        end_time = time.time() + duration_sec
        while time.time() < end_time:
            self.human_scroll("down")
            if random.random() > 0.8:
                self.random_mouse_move()
            time.sleep(random.uniform(1, 3))
    
    def view_story(self):
        """Maybe view a story."""
        if random.random() > 0.7:  # 30% chance
            log("  Viewing a story...")
            stories = self.page.query_selector_all('div[role="button"] canvas')
            if stories:
                stories[0].click()
                time.sleep(random.uniform(3, 8))
                self.page.keyboard.press("Escape")
                random_delay()


class InstagramScraper:
    """Extracts data from Instagram pages."""
    
    def __init__(self, page: Page):
        self.page = page
        self.human = HumanBehavior(page)
    
    def check_login_status(self) -> bool:
        """Check if we're logged in by trying to view a profile."""
        self.page.goto("https://www.instagram.com/instagram/", wait_until="domcontentloaded")
        time.sleep(5)
        
        # Check if redirected to login
        if "login" in self.page.url.lower() or "accounts/login" in self.page.url:
            return False
        
        # Check for login form
        login_form = self.page.query_selector('input[name="username"]')
        if login_form:
            return False
        
        # Check if we can see profile content (followers text)
        content = self.page.content().lower()
        if "followers" in content:
            return True
        
        # Check for navigation elements
        nav = self.page.query_selector('nav')
        return nav is not None
    
    def check_for_challenges(self) -> Optional[str]:
        """Check for rate limit or challenge screens."""
        content = self.page.content().lower()
        url = self.page.url.lower()
        
        # Check URL first (most reliable)
        if "/challenge/" in url or "checkpoint" in url:
            return "challenge_required"
        if "/accounts/login" in url:
            return "login_required"
        
        # Check for specific challenge/block phrases (avoid false positives from post content)
        if "suspicious activity" in content or "automated behavior" in content:
            return "suspicious_activity"
        if "we've detected unusual activity" in content:
            return "challenge_required"
        if "wait a few minutes before" in content or "try again later" in content:
            return "rate_limited"
        if "please log in" in content and "to continue" in content:
            return "login_required"
        
        return None
    
    def extract_profile_stats(self, username: str, deep_scan: bool = False) -> Optional[Dict]:
        """Navigate to profile and extract stats."""
        log(f"  Visiting @{username}...")
        
        try:
            self.page.goto(f"https://www.instagram.com/{username}/", wait_until="domcontentloaded", timeout=30000)
        except Exception as e:
            log(f"    ⚠️ Page load timeout: {str(e)[:50]}")
            return {"error": "timeout"}
        random_delay(2, 4)
        
        # Check for errors
        if "Page Not Found" in self.page.title() or "page isn't available" in self.page.content():
            return {"error": "Account not found"}
        
        challenge = self.check_for_challenges()
        if challenge:
            return {"error": challenge}
        
        # Extract stats from header
        try:
            # Get follower/following/posts counts
            stats = {}
            
            # Try multiple selectors for header - IG changes DOM often
            header_selectors = [
                'header section',
                'header',
                'main header',
                '[role="main"] header',
            ]
            
            text = ""
            for selector in header_selectors:
                elem = self.page.query_selector(selector)
                if elem:
                    text = elem.inner_text()
                    if "followers" in text.lower() or "following" in text.lower():
                        break
            
            # Fallback: try full page content
            if not text or ("followers" not in text.lower() and "following" not in text.lower()):
                text = self.page.content()
                # Extract just the visible text
                text = re.sub(r'<[^>]+>', ' ', text)
            
            # Parse "X posts", "X followers", "X following" - handle various formats
            posts_match = re.search(r'(\d[\d,\.]*)\s*posts?', text, re.I)
            followers_match = re.search(r'(\d[\d,\.]*[KMB]?)\s*followers?', text, re.I)
            following_match = re.search(r'(\d[\d,\.]*)\s*following', text, re.I)
            
            def parse_count(s: str) -> int:
                if not s:
                    return 0
                s = s.replace(',', '')
                if 'K' in s.upper():
                    return int(float(s.upper().replace('K', '')) * 1000)
                if 'M' in s.upper():
                    return int(float(s.upper().replace('M', '')) * 1000000)
                if 'B' in s.upper():
                    return int(float(s.upper().replace('B', '')) * 1000000000)
                return int(float(s))
            
            stats['followers'] = parse_count(followers_match.group(1)) if followers_match else 0
            stats['following'] = parse_count(following_match.group(1)) if following_match else 0
            stats['posts'] = parse_count(posts_match.group(1)) if posts_match else 0
            
            # Check if private
            stats['is_private'] = 'private' in text.lower() or "This account is private" in self.page.content()
            
            log(f"    Followers: {stats['followers']:,}, Posts: {stats['posts']}")
            
            # Extract recent posts if not private
            if not stats['is_private']:
                stats['recent_posts'] = self.extract_posts(username=username)
                
                # Get view counts from the reels grid page (more reliable)
                views_map = self.extract_views_from_reels_page(username, deep_scan=deep_scan)
                
                # Merge views into existing posts
                existing_ids = {p['id'] for p in stats['recent_posts']}
                for post in stats['recent_posts']:
                    if post['id'] in views_map:
                        post['views'] = views_map[post['id']]
                        post['type'] = 'video'  # If it has views, it's a reel/video
                
                # Add missing reels from views_map (older viral content not in main grid)
                for reel_id, views in views_map.items():
                    if reel_id not in existing_ids:
                        stats['recent_posts'].append({
                            'id': reel_id,
                            'type': 'video',
                            'url': f"https://www.instagram.com/reel/{reel_id}/",
                            'likes': 0,
                            'comments': 0,
                            'views': views,
                        })
                
                # Calculate total views from ALL reels (views_map is complete)
                total_views = sum(views_map.values()) if views_map else 0
                stats['total_views'] = total_views
                log(f"    Total views: {total_views:,}")
                
                # During deep scans, enrich top 5 posts with likes/comments
                if deep_scan:
                    video_posts = [p for p in stats['recent_posts'] if p.get('type') == 'video']
                    top_posts = sorted(video_posts, key=lambda x: x.get('views', 0), reverse=True)[:5]
                    if top_posts:
                        log(f"    Deep scan: enriching top {len(top_posts)} posts for likes...")
                        self.enrich_video_views(stats['recent_posts'], top_posts, username)
            else:
                stats['recent_posts'] = []
            
            return stats
            
        except Exception as e:
            # Screenshot for debugging
            screenshot_path = SCREENSHOTS_DIR / f"{username}_{int(time.time())}.png"
            self.page.screenshot(path=str(screenshot_path))
            return {"error": f"Parse error: {str(e)[:50]}"}
    
    def extract_views_from_reels_page(self, username: str, deep_scan: bool = False) -> Dict[str, int]:
        """Extract view counts from the /username/reels/ page grid.
        
        Args:
            username: Instagram username
            deep_scan: If True, scroll through ALL reels (slower but complete)
                      If False, only get latest ~21 reels (faster)
        """
        views_map = {}
        
        try:
            # Go to reels tab
            reels_url = f"https://www.instagram.com/{username}/reels/"
            self.page.goto(reels_url, wait_until="domcontentloaded", timeout=20000)
            random_delay(2, 3)
            
            # Close any popups
            try:
                self.page.keyboard.press("Escape")
                time.sleep(0.5)
            except:
                pass
            
            if deep_scan:
                # Deep scan: scroll and capture views AS WE GO (IG unloads old content!)
                log(f"    🔍 Deep scan - loading all reels...")
                total_scrolls = 0
                no_new_count = 0
                max_no_new = 8
                
                while no_new_count < max_no_new:
                    # Capture views from currently visible reels BEFORE scrolling
                    current_reels = self.page.query_selector_all('a[href*="/reel/"]')
                    new_found = 0
                    
                    for reel in current_reels:
                        try:
                            href = reel.get_attribute('href')
                            match = re.search(r'/reel/([^/]+)', href)
                            if not match:
                                continue
                            shortcode = match.group(1)
                            
                            # Skip if already captured
                            if shortcode in views_map:
                                continue
                            
                            # Extract views from this reel
                            reel_text = reel.evaluate('el => el.innerText || ""')
                            views = 0
                            
                            # K/M format
                            km_match = re.search(r'(\d+(?:\.\d+)?[KkMm])', reel_text)
                            if km_match:
                                views = self._parse_count(km_match.group(1))
                            else:
                                # Comma format
                                comma_match = re.search(r'(\d{1,3}(?:,\d{3})+)', reel_text)
                                if comma_match:
                                    views = self._parse_count(comma_match.group(1))
                            
                            if views > 0:
                                views_map[shortcode] = views
                                new_found += 1
                        except:
                            continue
                    
                    if new_found == 0:
                        no_new_count += 1
                    else:
                        no_new_count = 0
                    
                    # Scroll down slowly
                    self.human.human_scroll("down", 800)
                    random_delay(2, 3)
                    total_scrolls += 1
                    
                    if total_scrolls > 40:
                        break
                
                log(f"    📊 Deep scan found {len(views_map)} reels ({total_scrolls} scrolls)")
            else:
                # Quick scan: just get latest ~21 reels (3 rows)
                for _ in range(3):
                    self.human.human_scroll("down", 800)
                    random_delay(0.5, 1)
            
            # Find all reel links
            reels = self.page.query_selector_all('a[href*="/reel/"]')
            
            for reel in reels:
                try:
                    href = reel.get_attribute('href')
                    shortcode_match = re.search(r'/reel/([^/]+)', href)
                    if not shortcode_match:
                        continue
                    shortcode = shortcode_match.group(1)
                    
                    # Get THIS reel's inner text (not parent container - that includes all reels!)
                    reel_text = reel.evaluate('el => el.innerText || ""')
                    
                    # Find view count - can be "15K", "3,529", "272K", etc
                    views = 0
                    
                    # Pattern 1: Numbers with K/M suffix (15K, 17.3K, 1.2M)
                    km_matches = re.findall(r'(\d+(?:\.\d+)?[KkMm])', reel_text)
                    for m in km_matches:
                        try:
                            v = self._parse_count(m)
                            if v > views:
                                views = v
                        except:
                            pass
                    
                    # Pattern 2: Numbers with commas (3,529)
                    comma_matches = re.findall(r'(\d{1,3}(?:,\d{3})+)', reel_text)
                    for m in comma_matches:
                        try:
                            v = self._parse_count(m)
                            if v > views:
                                views = v
                        except:
                            pass
                    
                    # Pattern 3: Plain numbers if no other match
                    if views == 0:
                        plain_matches = re.findall(r'(\d+)', reel_text)
                        for m in plain_matches:
                            try:
                                v = int(m)
                                if v > views and v > 10:  # Skip tiny numbers like likes/comments
                                    views = v
                            except:
                                pass
                    
                    if views > 0:
                        views_map[shortcode] = views
                except:
                    continue
            
            log(f"    Extracted views for {len(views_map)} reels from grid")
        except Exception as e:
            log(f"    ⚠️ Could not get views from reels page: {str(e)[:50]}")
        
        return views_map
    
    def _parse_count(self, s: str) -> int:
        """Convert 15.4K to 15400, 255K to 255000, 1.2M to 1200000."""
        s = s.strip().upper()
        if 'M' in s:
            return int(float(s.replace('M', '').replace(',', '')) * 1000000)
        elif 'K' in s:
            return int(float(s.replace('K', '').replace(',', '')) * 1000)
        else:
            return int(s.replace(',', ''))
    
    def extract_posts(self, max_posts: int = 50, username: str = "") -> List[Dict]:
        """Extract posts from profile grid with thumbnails."""
        posts = []
        seen_shortcodes = set()
        self._current_username = username
        
        # Scroll to load posts (limited scrolls for speed)
        last_count = 0
        scroll_attempts = 0
        max_scroll_attempts = 10  # Reduced for speed
        
        while scroll_attempts < max_scroll_attempts:
            # Find all post links
            post_links = self.page.query_selector_all('a[href*="/p/"], a[href*="/reel/"]')
            
            for link in post_links:
                try:
                    href = link.get_attribute('href')
                    if not href:
                        continue
                    
                    match = re.search(r'/(?:p|reel)/([A-Za-z0-9_-]+)/', href)
                    if not match:
                        continue
                    
                    shortcode = match.group(1)
                    if shortcode in seen_shortcodes:
                        continue
                    
                    seen_shortcodes.add(shortcode)
                    is_reel = '/reel/' in href
                    
                    post_data = {
                        'id': shortcode,
                        'type': 'video' if is_reel else 'image',
                        'url': f"https://www.instagram.com/{'reel' if is_reel else 'p'}/{shortcode}/",
                        'likes': 0,
                        'comments': 0,
                        'views': 0,
                    }
                    
                    # Capture thumbnail from grid (all posts)
                    if True:  # Capture all thumbnails
                        try:
                            thumb_path = THUMBNAILS_DIR / f"{username}_{shortcode}.jpg"
                            if not thumb_path.exists():
                                link.screenshot(path=str(thumb_path), type="jpeg", quality=75)
                            post_data['thumbnail'] = str(thumb_path)
                        except Exception:
                            pass
                    
                    # Check for video indicators
                    if not is_reel:
                        try:
                            inner = link.inner_html().lower()
                            if 'video' in inner or 'reel' in inner or 'clip' in inner:
                                post_data['type'] = 'video'
                        except:
                            pass
                    
                    posts.append(post_data)
                    
                except Exception:
                    continue
            
            # Exit conditions
            if len(posts) >= max_posts:
                break
            
            if len(posts) == last_count:
                scroll_attempts += 1
                if scroll_attempts >= 3:  # Faster exit
                    break
            else:
                scroll_attempts = 0
                last_count = len(posts)
            
            self.human.human_scroll("down", 1000)
            random_delay(0.5, 1.0)
        
        log(f"    Found {len(posts)} posts, {sum(1 for p in posts if p.get('thumbnail'))} thumbnails")
        return posts
    
    def enrich_video_views(self, all_posts: List[Dict], video_posts: List[Dict], username: str = "") -> List[Dict]:
        """Visit video posts to get views, thumbnails, captions, and metadata."""
        # Already limited by caller - just log
        log(f"    Enriching {len(video_posts)} videos with thumbnails & dates...")
        
        # Create a map for quick lookup
        post_map = {p['id']: p for p in all_posts}
        
        for i, post in enumerate(video_posts):
            try:
                if (i + 1) % 5 == 0:
                    log(f"    ... checked {i + 1}/{len(video_posts)} videos")
                
                # Try /reel/ first (most videos are reels), fallback to /p/
                post_id = post['id']
                post_url = f"https://www.instagram.com/reel/{post_id}/"
                self.page.goto(post_url, wait_until="domcontentloaded", timeout=15000)
                random_delay(1, 2)
                
                # If redirected to /p/, that's fine - it's the same content
                current_url = self.page.url
                
                content = self.page.content()
                p = post_map[post['id']]
                
                # Store the actual URL (might be /p/ or /reel/)
                p['url'] = current_url
                
                # Try multiple patterns to find views
                views = 0
                # Pattern 1: "X views" or "X,XXX views"
                views_match = re.search(r'([\d,\.]+)\s*views?', content, re.I)
                if views_match:
                    views = int(views_match.group(1).replace(',', '').replace('.', ''))
                # Pattern 2: "viewCount":"X" in JSON/script
                if views == 0:
                    json_match = re.search(r'"viewCount"[:\s]*["\']?(\d+)', content)
                    if json_match:
                        views = int(json_match.group(1))
                # Pattern 3: "video_view_count":X
                if views == 0:
                    json_match2 = re.search(r'video_view_count["\s:]+(\d+)', content)
                    if json_match2:
                        views = int(json_match2.group(1))
                # Pattern 4: plays count
                if views == 0:
                    plays_match = re.search(r'([\d,]+)\s*plays?', content, re.I)
                    if plays_match:
                        views = int(plays_match.group(1).replace(',', ''))
                
                p['views'] = views
                
                # Also grab likes if available
                likes_match = re.search(r'([\d,]+)\s*likes?', content, re.I)
                if likes_match:
                    p['likes'] = int(likes_match.group(1).replace(',', ''))
                
                # Extract caption/text
                try:
                    # Caption is usually in a span or div after the username
                    caption_elem = self.page.query_selector('article h1, article span[dir="auto"]')
                    if caption_elem:
                        caption_text = caption_elem.inner_text().strip()
                        if caption_text and len(caption_text) > 3:
                            p['caption'] = caption_text[:500]  # Limit to 500 chars
                except Exception:
                    pass
                
                # Try to extract post date from meta or time element
                try:
                    time_elem = self.page.query_selector('time[datetime]')
                    if time_elem:
                        p['posted_at'] = time_elem.get_attribute('datetime')
                except Exception:
                    pass
                
                # Capture thumbnail of the video post
                try:
                    # Try to find the video/image element
                    media_elem = self.page.query_selector('article video, article img[style*="object-fit"], article div[role="button"] img')
                    if media_elem:
                        thumb_path = THUMBNAILS_DIR / f"{username}_{post['id']}.jpg"
                        media_elem.screenshot(path=str(thumb_path), type="jpeg", quality=70)
                        p['thumbnail'] = str(thumb_path)
                    else:
                        # Fallback: screenshot the main article area
                        article = self.page.query_selector('article')
                        if article:
                            thumb_path = THUMBNAILS_DIR / f"{username}_{post['id']}.jpg"
                            article.screenshot(path=str(thumb_path), type="jpeg", quality=70)
                            p['thumbnail'] = str(thumb_path)
                except Exception:
                    pass  # Thumbnail capture is best-effort
                
                # Progress log every 10 videos
                if (i + 1) % 10 == 0:
                    log(f"    ... checked {i + 1}/{len(video_posts)} videos")
                
            except Exception as e:
                log(f"    ⚠️ Error on video {i+1}: {str(e)[:50]}")
                continue
        
        total_views = sum(p.get('views', 0) for p in all_posts if p['type'] == 'video')
        log(f"    Total video views: {total_views:,}")
        
        return list(post_map.values())


def cmd_login():
    """Interactive login - run headed to manually log in."""
    ensure_dirs()
    
    print("\n🔐 Instagram Browser Login")
    print("=" * 40)
    print("A browser will open. Log in to Instagram manually.")
    print("After login, close the browser to save the session.")
    print()
    
    with sync_playwright() as p:
        context = p.chromium.launch_persistent_context(
            str(BROWSER_PROFILE),
            headless=False,
            viewport={"width": 1280, "height": 720},
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        )
        
        page = context.new_page()
        page.goto("https://www.instagram.com/")
        
        print("Waiting for you to log in...")
        print("Close the browser when done.")
        
        # Wait for browser to close
        try:
            while len(context.pages) > 0:
                time.sleep(1)
        except:
            pass
        
        context.close()
    
    print("\n✓ Session saved to:", BROWSER_PROFILE)
    print("Run with --run to start tracking.")


def load_and_inject_cookies(context) -> bool:
    """Load cookies from file and inject into browser context."""
    cookies_file = DATA_DIR / "cookies.json"
    if not cookies_file.exists():
        return False
    
    try:
        cookies_raw = json.loads(cookies_file.read_text())
        cookies = []
        for name, value in cookies_raw.items():
            cookies.append({
                "name": name,
                "value": value,
                "domain": ".instagram.com",
                "path": "/",
                "secure": True,
                "httpOnly": name in ["sessionid", "datr", "mid", "rur", "ig_did"],
                "sameSite": "Lax"
            })
        context.add_cookies(cookies)
        return True
    except Exception as e:
        log(f"Failed to load cookies: {e}")
        return False


def get_next_window_time() -> tuple[datetime, int]:
    """Get the next check window start time and which window index."""
    now = datetime.now()
    current_hour = now.hour
    
    # Find next window
    for i, window_hour in enumerate(CHECK_WINDOWS):
        if current_hour < window_hour:
            next_window = now.replace(hour=window_hour, minute=0, second=0, microsecond=0)
            return next_window, i
    
    # All windows passed today, next is tomorrow's first window
    tomorrow = now + timedelta(days=1)
    next_window = tomorrow.replace(hour=CHECK_WINDOWS[0], minute=0, second=0, microsecond=0)
    return next_window, 0


def is_in_check_window() -> bool:
    """Check if we're currently in a check window (within 2 hours of window start)."""
    now = datetime.now()
    current_hour = now.hour
    
    for window_hour in CHECK_WINDOWS:
        # Window lasts ~2 hours (enough time to check all accounts)
        if window_hour <= current_hour < window_hour + 2:
            return True
    return False


def cmd_run(headed: bool = False):
    """Main tracking loop with dual-profile load splitting."""
    ensure_dirs()
    
    accounts = load_accounts()
    if not accounts:
        print("No accounts to track. Add accounts first.")
        return
    
    log(f"Starting IG Browser Tracker")
    if WINDOW_MODE:
        log(f"Tracking {len(accounts)} accounts in 4 daily windows: {CHECK_WINDOWS}")
    else:
        log(f"Tracking {len(accounts)} accounts, continuous mode")
    log(f"Mode: {'Headed' if headed else 'Headless'}")
    log(f"Using {len(BROWSER_PROFILES)} profiles for load splitting")
    
    state = load_state()
    profile_index = state.get("profile_index", 0)
    
    # Reset daily counter if new day
    today = datetime.now().strftime("%Y-%m-%d")
    if state.get("today_date") != today:
        state["checks_today"] = 0
        state["today_date"] = today
    
    with sync_playwright() as p:
        # Alternate between profiles
        current_profile = BROWSER_PROFILES[profile_index % len(BROWSER_PROFILES)]
        log(f"Using profile {profile_index % len(BROWSER_PROFILES) + 1}: {current_profile.name}")
        
        context = p.chromium.launch_persistent_context(
            str(current_profile),
            headless=not headed,
            viewport={"width": 1280, "height": 720},
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        )
        
        # Skip cookie injection - persistent context already has session from --login
        # Old code was overwriting fresh login with stale cookies.json
        log("Using persistent browser session...")
        
        page = context.new_page()
        scraper = InstagramScraper(page)
        
        # Check if logged in
        log("Checking login status...")
        if not scraper.check_login_status():
            log("❌ Not logged in! Cookies may be expired.")
            context.close()
            return
        log("✓ Logged in")
        
        # Main loop
        try:
            while True:
                data = load_data()
                
                # Reset daily counter if new day
                today = datetime.now().strftime("%Y-%m-%d")
                if state.get("today_date") != today:
                    state["checks_today"] = 0
                    state["today_date"] = today
                    save_state(state)
                    log(f"🔄 New day ({today}) — daily counter reset")
                
                # Check daily limit
                if state["checks_today"] >= MAX_DAILY_CHECKS:
                    log(f"Daily limit reached ({MAX_DAILY_CHECKS}). Waiting until midnight.")
                    time.sleep(3600)  # Check again in an hour
                    continue
                
                # Window mode: wait for next check window if not in one
                if WINDOW_MODE and not is_in_check_window():
                    next_window, window_idx = get_next_window_time()
                    wait_seconds = (next_window - datetime.now()).total_seconds()
                    if wait_seconds > 60:
                        log(f"⏰ Outside check window. Next window: {next_window.strftime('%H:%M')} (in {wait_seconds/3600:.1f}h)")
                        # Sleep in chunks so we can respond to signals
                        while wait_seconds > 0:
                            sleep_chunk = min(wait_seconds, 1800)  # 30 min chunks
                            time.sleep(sleep_chunk)
                            wait_seconds -= sleep_chunk
                            # Recheck if we're now in a window
                            if is_in_check_window():
                                break
                        log(f"🟢 Check window started - beginning account checks")
                
                # Maybe take a break
                last_break = state.get("last_break")
                if last_break:
                    hours_since_break = (time.time() - last_break) / 3600
                    if hours_since_break >= BREAK_EVERY_HOURS:
                        break_duration = random.randint(BREAK_DURATION_MIN, BREAK_DURATION_MAX)
                        log(f"Taking a {break_duration // 60} min break...")
                        state["last_break"] = time.time()
                        save_state(state)
                        time.sleep(break_duration)
                else:
                    state["last_break"] = time.time()
                
                # Get next account
                queue_pos = state.get("queue_position", 0) % len(accounts)
                username = accounts[queue_pos]
                
                log(f"[{queue_pos + 1}/{len(accounts)}] Checking @{username}")
                
                # Decide if we need a deep scan (once per day per account)
                do_deep_scan = False
                acc_data = data.get("accounts", {}).get(username, {})
                last_deep = acc_data.get("last_deep_scan")
                
                if last_deep:
                    try:
                        last_deep_time = datetime.fromisoformat(last_deep.replace("Z", "+00:00"))
                        hours_since_deep = (datetime.now(timezone.utc) - last_deep_time).total_seconds() / 3600
                        do_deep_scan = hours_since_deep >= 24
                    except:
                        do_deep_scan = True
                else:
                    do_deep_scan = True  # Never done deep scan
                
                if do_deep_scan:
                    log(f"    📊 Performing daily deep scan...")
                
                # Maybe browse feed first (30% chance)
                if random.random() > 0.7:
                    scraper.human.browse_feed(duration_sec=random.randint(15, 30))
                
                # Scrape the account
                result = scraper.extract_profile_stats(username, deep_scan=do_deep_scan)
                
                if result:
                    # Check for challenges
                    if result.get("error") == "rate_limited":
                        log("⚠️ Rate limited! Pausing for 1 hour...")
                        time.sleep(3600)
                        continue
                    elif result.get("error") == "suspicious_activity":
                        log("⚠️ Suspicious activity warning! Pausing for 2 hours...")
                        time.sleep(7200)
                        continue
                    elif result.get("error") == "login_required":
                        log("❌ Login required! Session may have expired.")
                        break
                    
                    # Update data
                    if username not in data["accounts"]:
                        data["accounts"][username] = {"latest": {}, "history": [], "recent_posts": []}
                    
                    acc = data["accounts"][username]
                    
                    if "error" not in result:
                        posts = result.pop("recent_posts", [])
                        acc["latest"] = result
                        acc["latest"]["last_browser_check"] = datetime.now(timezone.utc).isoformat()
                        
                        # Record deep scan time if we did one
                        if do_deep_scan:
                            acc["last_deep_scan"] = datetime.now(timezone.utc).isoformat()
                            log(f"    ✅ Deep scan complete")
                        
                        # Calculate engagement if we have post data
                        if posts and result.get("followers", 0) > 0:
                            total_interactions = sum(p.get("likes", 0) + p.get("comments", 0) for p in posts)
                            if total_interactions > 0:
                                engagement = (total_interactions / len(posts)) / result["followers"] * 100
                                acc["latest"]["engagement_rate"] = round(engagement, 2)
                        
                        if posts:
                            acc["recent_posts"] = posts
                            
                            # Calculate averages
                            acc["latest"]["avg_likes"] = sum(p.get("likes", 0) for p in posts) // len(posts) if posts else 0
                            video_posts = [p for p in posts if p.get("type") == "video"]
                            acc["latest"]["avg_views"] = sum(p.get("views", 0) for p in video_posts) // len(video_posts) if video_posts else 0
                            
                            # Track total views and 24h growth
                            now = datetime.now(timezone.utc)
                            
                            # HIGH WATER MARK: Views can only go UP, never down
                            # Get previous snapshot's post views to compare
                            prev_post_views = {}
                            if acc.get("view_snapshots"):
                                prev_post_views = acc["view_snapshots"][-1].get("post_views", {})
                            
                            # For each post, use max of current and previous views
                            current_post_views = {}
                            for p in video_posts:
                                post_id = p["id"]
                                current_views = p.get("views", 0)
                                prev_views = prev_post_views.get(post_id, 0)
                                # Use the higher value (high water mark)
                                current_post_views[post_id] = max(current_views, prev_views)
                            
                            # Also keep high water marks for posts no longer in recent_posts
                            for post_id, views in prev_post_views.items():
                                if post_id not in current_post_views:
                                    current_post_views[post_id] = views
                            
                            total_views = sum(current_post_views.values())
                            
                            # Never let total_views decrease
                            prev_total = acc.get("latest", {}).get("total_views", 0)
                            total_views = max(total_views, prev_total)
                            acc["latest"]["total_views"] = total_views
                            
                            # Initialize view_snapshots if needed
                            if "view_snapshots" not in acc:
                                acc["view_snapshots"] = []
                            
                            # Add current snapshot with high water mark views
                            acc["view_snapshots"].append({
                                "timestamp": now.isoformat(),
                                "total_views": total_views,
                                "post_views": current_post_views
                            })
                            
                            # Keep only last 7 days of snapshots
                            cutoff = now - timedelta(days=7)
                            acc["view_snapshots"] = [
                                s for s in acc["view_snapshots"]
                                if datetime.fromisoformat(s["timestamp"].replace("Z", "+00:00")) > cutoff
                            ]
                            
                            # Calculate 24h view growth
                            cutoff_24h = now - timedelta(hours=24)
                            old_snapshots = [
                                s for s in acc["view_snapshots"]
                                if datetime.fromisoformat(s["timestamp"].replace("Z", "+00:00")) < cutoff_24h
                            ]
                            if old_snapshots:
                                oldest_24h = old_snapshots[-1]  # Most recent one older than 24h
                                views_24h_ago = oldest_24h.get("total_views", 0)
                                acc["latest"]["views_24h"] = total_views - views_24h_ago
                            else:
                                acc["latest"]["views_24h"] = 0
                            
                            log(f"    Total views: {total_views:,} (+{acc['latest'].get('views_24h', 0):,} 24h)")
                        
                        # Add to history
                        acc["history"].append({
                            "timestamp": datetime.now(timezone.utc).isoformat(),
                            "followers": result.get("followers", 0),
                            "engagement_rate": acc["latest"].get("engagement_rate", 0),
                            "total_views": acc["latest"].get("total_views", 0),
                            "views_24h": acc["latest"].get("views_24h", 0)
                        })
                        acc["history"] = acc["history"][-180:]
                        
                        # Check for milestones
                        alerts = load_alerts()
                        old_data = acc.get("_prev_latest", {})
                        milestone_msgs = check_milestones(username, old_data, acc["latest"], alerts)
                        for msg in milestone_msgs:
                            queue_alert(alerts, msg)
                        acc["_prev_latest"] = dict(acc["latest"])  # Store for next comparison
                        
                        log(f"  ✓ Updated @{username}")
                    else:
                        acc["latest"]["error"] = result["error"]
                        acc["latest"]["last_browser_check"] = datetime.now(timezone.utc).isoformat()
                        log(f"  ⚠️ {result['error']}")
                    
                    save_data(data)
                
                # Update state
                new_pos = (queue_pos + 1) % len(accounts)
                state["queue_position"] = new_pos
                state["checks_today"] = state.get("checks_today", 0) + 1
                state["last_check"] = time.time()
                
                # Switch profile after completing a full cycle
                if new_pos == 0 and len(BROWSER_PROFILES) > 1:
                    state["profile_index"] = (state.get("profile_index", 0) + 1) % len(BROWSER_PROFILES)
                    log(f"Cycle complete - will use profile {state['profile_index'] + 1} next restart")
                
                save_state(state)
                
                # Wait for next check
                wait_time = random.randint(MIN_CHECK_INTERVAL, MAX_CHECK_INTERVAL)
                log(f"Next check in {wait_time // 60} min...")
                time.sleep(wait_time)
                
        except KeyboardInterrupt:
            log("Stopping...")
        finally:
            context.close()
    
    log("Browser tracker stopped.")


def cmd_status():
    """Show current state."""
    state = load_state()
    data = load_data()
    accounts = load_accounts()
    
    print("\n📊 IG Browser Tracker Status")
    print("=" * 40)
    print(f"Accounts tracked: {len(accounts)}")
    print(f"Queue position: {state.get('queue_position', 0) + 1}/{len(accounts)}")
    print(f"Checks today: {state.get('checks_today', 0)}/{MAX_DAILY_CHECKS}")
    
    last_check = state.get("last_check")
    if last_check:
        mins_ago = (time.time() - last_check) / 60
        print(f"Last check: {mins_ago:.0f} min ago")
    
    print(f"\nData file: {DATA_FILE}")
    print(f"Browser profile: {BROWSER_PROFILE}")


def main():
    parser = argparse.ArgumentParser(description="Instagram Browser Tracker")
    parser.add_argument("--login", action="store_true", help="Manual login (opens browser)")
    parser.add_argument("--run", action="store_true", help="Start tracking")
    parser.add_argument("--headed", action="store_true", help="Run with visible browser")
    parser.add_argument("--status", action="store_true", help="Show current status")
    
    args = parser.parse_args()
    
    if args.login:
        cmd_login()
    elif args.run:
        cmd_run(headed=args.headed)
    elif args.status:
        cmd_status()
    else:
        parser.print_help()


if __name__ == "__main__":
    main()
