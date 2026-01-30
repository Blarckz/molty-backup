#!/usr/bin/env python3
"""Debug - examine sign-in page"""
import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True, args=['--no-sandbox'])
        page = await browser.new_page()
        
        # Go directly to sign-in page
        await page.goto("https://higgsfield.ai/auth/sign-in")
        await asyncio.sleep(3)
        
        print(f"URL: {page.url}")
        
        # Get page content
        html = await page.content()
        
        # Look for buttons with specific text
        buttons = await page.query_selector_all('button')
        print(f"\nButtons ({len(buttons)}):")
        for btn in buttons:
            text = await btn.inner_text()
            if text.strip():
                print(f"  - {text[:60]}")
        
        # Look for divs that might be buttons
        divs = await page.query_selector_all('div[role="button"], div[tabindex="0"]')
        print(f"\nClickable divs ({len(divs)}):")
        for div in divs:
            text = await div.inner_text()
            if text.strip():
                print(f"  - {text[:60]}")
        
        # Look for anything with "email" 
        elements = await page.query_selector_all('[class*="email"], [id*="email"], :has-text("Email")')
        print(f"\nEmail elements ({len(elements)}):")
        for el in elements[:10]:
            tag = await el.evaluate('el => el.tagName')
            text = await el.inner_text()
            print(f"  - <{tag}> {text[:60]}")
        
        await page.screenshot(path="/home/petar/clawd/higgsfield_output/debug_signin.png")
        print("\nScreenshot saved")
        
        await browser.close()

asyncio.run(main())
