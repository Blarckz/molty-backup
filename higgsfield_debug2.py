#!/usr/bin/env python3
"""Debug - find login modal content"""
import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True, args=['--no-sandbox'])
        page = await browser.new_page()
        
        await page.goto("https://higgsfield.ai/image/nano_banana_2")
        await asyncio.sleep(3)
        
        # Remove cookies overlay
        await page.evaluate('document.querySelectorAll("[id*=cookie]").forEach(e => e.remove())')
        
        # Find and click login button
        login_btn = await page.query_selector('button:has-text("Login"), a:has-text("Login")')
        if login_btn:
            print("Clicking Login...")
            await login_btn.click(force=True)
            await asyncio.sleep(3)
        
        # Check for iframes
        frames = page.frames
        print(f"\nFrames: {len(frames)}")
        for i, frame in enumerate(frames):
            print(f"  Frame {i}: {frame.url[:80]}")
        
        # Look in all frames for login elements
        for frame in frames:
            email_inputs = await frame.query_selector_all('input[type="email"]')
            if email_inputs:
                print(f"\nFound email input in frame: {frame.url[:50]}")
            
            # Look for buttons with Email text
            all_elements = await frame.query_selector_all('*')
            for el in all_elements[:100]:
                try:
                    text = await el.inner_text()
                    if 'Email' in text and len(text) < 50:
                        tag = await el.evaluate('el => el.tagName')
                        print(f"  Found: <{tag}> {text}")
                except:
                    pass
        
        await browser.close()

asyncio.run(main())
