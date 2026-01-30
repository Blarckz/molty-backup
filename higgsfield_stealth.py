#!/usr/bin/env python3
"""
Higgsfield Web UI Automation with Stealth Mode
Bypasses Cloudflare protection using playwright-stealth
"""
import asyncio
import json
import os
from pathlib import Path
from playwright.async_api import async_playwright
from playwright_stealth import Stealth

COOKIES_FILE = "/home/petar/clawd/higgsfield_cookies.json"
OUTPUT_DIR = "/home/petar/clawd/higgsfield_output"

async def load_cookies(context):
    """Load cookies from file into browser context"""
    with open(COOKIES_FILE) as f:
        cookies_raw = json.load(f)
    
    cookies = []
    for c in cookies_raw:
        cookie = {
            "name": c["name"],
            "value": c["value"],
            "domain": c["domain"],
            "path": c["path"],
        }
        if c.get("expirationDate"):
            cookie["expires"] = c["expirationDate"]
        if c.get("secure"):
            cookie["secure"] = c["secure"]
        if c.get("httpOnly"):
            cookie["httpOnly"] = c["httpOnly"]
        if c.get("sameSite"):
            same_site_map = {"lax": "Lax", "strict": "Strict", "no_restriction": "None"}
            cookie["sameSite"] = same_site_map.get(c["sameSite"], "Lax")
        cookies.append(cookie)
    
    await context.add_cookies(cookies)
    print(f"Loaded {len(cookies)} cookies")


async def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    
    async with async_playwright() as p:
        # Launch with stealth settings
        browser = await p.chromium.launch(
            headless=True,
            args=[
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-blink-features=AutomationControlled',
                '--disable-infobars',
            ]
        )
        
        context = await browser.new_context(
            viewport={"width": 1920, "height": 1080},
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            locale="en-US",
            timezone_id="America/New_York",
        )
        
        # Load cookies BEFORE creating page
        await load_cookies(context)
        
        # Apply stealth to context
        stealth = Stealth()
        await stealth.apply_stealth_async(context)
        
        page = await context.new_page()
        
        print("Navigating to Higgsfield...")
        
        # Try homepage first to establish session
        try:
            await page.goto("https://higgsfield.ai/", timeout=30000)
            await asyncio.sleep(2)
            await page.screenshot(path=f"{OUTPUT_DIR}/01_homepage.png")
            print("Homepage loaded")
        except Exception as e:
            print(f"Homepage error: {e}")
        
        # Now try the create page
        try:
            await page.goto("https://higgsfield.ai/create/image?model=nano_banana_pro", timeout=60000)
            await asyncio.sleep(3)
            await page.screenshot(path=f"{OUTPUT_DIR}/02_create_page.png")
            print(f"Create page screenshot saved")
            
            # Get page content to check if logged in
            content = await page.content()
            if "Sign in" in content or "Sign up" in content:
                print("NOT LOGGED IN - cookies expired")
            else:
                print("Appears to be logged in!")
                
            # Print page title
            title = await page.title()
            print(f"Page title: {title}")
            
        except Exception as e:
            print(f"Create page error: {e}")
            await page.screenshot(path=f"{OUTPUT_DIR}/02_error.png")
        
        await browser.close()
        print(f"\nScreenshots saved to {OUTPUT_DIR}/")


if __name__ == "__main__":
    asyncio.run(main())
