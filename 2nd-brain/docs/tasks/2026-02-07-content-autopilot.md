# Content Autopilot System

**Created:** 2026-02-07 11:48 UTC
**Goal:** End-to-end content posting automation. VA receives daily package — just clicks "post".

## Success Criteria
- VA opens daily view → sees: sub, title, content (RedGIF/image), account → posts
- Content rotates intelligently (no repeats within X days per sub)
- Most-viewed RedGIFs get reposted more often
- Images auto-cleaned (EXIF metadata stripped/randomized per repost)
- Weekly plan generated automatically
- Zero decision-making by VA

## Architecture

### 1. RedGIFs Inventory (`/inventory`)
- Connect to RedGIFs API → pull all videos for each account/model
- Store: URL, thumbnail, tags, views, likes, duration
- Allow manual upload of new videos
- Tag videos with content focus (Ass, Boobs, Feet, etc.)
- Track which subs each video has been posted to + when

### 2. Image Library (`/images`)
- Upload images for each model/account
- Auto-strip EXIF metadata on upload (exiftool)
- Before each repost: re-randomize metadata (dimensions stay, everything else changes)
- Track posting history per image

### 3. Content Planner (`/planner`)
- Algorithm: For each sub → pick best content match (tag match + not recently posted)
- Rotation rules:
  - Same content → same sub: minimum 14 days gap
  - Same content → different sub: minimum 3 days gap
  - Higher-viewed RedGIFs get higher rotation priority
- Generate weekly plan (Mon-Sun)
- Per day: list of {account, sub, content_type, content_url, suggested_title}

### 4. Title Generator
- Scrape top 25 posts per sub → extract title patterns
- Generate title templates per sub
- Auto-fill titles in daily plan (VA can edit)

### 5. VA Daily Package
- Daily view: grouped by account
- Each item: sub name, content preview, title, post button
- Status tracking: pending/posted/skipped
- Send via Telegram at configured time

## Tech Stack
- RedGIFs API: `https://api.redgifs.com/v2/`
- EXIF cleaning: `exiftool` (already on system)
- Storage: PostgreSQL (content inventory, posting history, plans)
- UI: Next.js pages in RedditPulse
- Cron: daily plan generation at 04:00 UTC

## Phases

### Phase 1: RedGIFs Integration (NOW)
- [ ] Probe RedGIFs API endpoints
- [ ] Scrape inventory for all models
- [ ] Build `/api/redgifs/` routes
- [ ] Create inventory page with tag management

### Phase 2: Title Recommender (NOW - parallel)
- [ ] Scrape top posts from 101 active subs
- [ ] Analyze title patterns per sub
- [ ] Generate title templates
- [ ] Build `/api/titles/` route

### Phase 3: Content Planner Algorithm
- [ ] Design rotation algorithm
- [ ] Build posting history tracker
- [ ] Weekly plan generator
- [ ] `/api/planner/` routes

### Phase 4: Image Library + Metadata Cleaning
- [ ] Image upload endpoint
- [ ] EXIF strip on upload
- [ ] EXIF randomize before each repost
- [ ] Image posting history

### Phase 5: VA Daily View
- [ ] Daily plan page (`/daily`)
- [ ] Grouped by account
- [ ] Content preview + title + sub
- [ ] Post status tracking
- [ ] Telegram daily notification

## Attempts Log
- 11:48 UTC — Task created, planning phases
