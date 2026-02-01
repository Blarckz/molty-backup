#!/usr/bin/env python3
"""
Send pending IG milestone alerts to Telegram.
Run via cron every few minutes: */5 * * * * python ig-send-alerts.py
"""

import json
import os
import sys
from pathlib import Path

ALERTS_FILE = Path.home() / ".clawdbot" / "ig-tracker" / "alerts.json"

def main():
    if not ALERTS_FILE.exists():
        return
    
    try:
        alerts = json.loads(ALERTS_FILE.read_text())
    except:
        return
    
    pending = alerts.get("pending", [])
    if not pending:
        return
    
    # Process pending alerts
    for alert in pending:
        message = alert.get("message", "")
        if message:
            # Print to stdout for clawdbot to pick up, or send via API
            print(f"🚨 IG ALERT: {message}")
    
    # Clear pending
    alerts["pending"] = []
    ALERTS_FILE.write_text(json.dumps(alerts, indent=2))
    
    print(f"Sent {len(pending)} alerts")

if __name__ == "__main__":
    main()
