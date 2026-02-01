#!/usr/bin/env python3
"""
Higgsfield Browser Automation - Test if persistent browser session works.

Usage:
    python higgsfield-browser.py --login     # Manual login (headed, VNC)
    python higgsfield-browser.py --check     # Check if session is valid
    python higgsfield-browser.py --test      # Test creating a video
    python higgsfield-browser.py --status    # Show session status
"""

import argparse
import json
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

from playwright.sync_api import sync_playwright, Page

# Paths
DATA_DIR = Path.home() / ".clawdbot" / "higgsfield"
BROWSER_PROFILE = DATA_DIR / "browser-profile"
STATE_FILE = DATA_DIR / "state.json"
SCREENSHOTS_DIR = DATA_DIR / "screenshots"

# Higgsfield URLs
BASE_URL = "https://www.higgsfield.ai"
APP_URL = "https://www.higgsfield.ai/app"
LOGIN_URL = "https://www.higgsfield.ai/sign-in"


def ensure_dirs():
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    BROWSER_PROFILE.mkdir(parents=True, exist_ok=True)
    SCREENSHOTS_DIR.mkdir(parents=True, exist_ok=True)


def load_state() -> dict:
    if STATE_FILE.exists():
        return json.loads(STATE_FILE.read_text())
    return {
        "last_login": None,
        "last_check": None,
        "session_valid": False,
        "videos_created": 0,
    }


def save_state(state: dict):
    STATE_FILE.write_text(json.dumps(state, indent=2))


def log(msg: str):
    ts = datetime.now().strftime("%H:%M:%S")
    print(f"[{ts}] {msg}", flush=True)


def check_logged_in(page: Page) -> bool:
    """Check if we're logged into Higgsfield."""
    try:
        page.goto(APP_URL, wait_until="domcontentloaded", timeout=30000)
        time.sleep(3)
        
        # Check URL - if redirected to login, not authenticated
        if "sign-in" in page.url.lower() or "login" in page.url.lower():
            return False
        
        # Check for app content (dashboard, create button, etc.)
        content = page.content().lower()
        
        # Signs we're logged in
        if any(x in content for x in ["create", "my videos", "dashboard", "generate"]):
            return True
        
        # Signs we're not logged in
        if any(x in content for x in ["sign in", "log in", "get started"]):
            return False
        
        return False
    except Exception as e:
        log(f"Check error: {e}")
        return False


def cmd_login():
    """Manual login - run headed browser for Google OAuth."""
    ensure_dirs()
    
    print("\n🔐 Higgsfield Browser Login")
    print("=" * 50)
    print("A browser will open. Log in with Google manually.")
    print("After login, close the browser to save the session.")
    print()
    print("NOTE: Run this with DISPLAY=:1 if using VNC")
    print()
    
    with sync_playwright() as p:
        context = p.chromium.launch_persistent_context(
            str(BROWSER_PROFILE),
            headless=False,
            viewport={"width": 1280, "height": 800},
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        )
        
        page = context.new_page()
        page.goto(LOGIN_URL)
        
        print("Waiting for you to log in...")
        print("Close the browser when done.")
        
        # Wait for browser to close
        try:
            while len(context.pages) > 0:
                time.sleep(1)
        except:
            pass
        
        context.close()
    
    # Update state
    state = load_state()
    state["last_login"] = datetime.now(timezone.utc).isoformat()
    save_state(state)
    
    print("\n✓ Session saved to:", BROWSER_PROFILE)
    print("Run with --check to verify the session works headless.")


def cmd_check(headed: bool = False):
    """Check if saved session is valid."""
    ensure_dirs()
    
    log("Checking Higgsfield session...")
    
    with sync_playwright() as p:
        context = p.chromium.launch_persistent_context(
            str(BROWSER_PROFILE),
            headless=not headed,
            viewport={"width": 1280, "height": 800},
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        )
        
        page = context.new_page()
        
        logged_in = check_logged_in(page)
        
        # Take screenshot for debugging
        screenshot_path = SCREENSHOTS_DIR / f"check_{int(time.time())}.png"
        page.screenshot(path=str(screenshot_path))
        log(f"Screenshot: {screenshot_path}")
        
        context.close()
    
    # Update state
    state = load_state()
    state["last_check"] = datetime.now(timezone.utc).isoformat()
    state["session_valid"] = logged_in
    save_state(state)
    
    if logged_in:
        log("✓ Session is VALID! Headless automation should work.")
        print("\nNext step: Try --test to create a video")
    else:
        log("✗ Session is INVALID or expired.")
        print("\nThe session didn't persist. Possible reasons:")
        print("  1. JWT token expired (60 sec problem)")
        print("  2. Clerk detected headless browser")
        print("  3. Google OAuth session not saved properly")
        print("\nTry: --login again with VNC, then immediately --check")


