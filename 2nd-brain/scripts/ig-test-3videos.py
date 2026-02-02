#!/usr/bin/env python3
"""Test script: capture 3 videos with views and thumbnails correctly."""

from playwright.sync_api import sync_playwright
import re
import time
import os
from pathlib import Path

PROFILE = os.path.expanduser("~/.clawdbot/ig-tracker/browser-profile")
THUMB_DIR = Path("/tmp/ig-test-thumbs")
THUMB_DIR.mkdir(exist_ok=True)

def test_capture():
    print("Starting test...")
    
    with sync_playwright() as p:
        browser = p.chromium.launch_persistent_context(
            PROFILE,
            headless=True,
            viewport={"width": 1280, "height": 720}
        )
        
        page = browser.new_page()
        
        # Go to a profile with known videos
        print("\n1. Going to @nolakender profile...")
        page.goto("https://www.instagram.com/nolakender/", timeout=30000)
        time.sleep(3)
        
        # Check if logged in
        if "login" in page.url.lower():
            print("ERROR: Not logged in!")
            browser.close()
            return
        
        print("   ✓ Logged in")
        
        # Find reel links
        print("\n2. Finding reels...")
        reel_links = page.query_selector_all('a[href*="/reel/"]')
        post_links = page.query_selector_all('a[href*="/p/"]')
        print(f"   Found {len(reel_links)} reel links, {len(post_links)} post links")
        
        # Get first 3 reel shortcodes
        reels = []
        for link in reel_links[:5]:
            href = link.get_attribute('href')
            match = re.search(r'/reel/([A-Za-z0-9_-]+)/', href)
            if match and match.group(1) not in [r['id'] for r in reels]:
                reels.append({'id': match.group(1), 'url': f"https://www.instagram.com/reel/{match.group(1)}/"})
                if len(reels) >= 3:
                    break
        
        print(f"   Selected {len(reels)} reels: {[r['id'] for r in reels]}")
        
        # Visit each reel and capture data
        print("\n3. Capturing reel data...")
        for i, reel in enumerate(reels):
            print(f"\n   Reel {i+1}: {reel['id']}")
            print(f"   URL: {reel['url']}")
            
            page.goto(reel['url'], timeout=30000)
            time.sleep(3)
            
            # Get page content
            content = page.content()
            
            # Try to find views - multiple methods
            views = 0
            
            # Method 1: visible text "X views"
            views_elem = page.query_selector('span:has-text("views")')
            if views_elem:
                text = views_elem.inner_text()
                print(f"   Found views element: '{text}'")
                match = re.search(r'([\d,]+)', text)
                if match:
                    views = int(match.group(1).replace(',', ''))
            
            # Method 2: "X plays"
            if views == 0:
                plays_elem = page.query_selector('span:has-text("plays")')
                if plays_elem:
                    text = plays_elem.inner_text()
                    print(f"   Found plays element: '{text}'")
                    match = re.search(r'([\d,]+)', text)
                    if match:
                        views = int(match.group(1).replace(',', ''))
            
            # Method 3: JSON in page
            if views == 0:
                json_match = re.search(r'"playCount"[:\s]*(\d+)', content)
                if json_match:
                    views = int(json_match.group(1))
                    print(f"   Found playCount in JSON: {views}")
            
            if views == 0:
                json_match = re.search(r'"video_view_count"[:\s]*(\d+)', content)
                if json_match:
                    views = int(json_match.group(1))
                    print(f"   Found video_view_count in JSON: {views}")
            
            if views == 0:
                json_match = re.search(r'viewCount["\s:]+(\d+)', content)
                if json_match:
                    views = int(json_match.group(1))
                    print(f"   Found viewCount: {views}")
            
            print(f"   VIEWS: {views:,}")
            reel['views'] = views
            
            # Capture thumbnail
            thumb_path = THUMB_DIR / f"reel_{reel['id']}.jpg"
            try:
                # Try video element first
                video = page.query_selector('video')
                if video:
                    video.screenshot(path=str(thumb_path), type="jpeg", quality=80)
                    print(f"   ✓ Thumbnail saved (video): {thumb_path}")
                else:
                    # Try main content area
                    article = page.query_selector('article')
                    if article:
                        article.screenshot(path=str(thumb_path), type="jpeg", quality=80)
                        print(f"   ✓ Thumbnail saved (article): {thumb_path}")
                    else:
                        print(f"   ✗ Could not find element for thumbnail")
                reel['thumbnail'] = str(thumb_path)
            except Exception as e:
                print(f"   ✗ Thumbnail error: {e}")
            
            time.sleep(1)
        
        browser.close()
        
        # Summary
        print("\n" + "="*50)
        print("SUMMARY")
        print("="*50)
        for reel in reels:
            print(f"  {reel['id']}: {reel.get('views', 0):,} views, thumb: {reel.get('thumbnail', 'NONE')}")
        
        total = sum(r.get('views', 0) for r in reels)
        print(f"\n  Total views: {total:,}")
        print(f"  Thumbnails: {THUMB_DIR}")

if __name__ == "__main__":
    test_capture()
