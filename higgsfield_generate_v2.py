#!/usr/bin/env python3
"""
Higgsfield Nano Banana Pro - Persistent Session Generation
Uses saved browser profile - no more cookie expiration issues!
"""
import asyncio
import os
from playwright.async_api import async_playwright

# Reference images
REFERENCE_IMAGES = [
    "/home/petar/.clawdbot/media/inbound/4ce2f5b5-b4fe-400e-b046-1859730cdbf8.jpg",
]

# Persistent storage (login saved here)
USER_DATA_DIR = "/home/petar/clawd/higgsfield_browser_data"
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


async def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    
    async with async_playwright() as p:
        # Use persistent context with saved session
        context = await p.chromium.launch_persistent_context(
            USER_DATA_DIR,
            headless=True,
            args=['--no-sandbox', '--disable-setuid-sandbox'],
            viewport={"width": 1920, "height": 1080},
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        )
        
        page = context.pages[0] if context.pages else await context.new_page()
        
        # Navigate to Nano Banana Pro
        print("Navigating to Nano Banana Pro...")
        await page.goto("https://higgsfield.ai/image/nano_banana_2", wait_until="domcontentloaded", timeout=30000)
        await asyncio.sleep(3)
        
        # Remove cookie overlay
        await page.evaluate('document.querySelectorAll("[id*=cookie]").forEach(e => e.remove())')
        
        await page.screenshot(path=f"{OUTPUT_DIR}/gen_01_page.png")
        
        # Verify logged in
        body = await page.inner_text("body")
        if "Login" in body and "Sign up" in body:
            print("❌ Not logged in! Run higgsfield_login.py first.")
            await context.close()
            return
        
        print("✓ Logged in!")
        
        # Enter prompt
        print("Entering prompt...")
        prompt_input = await page.query_selector('textarea, input[placeholder*="scene"], input[placeholder*="imagine"]')
        if prompt_input:
            await prompt_input.fill(PROMPT)
            await page.screenshot(path=f"{OUTPUT_DIR}/gen_02_prompt.png")
        else:
            print("Could not find prompt input")
        
        # Upload reference image
        print("Uploading reference image...")
        file_input = await page.query_selector('input[type="file"]')
        if file_input:
            await file_input.set_input_files(REFERENCE_IMAGES[0])
            await asyncio.sleep(3)
            await page.screenshot(path=f"{OUTPUT_DIR}/gen_03_uploaded.png")
        else:
            print("Could not find file input")
        
        # Click Generate
        print("Clicking Generate...")
        await page.evaluate('document.querySelectorAll("[id*=cookie]").forEach(e => e.remove())')
        generate_btn = await page.query_selector('button:has-text("Generate")')
        if generate_btn:
            await generate_btn.click(force=True)
            await page.screenshot(path=f"{OUTPUT_DIR}/gen_04_clicked.png")
            
            # Wait for result
            print("Waiting for generation...")
            for i in range(24):  # Up to 4 minutes
                await asyncio.sleep(10)
                await page.screenshot(path=f"{OUTPUT_DIR}/gen_05_result_{i:02d}.png")
                print(f"  {(i+1)*10}s...")
                
                # Check for generated image
                result = await page.query_selector('img[src*="generation"], img[src*="result"], [class*="result"] img')
                if result:
                    print(f"✓ Generation complete!")
                    break
        
        print(f"\nDone! Screenshots in {OUTPUT_DIR}/")
        await context.close()


if __name__ == "__main__":
    asyncio.run(main())
