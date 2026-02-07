# OF Video Pipeline — Night Sprint
**Created:** 2026-02-07 00:22 CET
**Status:** In Progress

## Goal
Build/improve tools for Petar's OF video content pipeline. Three areas:
1. **Lipsync Translation Flow** — Already built at `/lipsync-studio/`, needs testing + operational polish
2. **OF Video Motion Control** — AI video generation (image-to-video, motion transfer) for OF content
3. **Higgsfield** — Blocked (Clerk auth), skip for now

## Success Criteria
- At least one tool fully operational by 06:00 CET
- Task docs for each area
- Research doc for motion control options

## Plan

### A: Lipsync Studio Polish (lipsync-studio/)
- [x] Core app built (14 files, FastAPI)
- [ ] Test the UI loads and works
- [ ] Add missing features: batch processing, job history persistence
- [ ] Improve UI: progress animations, better error handling
- [ ] Document setup steps clearly

### B: OF Video Motion Control Research + Tool
- [ ] Research current best options for image-to-video with motion:
  - Kling AI (video gen from image)
  - Runway Gen-3 (motion brush, image-to-video)
  - Pika Labs (lip sync + motion)
  - Luma Dream Machine
  - Wan2.1 (open source, can self-host)
  - LivePortrait (face animation, open source)
  - Hedra (talking head video)
- [ ] Compare: cost, quality, API availability, speed
- [ ] Build tool if good API exists
- [ ] Focus on: "take OF photo → generate short video clip with motion"

### C: Higgsfield — BLOCKED
- Clerk auth with 60s JWTs, Google OAuth blocks headless
- Skip unless breakthrough found

## Decisions
- Focus on B (motion control) since A (lipsync) is already built
- Lipsync polish can be done by sub-agent
- Motion control research needs deep dive first

## Attempts Log
(update as work progresses)
