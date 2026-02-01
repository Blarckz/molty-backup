#!/usr/bin/env python3
"""Quick script to check what challenge IG is showing."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
import time

DATA_DIR = Path.home() / ".clawdbot" / "ig-tracker"
BROWSER_PROFILE = DATA_DIR / "browser-profile"
SCREENSHOTS_DIR = DATA_DIR / "screenshots"

def load_cookies(context):
    cookies_file = DATA_DIR / "cookies.json"
    if cookies_file.exists():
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
    return False

SCREENSHOTS_DIR.mkdir(parents=True, exist_ok=True)

with sync_playwright() as p:
    context = p.chromium.launch_persistent_context(
        str(BROWSER_PROFILE),
        headless=True,
        viewport={"width": 1280, "height": 720},
        user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
    )
    
    print("Loading cookies...")
    load_cookies(context)
    
    page = context.new_page()
    
    print("Visiting @nolablaa...")
    page.goto("https://www.instagram.com/nolablaa/", wait_until="domcontentloaded")
    time.sleep(5)
    
    # Screenshot
    ss_path = SCREENSHOTS_DIR / "nolablaa_challenge.png"
    page.screenshot(path=str(ss_path), full_page=True)
    print(f"Screenshot: {ss_path}")
    
    # Check page content
    content = page.content().lower()
    if "challenge" in content:
        print("CHALLENGE DETECTED")
    if "login" in content:
        print("LOGIN PAGE DETECTED")
    if "suspicious" in content:
        print("SUSPICIOUS ACTIVITY")
    
    # Print URL
    print(f"URL: {page.url}")
    
    context.close()
