# Task: Higgsfield Input Clearing Fix

**Created:** 2026-02-03
**Assignee:** Molty (code review) → Petar (VNC login)
**Priority:** P1
**Status:** Backlog

## The Real Problem (from Petar)
> "The main problem was you not doing the inputs properly. Maybe you need to clear them before every picture and not before every reference frame."

I wasted money doing 200 generates without toggling properly on the unlimited plan.

## What the Code Currently Does
Need to review `/home/petar/higgsfield-pipeline/job_processor.py` to understand:
1. When are photos cleared?
2. What's the sequence: upload → generate → clear?
3. Is clearing happening before EVERY generation or just at start?

## Code Review Findings (2026-02-03 08:15)

**The code DOES clear photos** — in 3 places:
1. Pre-job reload + aggressive clear
2. Inside `upload_and_generate()` before uploading
3. Between frame batches with verification

**But two potential issues found:**

### Issue 1: Unlimited Toggle
```python
toggle = page.locator('[role="switch"]').first
if toggle.get_attribute('aria-checked') != 'true':
    toggle.dispatch_event('click')
```
- Selector `[role="switch"]` might not find the right element
- `dispatch_event('click')` might not register properly
- **This could explain "200 generates without toggling"** — credits used instead of unlimited

### Issue 2: Photo Clearing Detection
```python
if rect.width >= 40 && rect.width <= 80 && 
   rect.height >= 40 && rect.height <= 80 &&
   rect.top > 750 && rect.top < 900
```
- Hard-coded pixel positions (750-900)
- If Higgsfield UI changes or zoom different → misses photos
- X button detection is complex (hover → find button → click)

## Recommended Fixes

1. **Verify Unlimited toggle is actually ON before generating**
   - Add screenshot after toggle attempt
   - Log toggle state explicitly
   
2. **Make photo detection more robust**
   - Use Higgsfield-specific selectors instead of pixel positions
   - Or take screenshot and visually confirm clear worked

3. **Add generate count verification**
   - Log how many credits before/after
   - Verify unlimited plan is active

## Attempts Log
| Time | What Tried | Result | Duration |
|------|------------|--------|----------|
| Jan 30 | Cookie automation | Failed | 2h |
| Jan 30 | Headless OAuth | Blocked | 1h |
| Feb 2 | Repeated selectors | Failed | 4h |
| Feb 3 | **Review code logic** | Pending | - |

## Next Steps
1. [ ] Read job_processor.py and understand flow
2. [ ] Identify where clearing should happen
3. [ ] Fix the logic
4. [ ] THEN do VNC login
5. [ ] Test with 1 job before batch

## Cost So Far
- 8-10 hours of Petar's time
- Money wasted on 200 bad generates
- Multiple days blocked
