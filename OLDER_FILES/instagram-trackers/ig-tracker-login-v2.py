#!/usr/bin/env python3
"""
IG login with better device simulation.
"""

import sys
import time
import random
from pathlib import Path

from instagrapi import Client

CONFIG_DIR = Path.home() / ".clawdbot" / "ig-tracker"
SESSION_FILE = CONFIG_DIR / "session.json"

def login(username, password):
    CONFIG_DIR.mkdir(parents=True, exist_ok=True)
    
    cl = Client()
    
    # Set realistic device settings
    cl.set_device({
        "app_version": "269.0.0.18.75",
        "android_version": 31,
        "android_release": "12",
        "dpi": "420dpi",
        "resolution": "1080x2340",
        "manufacturer": "Samsung",
        "device": "SM-G991B",
        "model": "SM-G991B",
        "cpu": "exynos2100"
    })
    
    # Set user agent
    cl.set_user_agent("Instagram 269.0.0.18.75 Android (31/12; 420dpi; 1080x2340; Samsung; SM-G991B; SM-G991B; exynos2100; en_US)")
    
    # Random delays
    cl.delay_range = [3, 7]
    
    # Add request timeout
    cl.request_timeout = 30
    
    print(f"Logging in as {username}...")
    print("Using Samsung Galaxy S21 device profile...")
    
    # Wait a bit before login
    time.sleep(random.uniform(2, 4))
    
    try:
        cl.login(username, password)
        cl.dump_settings(SESSION_FILE)
        print(f"✅ Logged in successfully!")
        print(f"Session saved to {SESSION_FILE}")
        
        # Wait before testing
        time.sleep(random.uniform(1, 2))
        
        info = cl.account_info()
        print(f"Account: @{info.username}")
        return True
        
    except Exception as e:
        error_msg = str(e)
        print(f"❌ Login failed: {error_msg}")
        
        if "challenge" in error_msg.lower():
            print("\nInstagram wants verification. Check the phone for a notification.")
        elif "bad_password" in error_msg.lower():
            print("\nWrong password.")
        elif "invalid_user" in error_msg.lower():
            print("\nUsername not found.")
        elif "rate" in error_msg.lower() or "wait" in error_msg.lower():
            print("\nRate limited. Wait a few minutes and try again.")
        
        return False

if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Usage: python ig-tracker-login-v2.py <username> <password>")
        sys.exit(1)
    
    success = login(sys.argv[1], sys.argv[2])
    sys.exit(0 if success else 1)
