#!/usr/bin/env python3
"""Refresh Higgsfield JWT using Clerk refresh token"""
import json
import requests

COOKIES_FILE = "/home/petar/clawd/higgsfield_cookies.json"

# Load cookies
with open(COOKIES_FILE) as f:
    cookies = json.load(f)

# Extract refresh token and session info
refresh_token = None
session_id = None
client_uat = None

for c in cookies:
    if c["name"] == "__refresh_FQWayshe":
        refresh_token = c["value"]
    elif c["name"] == "clerk_active_context":
        session_id = c["value"].rstrip(":")
    elif c["name"] == "__client_uat":
        client_uat = c["value"]

print(f"Refresh token: {refresh_token[:20]}..." if refresh_token else "No refresh token!")
print(f"Session ID: {session_id}")
print(f"Client UAT: {client_uat}")

if not refresh_token:
    print("ERROR: No refresh token found")
    exit(1)

# Try Clerk's token refresh endpoint
# Clerk typically uses: https://<clerk-domain>/v1/client/sessions/<session_id>/tokens
clerk_domain = "clerk.higgsfield.ai"

# Build cookie string for request
cookie_str = "; ".join([f"{c['name']}={c['value']}" for c in cookies])

headers = {
    "Cookie": cookie_str,
    "Origin": "https://higgsfield.ai",
    "Referer": "https://higgsfield.ai/",
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
}

# Try different Clerk endpoints
endpoints = [
    f"https://{clerk_domain}/v1/client/sessions/{session_id}/tokens",
    f"https://{clerk_domain}/v1/client/sessions/{session_id}/touch",
    f"https://{clerk_domain}/v1/client",
    f"https://{clerk_domain}/v1/me",
]

for endpoint in endpoints:
    print(f"\nTrying: {endpoint}")
    try:
        r = requests.post(endpoint, headers=headers, timeout=15)
        print(f"  Status: {r.status_code}")
        if r.status_code in [200, 201]:
            data = r.json() if r.headers.get('content-type', '').startswith('application/json') else r.text
            print(f"  Response: {str(data)[:500]}")
            if isinstance(data, dict) and 'jwt' in str(data).lower():
                print("\n  ✓ Found JWT in response!")
    except Exception as e:
        print(f"  Error: {e}")
