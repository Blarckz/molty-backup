#!/usr/bin/env python3
"""
Higgsfield Nano Banana Pro - Browser Automation
Generates images using the web UI (free tier) instead of API
"""
import asyncio
import json
import os
import sys
from pathlib import Path
from playwright.async_api import async_playwright

# Reference images to upload
REFERENCE_IMAGES = [
    "/home/petar/.clawdbot/media/inbound/4ce2f5b5-b4fe-400e-b046-1859730cdbf8.jpg",
    "/home/petar/.clawdbot/media/inbound/c05aa370-383a-45d0-b496-aade5d7287a3.jpg",
    "/home/petar/.clawdbot/media/inbound/0637cab7-283e-43dd-befa-1bd406176efb.jpg",
    "/home/petar/.clawdbot/media/inbound/7035d6e7-e491-4482-85b4-3d44c5d23398.jpg",
    "/home/petar/.clawdbot/media/inbound/cd5dc9c2-c264-47d0-8eab-1bf86cac6d6c.jpg",
    "/home/petar/.clawdbot/media/inbound/45d3a0b9-cf7a-4779-bdab-ef6982e40e39.jpg",
    "/home/petar/.clawdbot/media/inbound/247a8d6b-6c59-42ed-8d6d-bae6ea56e555.jpg",
]

COOKIES_FILE = "/home/petar/clawd/higgsfield_cookies.json"
OUTPUT_DIR = "/home/petar/clawd/higgsfield_output"

PROMPT = """Generate a photo of this exact woman looking directly at the camera.
Requirements:
- Same face identity as reference images
- Looking directly at camera
- Close-up selfie framing (same distance as references)
- No hands visible in the image
- No text overlay
- Natural lighting, photorealistic
- Preserve her distinctive features: freckles, brown eyes, collarbone tattoo"""


async def load_cookies(context):
    """Load cookies from file into browser context"""
    with open(COOKIES_FILE) as f:
        cookies_raw = json.load(f)
    
    # Convert to Playwright format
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
        # Launch browser (headless for server)
        browser = await p.chromium.launch(
            headless=True,
            args=['--no-sandbox', '--disable-setuid-sandbox']
        )
        
        context = await browser.new_context(
            viewport={"width": 1920, "height": 1080},
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        )
        
        # Load cookies
        await load_cookies(context)
        
        page = await context.new_page()
        
        # Navigate to Higgsfield create page
        print("Navigating to Higgsfield...")
        await page.goto("https://higgsfield.ai/", wait_until="domcontentloaded", timeout=30000)
        
        # Screenshot for debug
        await page.screenshot(path=f"{OUTPUT_DIR}/01_initial.png")
        print(f"Screenshot saved: {OUTPUT_DIR}/01_initial.png")
        
        # Wait for page to load
        await asyncio.sleep(3)
        
        # Dismiss cookie consent - kill it with JS
        await asyncio.sleep(2)
        await page.evaluate('''() => {
            const wrapper = document.getElementById('cookiescript_injected_wrapper');
            if (wrapper) wrapper.remove();
            const overlay = document.querySelector('[class*="cookie"], [id*="cookie"]');
            if (overlay) overlay.remove();
        }''')
        print("Removed cookie overlays")
        
        await page.screenshot(path=f"{OUTPUT_DIR}/02_homepage.png")
        
        # Navigate directly to image creation page
        print("Navigating to image creation page...")
        await page.goto("https://higgsfield.ai/image/nano_banana_2", wait_until="domcontentloaded", timeout=30000)
        await asyncio.sleep(3)
        
        # Remove cookie overlay again
        await page.evaluate('''() => {
            document.querySelectorAll('[id*="cookie"], [class*="cookie"]').forEach(el => el.remove());
        }''')
        
        await page.screenshot(path=f"{OUTPUT_DIR}/03_image_page.png")
        print(f"Now at: {page.url}")
        
        # Find the prompt input
        print("Looking for prompt input...")
        prompt_input = await page.query_selector('textarea[placeholder*="prompt"], textarea[placeholder*="Describe"], input[placeholder*="prompt"]')
        
        if not prompt_input:
            # Try alternative selectors
            prompt_input = await page.query_selector('textarea, [contenteditable="true"]')
        
        if prompt_input:
            print("Found prompt input, entering text...")
            await prompt_input.fill(PROMPT)
            await page.screenshot(path=f"{OUTPUT_DIR}/03_prompt_entered.png")
        else:
            print("Could not find prompt input. Page structure:")
            body_text = await page.inner_text("body")
            print(body_text[:2000] if body_text else "Empty body")
        
        # Look for image upload button
        print("Looking for image upload...")
        file_input = await page.query_selector('input[type="file"]')
        
        if file_input:
            # Check if it accepts multiple
            multiple = await file_input.get_attribute('multiple')
            if multiple:
                print(f"Uploading {len(REFERENCE_IMAGES)} reference images...")
                await file_input.set_input_files(REFERENCE_IMAGES)
            else:
                print("Single file input - uploading first reference image...")
                await file_input.set_input_files(REFERENCE_IMAGES[0])
            await asyncio.sleep(5)
            await page.screenshot(path=f"{OUTPUT_DIR}/04_images_uploaded.png")
        else:
            print("Could not find file input")
        
        # Find and click generate button
        print("Looking for generate button...")
        generate_btn = await page.query_selector('button:has-text("Generate"), button:has-text("Create"), button[type="submit"]')
        
        if generate_btn:
            print("Clicking generate...")
            # Remove overlays one more time
            await page.evaluate('''() => {
                document.querySelectorAll('[id*="cookie"], [class*="cookie"]').forEach(el => el.remove());
            }''')
            await generate_btn.click(force=True)
            await page.screenshot(path=f"{OUTPUT_DIR}/05_generating.png")
            
            # Wait for generation - poll every 10 sec for up to 2 minutes
            print("Waiting for generation to complete...")
            for i in range(12):
                await asyncio.sleep(10)
                await page.screenshot(path=f"{OUTPUT_DIR}/06_result_{i}.png")
                # Check if an image appeared in results
                result_img = await page.query_selector('img[src*="generation"], img[src*="result"], [class*="result"] img')
                if result_img:
                    print(f"Generation complete at {(i+1)*10}s!")
                    break
                print(f"Still generating... {(i+1)*10}s")
        else:
            print("Could not find generate button")
        
        await browser.close()
        print(f"\nDone! Check screenshots in {OUTPUT_DIR}/")


if __name__ == "__main__":
    asyncio.run(main())
