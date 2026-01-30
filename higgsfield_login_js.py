#!/usr/bin/env python3
"""Login using JavaScript clicks"""
import asyncio
from playwright.async_api import async_playwright

GOOGLE_EMAIL = "lunoxmodelingagency@gmail.com"
GOOGLE_PASSWORD = "graditeljstvo123"
OUTPUT_DIR = "/home/petar/clawd/higgsfield_output"

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True, args=['--no-sandbox'])
        page = await browser.new_page()
        
        print("Loading sign-in page...")
        await page.goto("https://higgsfield.ai/auth/sign-in")
        await asyncio.sleep(3)
        
        # Remove cookie overlay via JS
        await page.evaluate('document.querySelectorAll("[id*=cookie], [class*=cookie]").forEach(e => e.remove())')
        
        # Click Continue with Email via JS
        print("Clicking Continue with Email...")
        clicked = await page.evaluate('''() => {
            const links = Array.from(document.querySelectorAll('a'));
            const emailLink = links.find(a => a.textContent.includes('Continue with Email'));
            if (emailLink) { emailLink.click(); return true; }
            return false;
        }''')
        print(f"Email link clicked: {clicked}")
        await asyncio.sleep(3)
        await page.screenshot(path=f"{OUTPUT_DIR}/js_01_email_form.png")
        
        # Fill email
        print("Filling credentials...")
        await page.fill('input[type="email"], input[name*="email"], input[placeholder*="mail"]', GOOGLE_EMAIL)
        await page.fill('input[type="password"], input[name*="password"], input[placeholder*="assword"]', GOOGLE_PASSWORD)
        await asyncio.sleep(1)
        await page.screenshot(path=f"{OUTPUT_DIR}/js_02_filled.png")
        
        # Click Log in - it's an input[type="submit"]
        print("Clicking Log in...")
        submit_btn = await page.query_selector('input[type="submit"][value="Log in"], input[type="submit"]')
        if submit_btn:
            await submit_btn.click()
            result = {'found': True, 'tag': 'INPUT'}
        else:
            result = await page.evaluate('''() => {
                const el = document.querySelector('input[type="submit"]');
                if (el) { el.click(); return { found: true, value: el.value }; }
                return { found: false };
            }''')
        print(f"Login button: {result}")
        
        # Wait and check
        await asyncio.sleep(5)
        await page.screenshot(path=f"{OUTPUT_DIR}/js_03_after_click.png")
        print(f"URL: {page.url}")
        
        # Check for errors
        body = await page.inner_text("body")
        if "incorrect" in body.lower() or "invalid" in body.lower() or "wrong" in body.lower():
            print("ERROR: Invalid credentials!")
        elif "Login" not in body and "Sign up" not in body:
            print("SUCCESS: Logged in!")
        else:
            print("Still on login page...")
            # Take more screenshots
            for i in range(3):
                await asyncio.sleep(3)
                await page.screenshot(path=f"{OUTPUT_DIR}/js_04_{i}.png")
        
        await browser.close()

asyncio.run(main())