def cmd_test(prompt: str = "A cat walking on the beach"):
    """Test creating a video with saved session."""
    ensure_dirs()
    
    log(f"Testing video creation: '{prompt}'")
    
    with sync_playwright() as p:
        context = p.chromium.launch_persistent_context(
            str(BROWSER_PROFILE),
            headless=True,
            viewport={"width": 1280, "height": 800},
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        )
        
        page = context.new_page()
        
        # First check if logged in
        if not check_logged_in(page):
            log("✗ Not logged in. Run --login first.")
            context.close()
            return
        
        log("✓ Logged in, navigating to create...")
        
        try:
            # Navigate to app/create page
            page.goto(f"{APP_URL}", wait_until="domcontentloaded")
            time.sleep(3)
            
            # Take screenshot
            screenshot_path = SCREENSHOTS_DIR / f"create_{int(time.time())}.png"
            page.screenshot(path=str(screenshot_path), full_page=True)
            log(f"Screenshot: {screenshot_path}")
            
            # Try to find and click create/generate button
            create_btn = page.query_selector('button:has-text("Create"), button:has-text("Generate"), a:has-text("Create")')
            if create_btn:
                log("Found create button, clicking...")
                create_btn.click()
                time.sleep(2)
                
                # Look for prompt input
                prompt_input = page.query_selector('textarea, input[type="text"]')
                if prompt_input:
                    log(f"Found input, typing prompt: {prompt}")
                    prompt_input.fill(prompt)
                    time.sleep(1)
                    
                    # Screenshot with prompt
                    screenshot_path = SCREENSHOTS_DIR / f"prompt_{int(time.time())}.png"
                    page.screenshot(path=str(screenshot_path), full_page=True)
                    log(f"Screenshot: {screenshot_path}")
                    
                    # Find and click generate/submit
                    submit_btn = page.query_selector('button:has-text("Generate"), button:has-text("Create"), button[type="submit"]')
                    if submit_btn:
                        log("Found submit button - NOT clicking (test mode)")
                        log("✓ Test successful! Video creation appears possible.")
                        
                        state = load_state()
                        state["last_check"] = datetime.now(timezone.utc).isoformat()
                        state["session_valid"] = True
                        save_state(state)
                    else:
                        log("Could not find submit button")
                else:
                    log("Could not find prompt input")
            else:
                log("Could not find create button")
                log(f"Current URL: {page.url}")
                
        except Exception as e:
            log(f"Error: {e}")
            screenshot_path = SCREENSHOTS_DIR / f"error_{int(time.time())}.png"
            page.screenshot(path=str(screenshot_path))
        
        context.close()


def cmd_status():
    """Show current session status."""
    state = load_state()
    
    print("\n📊 Higgsfield Session Status")
    print("=" * 40)
    print(f"Browser profile: {BROWSER_PROFILE}")
    print(f"Last login: {state.get('last_login', 'Never')}")
    print(f"Last check: {state.get('last_check', 'Never')}")
    print(f"Session valid: {'✓ Yes' if state.get('session_valid') else '✗ No'}")
    print(f"Videos created: {state.get('videos_created', 0)}")
    
    # Check if profile exists
    if BROWSER_PROFILE.exists():
        print(f"\nProfile size: {sum(f.stat().st_size for f in BROWSER_PROFILE.rglob('*') if f.is_file()) / 1024 / 1024:.1f} MB")
    else:
        print("\nNo browser profile saved yet. Run --login first.")


def main():
    parser = argparse.ArgumentParser(description="Higgsfield Browser Automation")
    parser.add_argument("--login", action="store_true", help="Manual login (opens browser)")
    parser.add_argument("--check", action="store_true", help="Check if session is valid")
    parser.add_argument("--test", action="store_true", help="Test video creation flow")
    parser.add_argument("--status", action="store_true", help="Show session status")
    parser.add_argument("--headed", action="store_true", help="Run check/test with visible browser")
    parser.add_argument("--prompt", type=str, default="A cat walking on the beach", help="Test prompt")
    
    args = parser.parse_args()
    
    if args.login:
        cmd_login()
    elif args.check:
        cmd_check(headed=args.headed)
    elif args.test:
        cmd_test(prompt=args.prompt)
    elif args.status:
        cmd_status()
    else:
        parser.print_help()


if __name__ == "__main__":
    main()
