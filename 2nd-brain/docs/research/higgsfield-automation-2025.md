# Higgsfield Browser Automation Research
**Date:** 2026-01-31
**Goal:** Automate Higgsfield workflows using browser automation (no API available)

---

## Higgsfield Business Stats (Jan 2026)

- **$100M+ ARR** in under a year 🚀
- 85% of users = marketers
- Key to success: practical use cases + no-code creation
- **Earn program** pays creators for views and campaigns

---

## Platform Overview

**URL:** https://higgsfield.ai
**Type:** Browser-based AI video effects platform
**API:** ❌ NO PUBLIC API (confirmed)

### Features Available in UI:
- **Templates library** - prebuilt cinematic effects
- **Timeline editor** - interactive, layers, effect panels
- **Presets** - glitch, light leaks, VHS, LUTs, filters
- **Real-time previews**
- **Cross-format export** (social media, web, pro tools)

### Key Products:
1. **Nano Banana Pro** - Image generation (what Petar uses)
2. **Image-to-Video** - Animate still images
3. **Motion Control** - Camera movements (crash zoom, dolly, orbit)
4. **VFX** - Explosions, fire, disintegration
5. **Kling integration** - Video generation via Higgsfield subscription

### Higgsfield Navigation (URLs for automation):
- **Inpaint:** `/edit?model=nano_banana_pro_inpaint`
- **Cinema Studio v1.5:** `/cinema-studio`
- **Motion Control:** `/create/motion-control`
- **AI Influencer (Free):** `/ai-influencer-studio`
- **Assist (Chat):** `/chat`
- **Apps:** `/apps`
- **Community:** `/project/submit`

---

## Workflow to Automate (from @pounddz/@casualhyped patterns)

### Standard Pipeline:
1. **Upload source image** (AI-generated character)
2. **Select effect/motion** (Kling motion, Nano Banana, etc.)
3. **Set parameters** (duration, style, intensity)
4. **Generate** (wait for processing)
5. **Download result**

### Batch Workflow:
- Same character → multiple motions/styles
- Queue multiple generations
- Download all results

---

## Browser Automation Approach

### Tools:
- **Playwright** (via Clawdbot browser tool)
- **Puppeteer** (alternative)
- **Selenium** (fallback)

### Challenges:
1. **Authentication** - Need to handle login/session
2. **Dynamic UI** - React/Vue app, elements may change
3. **Processing time** - Generations take minutes
4. **CAPTCHA/bot detection** - Possible but not confirmed
5. **UI changes** - Updates can break selectors

### Strategy:

#### Phase 1: Session Persistence
- Use existing logged-in browser session (Chrome profile)
- Copy cookies/localStorage to maintain auth
- Avoid login automation (reduces detection)

#### Phase 2: Element Discovery
- Snapshot UI → identify key buttons/inputs
- Use aria labels/roles for stable selectors
- Document the full click path for each workflow

#### Phase 3: Automation Script
- Record workflow once → generate replayable script
- Handle waits for generation completion
- Download results to local folder

#### Phase 4: Error Handling
- Detect UI changes → alert for manual update
- Retry failed generations
- Log all actions for debugging

---

## Shooby's VideoPipeline Approach (from videos)

His dashboard has:
- **Jobs** - Create named tasks
- **In Progress** - Queue tracking
- **Finished** - Results with download
- **Model Images** - Asset library
- **Settings**

4-step workflow per job:
1. Upload video
2. Extract face (frame)
3. Generate character (HRP)
4. Run Kling Motion Control

**Key insight:** He built a wrapper dashboard that calls Higgsfield UI via automation, tracks job status, and organizes outputs.

---

## Implementation Plan

### Step 1: Manual Workflow Documentation
- [ ] Login to Higgsfield
- [ ] Record exact click sequence for Nano Banana generation
- [ ] Record exact click sequence for Kling motion control
- [ ] Note element selectors/aria labels

### Step 2: Basic Automation
- [ ] Create Playwright script for single generation
- [ ] Test with Clawdbot browser tool
- [ ] Handle download flow

### Step 3: Job Queue (like Shooby)
- [ ] Build simple dashboard in 2nd Brain
- [ ] Store job queue in JSON/SQLite
- [ ] Trigger automation per job
- [ ] Track status (pending/processing/done)

### Step 4: Scale
- [ ] Multiple accounts (if needed)
- [ ] Parallel processing (multiple browser instances)
- [ ] Output organization

---

## Alternative: Muapi.ai (API replacement)

If browser automation too fragile, consider:
- **Muapi.ai** - REST API that replicates Higgsfield effects
- **Pricing:** Pay-per-generation
- **Features:** Motion controls, VFX, AI effects

But loses Petar's subscription pricing advantage.

---

## Next Steps

1. **Get Petar's Higgsfield login** (or session cookies)
2. **Manual walkthrough** - I watch him do one generation
3. **Build automation script**
4. **Test reliability**

---

*Status: Research complete, awaiting manual walkthrough*
