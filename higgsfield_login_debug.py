#!/usr/bin/env python3
"""Debug login - capture error messages"""
import asyncio
from playwright.async_api import async_playwright

GOOGLE_EMAIL = "lunoxmodelingagency@gmail.com"
GOOGLE_PASSWORD = "graditeljstvo123"
OUTPUT_DIR = "/home/petar/clawd/higgsfield_output"

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True, args=['--no-sandbox'])
        page = await browser.new_page()
        
        # Go to login page
        await page.goto("https://higgsfield.ai/auth/sign-in")
        await asyncio.sleep(3)
        
        # Accept cookies first
        accept_btn = await page.query_selector('button:has-text("Accept all"), button:has-text("Accept")')
        if accept_btn:
            print("Accepting cookies...")
            await accept_btn.click()
            await asyncio.sleep(1)
        
        # Also remove any overlays via JS
        await page.evaluate('document.querySelectorAll("[id*=cookie], [class*=cookie]").forEach(e => e.remove())')
        
        await page.screenshot(path=f"{OUTPUT_DIR}/dbg_01_signin.png")
        
        # Click Continue with Email
        email_link = await page.query_selector('a:has-text("Continue with Email")')
        if email_link:
            await email_link.click(force=True)
            await asyncio.sleep(2)
            await page.screenshot(path=f"{OUTPUT_DIR}/dbg_02_email_page.png")
        
        # Fill credentials
        email_input = await page.query_selector('input[type="email"]')
        password_input = await page.query_selector('input[type="password"]')
        
        if email_input:
            await email_input.fill(GOOGLE_EMAIL)
        if password_input:
            await password_input.fill(GOOGLE_PASSWORD)
        
        await page.screenshot(path=f"{OUTPUT_DIR}/dbg_03_filled.png")
        
        # Click Log in
        login_btn = await page.query_selector('button:has-text("Log in")')
        if login_btn:
            print("Clicking Log in...")
            await login_btn.click()
            
            # Wait and capture any errors
            for i in range(5):
                await asyncio.sleep(2)
                await page.screenshot(path=f"{OUTPUT_DIR}/dbg_04_after_{i}.png")
                
                # Check for error messages
                error_el = await page.query_selector('[class*="error"], [class*="alert"], [role="alert"]')
                if error_el:
                    error_text = await error_el.inner_text()
                    print(f"ERROR: {error_text}")
                
                # Check URL
                print(f"URL: {page.url}")
                
                # Check if logged in
                body = await page.inner_text("body")
                if "Login" not in body and "Sign up" not in body:
                    print("SUCCESS: Logged in!")
                    break
        
        await browser.close()

asyncio.run(main())
