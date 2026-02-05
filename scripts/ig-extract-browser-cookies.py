#!/usr/bin/env python3
"""
Extract Instagram cookies from browser for ig-tracker
Usage: python ig-extract-browser-cookies.py
"""
import json
import os
from pathlib import Path
from datetime import datetime

try:
    from browser_cookie3 import chrome, firefox
except ImportError:
    print("Installing browser_cookie3...")
    os.system("pip install browser_cookie3")
    from browser_cookie3 import chrome, firefox

# Set up paths
DATA_DIR = Path.home() / ".clawdbot" / "ig-tracker"
SESSION_FILE = DATA_DIR / "session.json"
COOKIES_FILE = DATA_DIR / "cookies.json"
BACKUP_DIR = DATA_DIR / "backups"

# Create directories if they don't exist
DATA_DIR.mkdir(parents=True, exist_ok=True)
BACKUP_DIR.mkdir(parents=True, exist_ok=True)

# Backup existing session if it exists
if SESSION_FILE.exists():
    backup_file = BACKUP_DIR / f"session_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
    print(f"Backing up existing session to {backup_file}")
    with open(SESSION_FILE, "r") as src:
        with open(backup_file, "w") as dst:
            dst.write(src.read())

# Extract cookies
print("Extracting cookies from Chrome browser...")
try:
    chrome_cookies = chrome(domain_name=".instagram.com")
    print("  ✓ Chrome cookies found")
    browser = "chrome"
except Exception as e:
    print(f"  ✗ Chrome error: {e}")
    print("Trying Firefox...")
    try:
        firefox_cookies = firefox(domain_name=".instagram.com")
        print("  ✓ Firefox cookies found")
        browser = "firefox"
    except Exception as e:
        print(f"  ✗ Firefox error: {e}")
        print("No cookies found. Make sure you're logged into Instagram in your browser.")
        exit(1)

# Process cookies
cookies = chrome_cookies if browser == "chrome" else firefox_cookies
ig_cookies = {}
critical_cookies = ["sessionid", "ds_user_id", "csrftoken", "mid", "ig_did", "shbid", "shbts"]
found_critical = False

for cookie in cookies:
    if cookie.name in critical_cookies:
        found_critical = True
    ig_cookies[cookie.name] = cookie.value

if not found_critical:
    print("Warning: Critical cookies not found. Are you logged into Instagram?")

# Create session file for instagrapi
session = {
    "cookie": "; ".join([f"{name}={value}" for name, value in ig_cookies.items()]),
    "user_agent": "Instagram 113.0.0.39.122 Android (24/5.0; 515dpi; 1440x2416; Google/google; Nexus 6; shamu; shamu; en_US)",
    "device_settings": {
        "app_version": "113.0.0.39.122",
        "android_version": 24,
        "android_release": "5.0",
        "dpi": "515dpi",
        "resolution": "1440x2416",
        "manufacturer": "Google",
        "device": "Nexus 6",
        "model": "shamu",
        "cpu": "shamu",
        "version_code": "168361634"
    }
}

# Save files
with open(COOKIES_FILE, "w") as f:
    json.dump(ig_cookies, f, indent=2)
print(f"Saved cookies to {COOKIES_FILE}")

with open(SESSION_FILE, "w") as f:
    json.dump(session, f, indent=2)
print(f"Saved session to {SESSION_FILE}")

print("\n=== Instagram Login Summary ===")
print(f"Browser: {browser.capitalize()}")
print(f"Cookies: {len(ig_cookies)} found")
print(f"Username: {ig_cookies.get('ds_user', 'Unknown')}")
print(f"User ID: {ig_cookies.get('ds_user_id', 'Unknown')}")
print(f"Session ID: {ig_cookies.get('sessionid', 'Not found')[:10]}... (truncated)")

print("\nReady to use with ig-tracker.py and ig-tracker-v2.py!")