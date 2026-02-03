# Higgsfield Session Plan — 2026-02-03 16:30 CET

**Goal:** Fix photo clearing + figure out video exchange

## Part 1: Photo Clearing Fix

### Current Problem
- Hover → find X button approach is fragile
- UI changes with zoom level / resolution
- X buttons appear/disappear unpredictably
- Need to clear BEFORE EVERY picture, not just before reference frame

### Approaches to Try (Priority Order)

**1. Keyboard-based clearing (Most Promising)**
```python
# Click INTO the input/upload area, then keyboard clear
upload_area.click()
page.keyboard.press('Control+a')  # Select all
page.keyboard.press('Delete')      # Clear
```
- Why: Input area is larger, more stable target than tiny X buttons
- Doesn't depend on finding X buttons at all

**2. Triple-click to select all**
```python
upload_area.click(click_count=3)  # Triple click selects all
page.keyboard.press('Delete')
```

**3. JavaScript DOM clearing (Bypass UI)**
```javascript
// Clear file inputs directly
document.querySelectorAll('input[type="file"]').forEach(el => {
    el.value = '';
    el.dispatchEvent(new Event('change', {bubbles: true}));
});

// Or clear the photo container
const container = document.querySelector('[data-testid="photo-upload"]');  // Find actual selector
container.innerHTML = '';
```

**4. Fixed viewport before operations**
```python
page.set_viewport_size({"width": 1920, "height": 1080})
# Then do clearing operations
```
- Prevents zoom/resolution shifts that break selectors

**5. Page refresh between jobs (Nuclear option)**
```python
page.reload()
# Wait for page ready
# Then upload fresh
```
- Slow but guaranteed clean slate

### Test Procedure
1. Petar watches via VNC/Rustdesk
2. Try approach #1
3. If fails, try #2, etc.
4. Document what works

## Part 2: Video Exchange / Reupload

### Problem
Same video can't be uploaded to multiple accounts without detection

### Questions to Clarify
- What platform? Instagram? TikTok? Both?
- What detection are we avoiding? Content ID? Visual hash?
- How many accounts sharing same content?

### Possible Solutions
1. **Metadata stripping** — Remove EXIF, change container
2. **Minor visual changes** — Crop 1-2px, slight color shift
3. **Frame rate adjustment** — 29.97 vs 30 fps
4. **Audio pitch shift** — Slight speed change (99-101%)
5. **Unique intro/outro** — Per-account branding
6. **Re-encoding** — Different codec settings per account

### ffmpeg Quick Commands
```bash
# Strip metadata + slight crop
ffmpeg -i input.mp4 -vf "crop=in_w-2:in_h-2" -map_metadata -1 output.mp4

# Speed change (1% faster)
ffmpeg -i input.mp4 -filter:v "setpts=0.99*PTS" -filter:a "atempo=1.01" output.mp4

# Re-encode with different settings
ffmpeg -i input.mp4 -c:v libx264 -preset medium -crf 23 output.mp4
```

## Session Checklist

### Before Session (Molty prep) ✅
- [x] Read PIPELINE_DOC.md
- [x] Read job_processor.py clearing logic
- [x] Prepare alternative approaches
- [x] Document test procedure

### During Session
- [ ] Petar connects VNC/Rustdesk
- [ ] Login if needed
- [ ] Test clearing approaches
- [ ] Document what works
- [ ] Discuss video exchange needs
- [ ] Implement solution

### After Session
- [ ] Update job_processor.py with working approach
- [ ] Test with 1 job
- [ ] If works, process backlog (20 jobs)
- [ ] Document in PIPELINE_DOC.md

## VNC Connection
```
Host: 91.99.223.156:5901
Password: clawd123
```

## Time Estimate
- Login: 30 sec (if needed)
- Clearing fix: 15-30 min
- Video exchange discussion: 10-15 min
- Total: ~45 min max
