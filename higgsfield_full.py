#!/usr/bin/env python3
"""
Higgsfield - Login + Generate in single session
No context close between login and generation.
"""
import asyncio
import os
from playwright.async_api import async_playwright

# Credentials
GOOGLE_EMAIL = "lunoxmodelingagency@gmail.com"
GOOGLE_PASSWORD = "graditeljstvo123"

# Reference images
REFERENCE_IMAGES = [
    "/home/petar/.clawdbot/media/inbound/4ce2f5b5-b4fe-400e-b046-1859730cdbf8.jpg",
]

USER_DATA_DIR = "/home/petar/clawd/higgsfield_browser_data"
OUTPUT_DIR = "/home/petar/clawd/higgsfield_output"

PROMPT = """Generate a photo of this exact woman looking directly at the camera.
- Same face identity as reference images
- Looking directly at camera, close-up selfie
- No hands visible, no text overlay
- Natural lighting, photorealistic
- Preserve freckles, brown eyes, collarbone tattoo"""


async def login(page):
    """Login via email if needed"""
    await page.goto("https://higgsfield.ai/image/nano_banana_2", wait_until="domcontentloaded", timeout=30000)
    await asyncio.sleep(3)
    await page.evaluate('document.querySelectorAll("[id*=cookie]").forEach(e => e.remove())')
    await page.screenshot(path=f"{OUTPUT_DIR}/login_01_initial.png")
    
    body = await page.inner_text("body")
    if "Login" not in body or "Sign up" not in body:
        print("Already logged in!")
        return True
    
    print("Logging in via email...")
    
    # Click Login
    login_btn = await page.query_selector('button:has-text("Login"), a:has-text("Login")')
    print(f"Login button: {login_btn is not None}")
    if login_btn:
        await page.evaluate('document.querySelectorAll("[id*=cookie]").forEach(e => e.remove())')
        await login_btn.click(force=True)
        await asyncio.sleep(3)
        await page.screenshot(path=f"{OUTPUT_DIR}/login_02_modal.png")
    
    # Click Continue with Email
    email_link = await page.query_selector('a:has-text("Continue with Email")')
    print(f"Email link: {email_link is not None}")
    if email_link:
        await email_link.click(force=True)
        await asyncio.sleep(3)
        await page.screenshot(path=f"{OUTPUT_DIR}/login_03_email_form.png")
    
    # Combined email + password form
    email_input = await page.query_selector('input[type="email"]')
    password_input = await page.query_selector('input[type="password"], input[placeholder*="assword"]')
    print(f"Email input: {email_input is not None}, Password input: {password_input is not None}")
    
    if email_input and password_input:
        # Fill both fields
        await email_input.fill(GOOGLE_EMAIL)
        await asyncio.sleep(0.5)
        await password_input.fill(GOOGLE_PASSWORD)
        await asyncio.sleep(0.5)
        await page.screenshot(path=f"{OUTPUT_DIR}/login_04_credentials.png")
        
        # Click Log in
        login_btn = await page.query_selector('button:has-text("Log in")')
        print(f"Log in button: {login_btn is not None}")
        if login_btn:
            await login_btn.click(force=True)
            print("Clicked Log in, waiting...")
            await asyncio.sleep(8)
            await page.screenshot(path=f"{OUTPUT_DIR}/login_05_after_login.png")
            print(f"URL after login: {page.url}")
    else:
        print("Could not find login form fields")
        body = await page.inner_text("body")
        print(f"Page: {body[:300]}")
    
    # Navigate back to create page
    await page.goto("https://higgsfield.ai/image/nano_banana_2", wait_until="domcontentloaded", timeout=30000)
    await asyncio.sleep(3)
    await page.screenshot(path=f"{OUTPUT_DIR}/login_08_final.png")
    
    body = await page.inner_text("body")
    logged_in = "Login" not in body or "Sign up" not in body
    print(f"Login {'successful' if logged_in else 'FAILED'}!")
    return logged_in


async def generate(page):
    """Generate image"""
    await page.evaluate('document.querySelectorAll("[id*=cookie]").forEach(e => e.remove())')
    await page.screenshot(path=f"{OUTPUT_DIR}/gen_01_ready.png")
    
    # Enter prompt
    print("Entering prompt...")
    prompt_input = await page.query_selector('textarea, input[placeholder*="scene"], input[placeholder*="imagine"], input[placeholder*="Describe"]')
    if prompt_input:
        await prompt_input.fill(PROMPT)
        await asyncio.sleep(1)
        await page.screenshot(path=f"{OUTPUT_DIR}/gen_02_prompt.png")
    else:
        print("No prompt input found!")
        return
    
    # Upload image
    print("Uploading reference...")
    file_input = await page.query_selector('input[type="file"]')
    if file_input:
        await file_input.set_input_files(REFERENCE_IMAGES[0])
        await asyncio.sleep(3)
        await page.screenshot(path=f"{OUTPUT_DIR}/gen_03_uploaded.png")
    
    # Generate
    print("Clicking Generate...")
    await page.evaluate('document.querySelectorAll("[id*=cookie]").forEach(e => e.remove())')
    gen_btn = await page.query_selector('button:has-text("Generate")')
    if gen_btn:
        await gen_btn.click(force=True)
        await page.screenshot(path=f"{OUTPUT_DIR}/gen_04_clicked.png")
        
        print("Waiting for generation...")
        for i in range(24):
            await asyncio.sleep(10)
            await page.screenshot(path=f"{OUTPUT_DIR}/gen_05_{i:02d}.png")
            print(f"  {(i+1)*10}s...")
            
            # Check for completion
            body = await page.inner_text("body")
            if "download" in body.lower() or "completed" in body.lower():
                print("Generation complete!")
                break


async def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    
    async with async_playwright() as p:
        context = await p.chromium.launch_persistent_context(
            USER_DATA_DIR,
            headless=True,
            args=['--no-sandbox', '--disable-setuid-sandbox'],
            viewport={"width": 1920, "height": 1080},
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        )
        
        page = context.pages[0] if context.pages else await context.new_page()
        
        # Login if needed
        logged_in = await login(page)
        if not logged_in:
            print("Login failed, aborting.")
            await context.close()
            return
        
        # Generate
        await generate(page)
        
        print(f"\nDone! Check {OUTPUT_DIR}/")
        await context.close()


if __name__ == "__main__":
    asyncio.run(main())
