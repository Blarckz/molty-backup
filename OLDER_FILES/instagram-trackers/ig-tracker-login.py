#!/usr/bin/env python3
"""
Non-interactive IG Tracker login helper.
Usage: python ig-tracker-login.py <username> <password>
"""

import sys
import json
from pathlib import Path

try:
    from instagrapi import Client
    from instagrapi.exceptions import ChallengeRequired, TwoFactorRequired
except ImportError:
    print("Error: instagrapi not installed")
    sys.exit(1)

CONFIG_DIR = Path.home() / ".clawdbot" / "ig-tracker"
SESSION_FILE = CONFIG_DIR / "session.json"

def login(username, password):
    CONFIG_DIR.mkdir(parents=True, exist_ok=True)
    
    cl = Client()
    cl.delay_range = [1, 3]  # Add delays to avoid detection
    
    try:
        print(f"Logging in as {username}...")
        cl.login(username, password)
        cl.dump_settings(SESSION_FILE)
        print(f"✅ Logged in successfully!")
        print(f"Session saved to {SESSION_FILE}")
        
        # Test by getting account info
        info = cl.account_info()
        print(f"Account: @{info.username} ({info.full_name})")
        return True
        
    except TwoFactorRequired:
        print("❌ Two-factor authentication required")
        print("Please disable 2FA on this account or use a different burner")
        return False
        
    except ChallengeRequired as e:
        print(f"❌ Challenge required: {e}")
        print("Instagram is asking for verification.")
        print("Try logging in manually via browser first, then retry.")
        return False
        
    except Exception as e:
        print(f"❌ Login failed: {e}")
        return False

if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Usage: python ig-tracker-login.py <username> <password>")
        sys.exit(1)
    
    success = login(sys.argv[1], sys.argv[2])
    sys.exit(0 if success else 1)
