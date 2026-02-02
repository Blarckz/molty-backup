#!/usr/bin/env python3
"""Test: capture likes, comments, thumbnails from 3 reels."""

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
        
        # Go to profile
        print("\n1. Going to @nolakender profile...")
        page.goto("https://www.instagram.com/nolakender/", timeout=30000)
        time.sleep(3)
        
        if "login" in page.url.lower():
            print("ERROR: Not logged in!")
            browser.close()
            return
        print("   ✓ Logged in")
        
        # Find reels on profile grid
        print("\n2. Finding reels...")
        reel_links = page.query_selector_all('a[href*="/reel/"]')
        print(f"   Found {len(reel_links)} reel links")
        
        reels = []
        for link in reel_links[:3]:
            href = link.get_attribute('href')
            match = re.search(r'/reel/([A-Za-z0-9_-]+)/', href)
            if match:
                reels.append({
                    'id': match.group(1), 
                    'url': f"https://www.instagram.com/p/{match.group(1)}/"  # Use /p/ for detail view
                })
        
        print(f"   Selected {len(reels)} reels")
        
        # Visit each reel detail page
        print("\n3. Capturing data from detail pages...")
        for i, reel in enumerate(reels):
            print(f"\n   Reel {i+1}: {reel['id']}")
            
            page.goto(reel['url'], timeout=30000)
            time.sleep(3)
            
            # Close any popup
            try:
                page.keyboard.press('Escape')
                time.sleep(0.5)
            except:
                pass
            
            # Get likes - look for heart icon with number
            likes = 0
            try:
                # Find section with engagement metrics
                like_section = page.query_selector('section')
                if like_section:
                    text = like_section.inner_text()
                    # Extract first number (usually likes)
                    nums = re.findall(r'(\d+)', text)
                    if nums:
                        likes = int(nums[0])
            except Exception as e:
                print(f"   Likes error: {e}")
            
            print(f"   Likes: {likes}")
            reel['likes'] = likes
            
            # Get comments count
            comments = 0
            try:
                text = page.inner_text('article')
                # Look for pattern like "View all X comments"
                comm_match = re.search(r'View all (\d+) comments', text)
                if comm_match:
                    comments = int(comm_match.group(1))
                else:
                    # Count visible comments
                    comm_elems = page.query_selector_all('ul li')
                    comments = len(comm_elems)
            except Exception as e:
                print(f"   Comments error: {e}")
            
            print(f"   Comments: {comments}")
            reel['comments'] = comments
            
            # Capture thumbnail
            thumb_path = THUMB_DIR / f"reel_{reel['id']}.jpg"
            try:
                # Find video or image
                media = page.query_selector('video, article img[style*="object-fit"]')
                if media:
                    media.screenshot(path=str(thumb_path), type="jpeg", quality=80)
                    print(f"   ✓ Thumbnail: {thumb_path.name}")
                    reel['thumbnail'] = str(thumb_path)
                else:
                    # Fallback: screenshot main content
                    main = page.query_selector('main')
                    if main:
                        main.screenshot(path=str(thumb_path), type="jpeg", quality=80)
                        print(f"   ✓ Thumbnail (main): {thumb_path.name}")
                        reel['thumbnail'] = str(thumb_path)
            except Exception as e:
                print(f"   Thumbnail error: {e}")
            
            time.sleep(1)
        
        browser.close()
        
        # Summary
        print("\n" + "="*50)
        print("SUMMARY")
        print("="*50)
        for reel in reels:
            print(f"  {reel['id']}:")
            print(f"    Likes: {reel.get('likes', 0)}")
            print(f"    Comments: {reel.get('comments', 0)}")
            print(f"    Thumbnail: {'✓' if reel.get('thumbnail') else '✗'}")

if __name__ == "__main__":
    test_capture()
