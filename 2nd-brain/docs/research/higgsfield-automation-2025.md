# Higgsfield Browser Automation

> **TL;DR:** Higgsfield has NO API. Browser automation is the only path. Session cookie approach works. Auth uses Clerk with 60-sec JWTs (hostile to automation).

**Status:** Research complete, blocked on auth complexity
**Updated:** 2026-01-31

---

## Platform Overview

**URL:** higgsfield.ai
**Type:** Browser-based AI video effects
**API:** ❌ NO PUBLIC API

### Key Products
- **Nano Banana Pro** — Image generation (your main tool)
- **Image-to-Video** — Animate still images
- **Motion Control** — Camera movements
- **VFX** — Explosions, fire, disintegration
- **Kling integration** — Video gen via subscription

### URLs for Automation
- Inpaint: `/edit?model=nano_banana_pro_inpaint`
- Motion Control: `/create/motion-control`
- AI Influencer: `/ai-influencer-studio`
- Cinema Studio: `/cinema-studio`

---

## Business Stats (Jan 2026)

- **$100M+ ARR** in under a year
- 85% of users = marketers
- Earn program pays creators for views

---

## Workflow to Automate

**Standard Pipeline:**
1. Upload source image (AI character)
2. Select effect/motion
3. Set parameters
4. Generate (wait for processing)
5. Download result

**Batch Workflow:**
- Same character → multiple motions/styles
- Queue multiple generations
- Download all results

---

## Browser Automation Approach

### Tools
- Playwright (via Clawdbot browser tool)
- Puppeteer (alternative)
- Selenium (fallback)

### Challenges
1. **Authentication** — Clerk auth, 60-sec JWT tokens
2. **Dynamic UI** — React app, elements change
3. **Processing time** — Generations take minutes
4. **Bot detection** — Possible but not confirmed
5. **UI changes** — Updates break selectors

---

## Auth Problem (Blocking)

Higgsfield uses Clerk authentication:
- JWTs expire in 60 seconds
- Google OAuth blocks headless browsers
- Need manual login → export session

**Workaround:**
1. Login manually via browser
2. Export cookies/session
3. Import into automation script

---

## Implementation Plan

### Step 1: Session Export
- [ ] Login manually
- [ ] Export cookies via DevTools
- [ ] Import into Playwright session

### Step 2: Workflow Recording
- [ ] Document exact click sequence for Nano Banana
- [ ] Document exact click sequence for Kling motion
- [ ] Note element selectors/aria labels

### Step 3: Basic Automation
- [ ] Playwright script for single generation
- [ ] Handle download flow
- [ ] Test reliability

### Step 4: Job Queue
- [ ] Dashboard in 2nd Brain
- [ ] Store queue in JSON
- [ ] Trigger automation per job
- [ ] Track status (pending/processing/done)

---

## Alternative: Muapi.ai

If browser automation too fragile:
- **Muapi.ai** — REST API replicating Higgsfield effects
- Pay-per-generation
- Motion controls, VFX, AI effects

But loses your subscription pricing advantage.

---

## Next Steps

1. Manual walkthrough — you do one generation while I watch
2. Export session cookies
3. Build automation script
4. Test reliability

---

*Status: Blocked — Clerk auth hostile to automation. Need manual session export.*
