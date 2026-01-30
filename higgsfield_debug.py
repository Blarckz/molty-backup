#!/usr/bin/env python3
"""Debug - find the email button"""
import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True, args=['--no-sandbox'])
        page = await browser.new_page()
        
        await page.goto("https://higgsfield.ai/image/nano_banana_2")
        await asyncio.sleep(3)
        
        # Find login button
        login_btn = await page.query_selector('button:has-text("Login")')
        if login_btn:
            await login_btn.click(force=True)
            await asyncio.sleep(2)
        
        # Get all buttons
        buttons = await page.query_selector_all('button')
        print("All buttons:")
        for btn in buttons:
            text = await btn.inner_text()
            cls = await btn.get_attribute('class')
            print(f"  [{text[:50]}] class={cls[:50] if cls else 'none'}")
        
        await browser.close()

asyncio.run(main())
