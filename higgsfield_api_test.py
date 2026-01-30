#!/usr/bin/env python3
"""Test Higgsfield API directly with JWT"""
import json
import requests

COOKIES_FILE = "/home/petar/clawd/higgsfield_cookies.json"

# Load JWT from cookies
with open(COOKIES_FILE) as f:
    cookies = json.load(f)

jwt = None
for c in cookies:
    if c["name"] == "__session":
        jwt = c["value"]
        break

if not jwt:
    print("No JWT found in cookies!")
    exit(1)

print(f"JWT found (first 50 chars): {jwt[:50]}...")

# Try common API endpoints
headers = {
    "Authorization": f"Bearer {jwt}",
    "Content-Type": "application/json",
    "Origin": "https://higgsfield.ai",
    "Referer": "https://higgsfield.ai/image/nano_banana_2"
}

endpoints = [
    "https://higgsfield.ai/api/v1/user",
    "https://higgsfield.ai/api/user",
    "https://higgsfield.ai/api/me",
    "https://higgsfield.ai/api/credits",
    "https://higgsfield.ai/api/generate",
    "https://api.higgsfield.ai/v1/user",
    "https://api.higgsfield.ai/user",
]

for endpoint in endpoints:
    try:
        r = requests.get(endpoint, headers=headers, timeout=10)
        print(f"\n{endpoint}")
        print(f"  Status: {r.status_code}")
        if r.status_code == 200:
            print(f"  Response: {r.text[:500]}")
    except Exception as e:
        print(f"\n{endpoint}")
        print(f"  Error: {e}")
