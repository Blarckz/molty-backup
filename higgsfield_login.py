#!/usr/bin/env python3
"""
Higgsfield - Persistent Google Login
Logs in once, saves browser state, reuses for all future sessions.
"""
import asyncio
import os
from playwright.async_api import async_playwright

# Credentials
GOOGLE_EMAIL = "lunoxmodelingagency@gmail.com"
GOOGLE_PASSWORD = "graditeljstvo123"

# Persistent storage
USER_DATA_DIR = "/home/petar/clawd/higgsfield_browser_data"
OUTPUT_DIR = "/home/petar/clawd/higgsfield_output"

os.makedirs(USER_DATA_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)


async def main():
    async with async_playwright() as p:
        # Use persistent context - saves cookies, localStorage, etc.
        context = await p.chromium.launch_persistent_context(
            USER_DATA_DIR,
            headless=True,
            args=['--no-sandbox', '--disable-setuid-sandbox', '--disable-blink-features=AutomationControlled'],
            viewport={"width": 1920, "height": 1080},
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        )
        
        page = context.pages[0] if context.pages else await context.new_page()
        
        # Check if already logged in
        print("Checking if already logged in...")
        await page.goto("https://higgsfield.ai/image/nano_banana_2", wait_until="domcontentloaded", timeout=30000)
        await asyncio.sleep(3)
        await page.screenshot(path=f"{OUTPUT_DIR}/login_01_initial.png")
        
        # Remove cookie overlay
        await page.evaluate('''() => {
            document.querySelectorAll('[id*="cookie"], [class*="cookie"]').forEach(el => el.remove());
        }''')
        
        page_content = await page.content()
        
        # Check for login state
        if "Login" in await page.inner_text("body") and "Sign up" in await page.inner_text("body"):
            print("Not logged in. Starting Google OAuth flow...")
            
            # Click login button
            login_btn = await page.query_selector('button:has-text("Login"), a:has-text("Login")')
            if login_btn:
                # Remove overlay again just in case
                await page.evaluate('''() => {
                    document.querySelectorAll('[id*="cookie"], [class*="cookie"]').forEach(el => el.remove());
                }''')
                await login_btn.click(force=True)
                await asyncio.sleep(2)
                await page.screenshot(path=f"{OUTPUT_DIR}/login_02_login_modal.png")
            
            # Try Email login instead (Google blocks automation)
            email_btn = await page.query_selector('a:has-text("Continue with Email"), button:has-text("Continue with Email")')
            if email_btn:
                print("Clicking Email sign-in...")
                await email_btn.click(force=True)
                await asyncio.sleep(3)
                await page.screenshot(path=f"{OUTPUT_DIR}/login_03_email_form.png")
                
                # Enter email
                print("Looking for email input...")
                email_input = await page.query_selector('input[type="email"], input[name="email"], input[placeholder*="email"]')
                if email_input:
                    print("Entering email...")
                    await email_input.fill(GOOGLE_EMAIL)
                    await page.screenshot(path=f"{OUTPUT_DIR}/login_04_email_entered.png")
                    
                    # Click Continue/Next
                    await asyncio.sleep(1)
                    continue_btn = await page.query_selector('button:has-text("Continue"), button:has-text("Next"), button[type="submit"]')
                    if continue_btn:
                        await continue_btn.click(force=True)
                        await asyncio.sleep(3)
                        await page.screenshot(path=f"{OUTPUT_DIR}/login_05_after_email.png")
                
                # Check what's next - password or magic link
                await asyncio.sleep(2)
                body_text = await page.inner_text("body")
                print(f"Page state: {body_text[:300]}")
                
                password_input = await page.query_selector('input[type="password"]')
                if password_input:
                    print("Password field found, entering...")
                    await password_input.fill(GOOGLE_PASSWORD)
                    await page.screenshot(path=f"{OUTPUT_DIR}/login_06_password_entered.png")
                    
                    submit_btn = await page.query_selector('button:has-text("Log in"), button:has-text("Continue"), button:has-text("Sign in"), button[type="submit"]')
                    print(f"Submit button found: {submit_btn is not None}")
                    if submit_btn:
                        btn_text = await submit_btn.inner_text()
                        print(f"Button text: {btn_text}")
                        await submit_btn.click(force=True)
                        print("Clicked submit, waiting...")
                        await asyncio.sleep(5)
                        await page.screenshot(path=f"{OUTPUT_DIR}/login_07_after_login.png")
                        print(f"After login URL: {page.url}")
                    else:
                        print("No submit button found!")
                        # List all buttons
                        buttons = await page.query_selector_all('button')
                        for b in buttons:
                            t = await b.inner_text()
                            print(f"  Button: {t[:40]}")
                else:
                    print("No password field - might be magic link flow")
                    print("Check your email for a login link!")
                
                # Navigate to create page
                await asyncio.sleep(3)
                await page.goto("https://higgsfield.ai/image/nano_banana_2", wait_until="domcontentloaded")
                await asyncio.sleep(3)
        
        # Final check
        await page.screenshot(path=f"{OUTPUT_DIR}/login_08_final.png")
        body_text = await page.inner_text("body")
        
        if "Login" in body_text and "Sign up" in body_text:
            print("\n❌ Still not logged in. Check screenshots for errors.")
        else:
            print("\n✓ Successfully logged in! Session saved to browser data.")
            print(f"  Browser data dir: {USER_DATA_DIR}")
            print("  Future runs will reuse this session automatically.")
        
        await context.close()


if __name__ == "__main__":
    asyncio.run(main())
