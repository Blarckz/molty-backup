# RedditPulse — Deep Feasibility Research & Feature Analysis

**Created:** 2026-02-06
**Status:** Complete
**Purpose:** Foundation research for all proposed features, new ideas, and technical/legal feasibility

---

## Table of Contents

1. [Reddit API Deep Dive](#1-reddit-api)
2. [RedGIFs API Deep Dive](#2-redgifs-api)
3. [Link Tracking / Conversion Funnel](#3-link-tracking)
4. [Content Fingerprinting / Theft Detection](#4-fingerprinting)
5. [Shadowban Detection Methods](#5-shadowban)
6. [Subreddit Intelligence](#6-subreddit-intel)
7. [New Feature Ideas (25+)](#7-new-features)
8. [Crypto Payment Research](#8-crypto-payments)
9. [Anti-Detection / Scaling Research](#9-scaling)
10. [Legal / TOS Analysis](#10-legal)
11. [Feature Feasibility Matrix](#11-feasibility-matrix)

---

## 1. Reddit API Deep Dive <a name="1-reddit-api"></a>

### Rate Limits — CONFIRMED

| Auth Method | Rate Limit | Window | Notes |
|-------------|-----------|--------|-------|
| **OAuth (app type)** | **100 QPM** (1000 per 10 min) | 10-minute rolling | Per OAuth client_id |
| **OAuth (script type)** | **60 QPM** | Per minute | Personal scripts |
| **Unauthenticated** | **10 QPM** | Per IP | Essentially useless |
| **No auth / no UA** | **BLOCKED** | N/A | Rejected outright |

**Sources:** Reddit official docs, r/redditdev confirmed posts (July 2023+)

**Key headers returned by every response:**
- `X-Ratelimit-Used` — requests made in current window
- `X-Ratelimit-Remaining` — requests left
- `X-Ratelimit-Reset` — Unix timestamp when quota resets

**Important:** Rate limits are per **OAuth client_id**, NOT per IP or user. This means N apps = N × 100 req/min.

### ⚠️ CRITICAL: New Approval Process (Nov 2025)

**As of November 11, 2025, Reddit introduced the "Responsible Builder Policy":**

- **ALL new OAuth tokens now require pre-approval** from Reddit
- You must request access and get explicit approval before accessing any data
- Current/existing access is unaffected (grandfathered)
- Developers, mods, and researchers must justify their use case
- Reddit is rejecting many applications — even subreddit mods with 19M members reported rejections
- Commercial API license is harder to get — requires separate agreement

**Impact on RedditPulse: HIGH RISK**
- We cannot simply create 30 Reddit accounts and auto-generate OAuth apps anymore
- Each app needs Reddit's approval, and they're being strict
- **Mitigation strategies:**
  1. Apply with a legitimate analytics tool description (many analytics tools still operate)
  2. Use existing/grandfathered OAuth tokens that were created pre-Nov 2025
  3. Have users connect their own Reddit accounts via OAuth (user-authorized model) — this sidesteps the app approval issue entirely since it's the USER's token
  4. Fallback to cookie-based scraping + residential proxies (Petar's current approach)
  5. Purchase accounts that already have OAuth apps registered pre-2025

### Key API Endpoints

| Endpoint | Data Available | Auth Required |
|----------|---------------|---------------|
| `GET /user/{username}/about` | Karma (link/comment/total), account age, is_suspended, created_utc, subreddit info | OAuth |
| `GET /user/{username}/submitted` | All public posts (paginated, max 1000) — title, score, subreddit, url, created_utc, num_comments, upvote_ratio | OAuth |
| `GET /user/{username}/comments` | All public comments | OAuth |
| `GET /api/info?id=t3_{id}` | Single post details — score, selftext, removed_by_category, author, upvote_ratio | OAuth |
| `GET /r/{sub}/about` | Subscriber count, active users, description, NSFW flag, created_utc | OAuth |
| `GET /r/{sub}/about/rules` | Subreddit rules (parsed JSON array) | OAuth |
| `GET /r/{sub}/wiki/config/automoderator` | AutoMod config — **ONLY accessible to mods** | OAuth + mod |
| `GET /r/{sub}/hot`, `/new`, `/rising` | Post listings (max 100 per page, max 1000 total) | OAuth |
| `GET /r/{sub}/about/sidebar` | Sidebar text (markdown) | OAuth |
| `GET /r/{sub}/about/traffic` | Pageviews, uniques — **ONLY accessible to mods** | OAuth + mod |

### What Data IS Available via API

✅ Post scores and upvote ratios
✅ Post removal status via `removed_by_category` field
✅ Karma (link, comment, total)
✅ Account age and creation date
✅ Account suspension status (is_suspended)
✅ Subreddit subscriber count and active users
✅ Subreddit rules (via /about/rules)
✅ Comment count per post
✅ NSFW flag per post and subreddit
✅ Flair text and categories
✅ Gilded/awarded status
✅ Cross-post information
✅ Post type (link, text, image, video)

### The `removed_by_category` Field — GOLD MINE

This field tells us WHY a post was removed:

| Value | Meaning |
|-------|---------|
| `moderator` | Removed by a human moderator |
| `admin` | Removed by Reddit admin |
| `automod_filtered` | Caught by AutoModerator |
| `deleted` | Deleted by the post author |
| `content_takedown` | DMCA or legal takedown |
| `copyright_takedown` | Specifically copyright-related |
| `community_ops` | Reddit community operations |
| `anti_evil_ops` | Reddit anti-evil (spam/abuse) team |
| `null/empty` | Not removed, OR old post (field wasn't set) |

**Critical note:** This field is NOT always populated, especially for older posts. Must also check:
- `removed` (boolean) — true if mod removed
- `spam` (boolean) — true if spam-filtered
- `selftext` == "[removed]" or "[deleted]"
- `author` == "[deleted]"

### What Data is NOT Available via API (Requires Scraping)

❌ Karma breakdown by subreddit (historical)
❌ AutoModerator configuration (unless you're a mod)
❌ Subreddit traffic stats (pageviews — mod only)
❌ Real-time "who's online" detailed data
❌ Mod action logs (mod only via `/about/log`)
❌ Ban/mute lists
❌ Vote breakdowns (only ratio, not raw counts)
❌ Post view counts (Reddit doesn't expose this reliably via API)
❌ Historical karma snapshots (must poll and store ourselves)
❌ Full post history beyond 1000 items per listing type

### NSFW Content Access — IMPORTANT FINDING

**Reddit's July 2023 NSFW restriction ONLY applies to "third-party UI" apps (Reddit client alternatives).** It does NOT apply to:
- Script-type OAuth apps
- Bot accounts
- Analytics/data tools
- Moderator tools

**Confirmed by multiple r/redditdev posts:** "There are no changes to NSFW access for regular API users. It is only being blacklisted for third-party apps."

**For RedditPulse:** We are an analytics tool, not a Reddit client. NSFW content access via API should work normally. However, if our app is classified as a "third-party UI" we'd need to ensure the OAuth account is a mod of at least one subreddit (easy workaround — create a private sub).

### What Happened After 2023 API Changes

| Tool | Status | How They Survived |
|------|--------|-------------------|
| **Pushshift** | ❌ Shut down | Violated TOS, unresponsive to Reddit |
| **Apollo** | ❌ Shut down | Couldn't afford $20M/year API costs for client app |
| **Reddit is Fun** | ❌ Shut down | Same — client app pricing |
| **Social Rise** | ✅ Still operating | Uses OAuth API + 9M mobile proxies |
| **GummySearch** | ✅ Still operating | Standard OAuth API, SFW analytics |
| **TrackReddit** | ✅ Still operating | Scraping + keyword monitoring |
| **Postpone** | ✅ Still operating (25K+ users) | OAuth API for scheduling |
| **Brand24** | ✅ Still operating | Enterprise, likely API partnership |
| **Redaccs** | ✅ Still operating | Public API for profile analysis |

**Key takeaway:** Analytics tools and scheduling tools survived. Only Reddit client apps died. The analytics use case is explicitly supported by Reddit's free tier.

---

## 2. RedGIFs API Deep Dive <a name="2-redgifs-api"></a>

### API Structure

**Base URL:** `https://api.redgifs.com/v2/`

**Authentication:** Required. Uses temporary bearer tokens obtained via:
```
POST https://api.redgifs.com/v2/auth/temporary
```
Returns a JWT-style token. No account needed for basic access.

### Available Endpoints & Data

| Endpoint | Returns | Auth |
|----------|---------|------|
| `GET /v2/gifs/{id}` | Single GIF details — **views, likes, tags, creator, publish date, has_sound, width, height, duration, URLs** | Bearer token |
| `GET /v2/users/{username}` | User details — profile info, verified status, follower count | Bearer token |
| `GET /v2/users/{username}/search` | All content by a creator — paginated, with views/likes per item | Bearer token |
| `GET /v2/search?query=...` | Search by text/tags — returns results with views/likes | Bearer token |
| `GET /v2/tags` | All available tags | Bearer token |
| `GET /v2/trending/gifs` | Top 10 trending GIFs | Bearer token |
| `GET /v2/trending/tags` | Trending searches with counts | Bearer token |

### Data Available Per GIF

| Field | Available | Notes |
|-------|-----------|-------|
| **Views** | ✅ Yes | Exact view count |
| **Likes** | ✅ Yes | Exact like count |
| **Tags** | ✅ Yes | Array of tag strings |
| **Creator/username** | ✅ Yes | Username of uploader |
| **Verified creator** | ✅ Yes | Boolean |
| **Publish date** | ✅ Yes | ISO timestamp |
| **Has sound** | ✅ Yes | Boolean |
| **Duration** | ✅ Yes | In seconds |
| **Width/Height** | ✅ Yes | Resolution |
| **URLs (SD/HD/poster/thumbnail)** | ✅ Yes | Direct media links |
| **Web URL** | ✅ Yes | Shareable link |

### Rate Limits

- **Not officially documented**, but community reports suggest:
  - ~60-100 requests/minute before hitting 429s
  - Token auth endpoint has stricter limits (~10/min per IP)
  - The python `redgifs` library fetches a new temp token per session, not per request
- **January 2024 report:** RedGIFs clamped down on rate limits, causing issues for bulk downloaders
- **Mitigation:** Cache tokens (valid for hours), implement exponential backoff, use proxy rotation for high-volume

### View Velocity Tracking — FEASIBLE

**Approach:**
1. Get GIF ID from Reddit post URL (RedGIFs links in posts are extractable)
2. Poll `GET /v2/gifs/{id}` at intervals (every 5min, 15min, 1hr)
3. Store view count snapshots in time-series
4. Calculate: views/minute, views/hour, total velocity curve

**This is HUGE and unique.** Nobody is tracking RedGIFs view velocity correlated with Reddit post timing.

### Search by Creator — CONFIRMED

`search_creator(username)` returns all GIFs by a user, paginated, with views/likes per item. Can enumerate a creator's entire portfolio.

### Content Fingerprinting via RedGIFs — PARTIALLY FEASIBLE

- **Without downloading:** Can use thumbnail URL to get a still frame → hash that for perceptual matching
- **With downloading:** The `download()` method requires the library's auth headers (RedGIFs validates User-Agent). But it works.
- **Video fingerprinting without full download:** Extract first frame from thumbnail URL → pHash. Or download first 5 seconds of video → videohash.

### Python Wrapper Assessment (scrazzz/redgifs)

**Version:** 2.4.0 (latest)
**Quality:** Well-maintained, good documentation
**Key features:**
- Sync and async support
- Proxy support built-in
- Search by text, tags, creator
- Get user profiles
- Download media with proper auth
- Tag search and suggestions

**Missing:** No built-in rate limiting, no view history tracking (we'd build that).

### RedGIFs TOS Concern

From RedGIFs Acceptable Use Policy:
> "Unauthorized Commercial Use: Use RedGIFs for unauthorized commercial purposes, including advertising, promotion, or operation of third-party services... without RedGIFs' prior written authorization."

**Risk assessment:** MEDIUM. We're not downloading/redistributing content — we're reading public metadata (views, likes). This is similar to checking a YouTube video's view count. However, the TOS is broad. Operating openly and at scale could draw attention. Mitigation: stay under the radar, don't advertise "RedGIFs analytics" explicitly, frame it as "cross-platform content metrics."

---

## 3. Link Tracking / Conversion Funnel <a name="3-link-tracking"></a>

### Linktree API

**Status:** No public API for reading click/analytics data.

- Linktree has a "developer program" in early access — expression of interest only
- They offer a Marketplace for "Link App" developers, but this is for building extensions ON Linktree
- Analytics data (views, clicks per link) is visible to the Linktree account owner, but NOT exportable via API
- Linktree does NOT show who clicked — only aggregate counts
- **No way to programmatically pull click data from a user's Linktree**

### AllMyLinks API

**Status:** No API exists.
- Basic platform, no developer integrations
- Provides simple analytics (clicks per link) in their dashboard
- No export or API access
- Popular with NSFW creators because it's free and ad-free

### Beacons.ai API

**Status:** No public API for analytics data.
- More sophisticated than AllMyLinks — has ecommerce, media kit, analytics
- Supports Google Analytics integration (so we could potentially get data via GA)
- No direct API access to click data

### linkr.bio API

**Status:** No public API.

### Feasibility Summary for Link Tree Integration

| Approach | Feasibility | Effort |
|----------|------------|--------|
| Pull data from Linktree API | ❌ Not Possible (no API) | N/A |
| Pull data from AllMyLinks API | ❌ Not Possible | N/A |
| Scrape Linktree pages | ❌ No public analytics shown | N/A |
| **Custom redirect links (our own)** | ✅ Easy | 1-2 days |
| **UTM tracking guidance** | ✅ Easy | 0.5 days |
| **Pixel/webhook on user's own site** | ✅ Medium | 3-5 days |

### Custom Redirect Links — THE SOLUTION

**Technical approach:**
```
User creates link: redditpulse.io/go/abcdef
  → We log: timestamp, IP, referrer (Reddit post URL), user-agent
  → We redirect to: user's Linktree/AllMyLinks/OF page
```

**Architecture:**
- Lightweight redirect service (Fastify/Hono on same server)
- Each click logged to `click_events` table
- Correlation: match click timestamp + referrer to known Reddit post
- User can see: which Reddit post → how many link clicks → estimated conversions

**Full funnel tracking:**
```
Reddit Post → RedditPulse Click Tracker → Link Tree → OF Subscribe
     ↓              ↓                         ↓            ↓
  We track:      We track:               User reports:  User reports:
  Post score     Click count             N/A            Daily sub count
  Upvote rate    Click timing
  Removal status Referrer data
                 Device/location
```

**Note on OF conversion tracking:** OnlyFans does NOT provide subscription attribution data. The workaround is:
1. User manually inputs daily subscriber count
2. We correlate subscriber spikes with high-performing posts/clicks
3. Statistical inference: "Posts in r/gonewild18 correlate with 2.3x more subs per click than r/nsfw"

**Development estimate:** 2-3 days for basic redirect + tracking, 1 week for full analytics dashboard

---

## 4. Content Fingerprinting / Theft Detection <a name="4-fingerprinting"></a>

### Perceptual Hashing for Images

**Library:** `imagehash` (Python) — mature, well-tested
**Algorithms available:**
- **aHash (Average Hash):** Fastest, least accurate. Good for exact/near-exact dupes.
- **pHash (Perceptual Hash):** Best balance of speed and accuracy. Recommended.
- **dHash (Difference Hash):** Good for detecting cropped or slightly modified images.
- **wHash (Wavelet Hash):** Most robust against modifications, slowest.

**How it works:**
1. Resize image to 8×8 or 16×16
2. Convert to grayscale
3. Apply hash algorithm → 64-bit or 128-bit hash
4. Compare hashes: Hamming distance ≤ 2 = duplicate, ≤ 5 = similar

**Performance at scale:**
- Hashing one image: ~5-20ms
- Comparing two hashes: <1μs (it's just XOR + popcount)
- Storing 1M hashes: ~8MB (64-bit each)
- Searching for duplicates in 1M hashes: Use VP-tree or BK-tree for sub-linear search time

**128-bit dHash with threshold of 2** was found optimal for 200K+ images (near-zero false positives).

### Video Fingerprinting

**Library:** `videohash` (Python) — generates 64-bit hash for any video
**How it works:**
1. Extract keyframes from video
2. Create a "collage" of frames
3. Apply perceptual hash to collage
4. Compare hashes same as images

**Without downloading full video:**
- Option 1: Download thumbnail from RedGIFs → hash just the thumbnail (fast, less accurate)
- Option 2: Download first 2 seconds of video via range request → hash that portion
- Option 3: Use poster/preview images from RedGIFs API → hash those

**Theft Detection Pipeline:**

```
Creator uploads content → We hash it
          ↓
Background scanner runs:
  1. Search Reddit NSFW subs for new posts
  2. Extract image/video URLs
  3. Hash the content
  4. Compare against creator's hash database
  5. If match found + different username → ALERT: possible content theft
```

**Scale Considerations:**
- 1M images to hash: ~5 hours on single core (parallelizable)
- Storage for 1M hashes: trivial (~16MB with metadata)
- Search: BK-tree with Hamming distance threshold can search 1M records in <10ms
- Reddit NSFW posts/day: ~50,000-100,000 across all subs
- Scanning all of them: ~1000/minute = ~17 hours for 1M posts
- Feasible with 5-10 parallel workers

**Feasibility:** ✅ Medium. Technically sound. Main challenge is download bandwidth for media files and staying within API/scraping limits.

**Development estimate:** 2-3 weeks for basic pipeline, 1-2 months for production-grade with real-time scanning

---

## 5. Shadowban Detection Methods <a name="5-shadowban"></a>

### How Reddit Shadowbans Actually Work (2025)

**Three distinct types of "invisible" restrictions:**

1. **Sitewide Shadowban (Classic)**
   - Applied by Reddit admins (automated or manual)
   - Account appears normal to the user
   - All posts/comments go to spam filter globally
   - Profile returns 404 to other users (logged out)
   - **Detection:** `GET /user/{username}/about.json` as logged-out → 404 = shadowbanned

2. **Subreddit-Level Shadow Removal (AutoMod)**
   - Moderators configure AutoMod to auto-remove posts from certain accounts/patterns
   - Post appears in the user's profile but NOT in the subreddit's /new feed
   - **Detection:** Post exists in user profile but not in subreddit listing

3. **Spam Filter Throttling (Soft Shadowban)**
   - Reddit's spam filter silently catches posts based on account "reputation"
   - New accounts, low karma, repeated similar content → higher filter rate
   - **Detection:** Posts don't appear in /new but no explicit removal

### Detection Methods — Technical Implementation

| Method | Detects | Reliability | API Cost |
|--------|---------|-------------|----------|
| **Profile 404 check** | Sitewide shadowban | 99%+ | 1 request |
| **Post-in-/new check** | Subreddit shadow removal | 90% | 2 requests per post |
| **Comment visibility check** | Comment shadowban | 95% | 2 requests |
| **Karma velocity monitoring** | Soft throttling | 70% | Continuous polling |
| **Engagement rate drop detection** | Any type of reduced visibility | 80% | Historical analysis |

### Early Warning Signals (Pre-Ban Detection)

Based on community reports and analysis:

1. **Sudden karma velocity drop** — getting fewer upvotes than usual for similar content
2. **Posts not appearing in /new** within first 2 minutes of posting
3. **Comments not showing in thread** — visible in profile, invisible in thread
4. **Auto-removed posts increasing** — more `removed_by_category: automod_filtered`
5. **DM delivery failures** — messages sent but never received
6. **Cross-post restrictions** — can't cross-post to certain subreddits
7. **Posting rate throttling** — "you are doing that too much, try again in X minutes"

### "Account Reputation" Score

Reddit almost certainly has an internal trust/reputation score based on:
- Account age
- Email verified status
- Karma history
- Removal rate (what % of posts get removed)
- Report count against the account
- Number of subreddit bans
- Posting patterns (too fast, too similar, etc.)
- IP/device signals

**We can build our OWN version** by tracking all detectable signals and creating a composite "Account Health Score" — this is a unique selling point.

**Feasibility:** ✅ Easy for basic detection, Medium for early warning system
**Development estimate:** 1 week basic, 3 weeks with early warning

---

## 6. Subreddit Intelligence <a name="6-subreddit-intel"></a>

### Extracting Posting Requirements

**Challenge:** Subreddits store requirements in three places:
1. **Sidebar/description** (human-readable text)
2. **Rules list** (structured via `/about/rules`)
3. **AutoMod config** (not publicly accessible)

#### Method 1: Rules API (Structured)
```
GET /r/{subreddit}/about/rules
```
Returns JSON array of rules. Each rule has:
- `kind`: "link", "comment", "all"
- `short_name`: Rule title (e.g., "Minimum Karma")
- `description`: Full text
- `violation_reason`: What happens on violation

**Reliability:** Medium. Many subs have vague rules or don't list karma/age requirements in the rules section.

#### Method 2: Sidebar/Wiki Parsing (NLP)

Parse the sidebar markdown looking for patterns:
- "minimum X karma"
- "account must be X days old"
- "must be verified"
- "no accounts under X days"
- "karma requirement: X"

**Approach:** Regex + NLP keyword extraction
**Reliability:** Low-Medium. Sidebars use wildly different formats.

#### Method 3: Empirical Testing (Most Reliable)

1. Create test accounts with known karma/age
2. Attempt to post to subreddits
3. If removed within 60 seconds → AutoMod requirement triggered
4. Binary search for exact thresholds

**Reliability:** High, but slow and risky (could get test accounts banned)

#### Method 4: LLM Sidebar Analysis

Feed sidebar text to GPT/Claude with prompt:
"Extract posting requirements (minimum karma, account age, verification, content rules) from this subreddit sidebar text"

**Reliability:** Medium-High. LLMs are good at extracting structured data from unstructured text.
**Cost:** ~$0.001 per sidebar analysis

### AutoMod Config Detection

**Direct access:** ❌ Not possible unless moderator
**Indirect detection:**
- Post something and see if it's removed → reverse-engineer rules
- Look at `removed_by_category: automod_filtered` patterns
- Track which types of posts get auto-filtered across many users

### Rule Change Detection

**Approach:**
1. Snapshot sidebar text + rules JSON weekly
2. Diff against previous snapshot
3. If changed → alert users who post in that sub
4. Use LLM to summarize what changed

**Feasibility:** ✅ Easy
**Development estimate:** 2-3 days

### Mod Activity Patterns

From public data, we CAN observe:
- When posts get removed (timestamps)
- Time delay between posting and removal
- Removal patterns by time of day → infer "mod sleep schedule"
- Which subreddits remove more aggressively

From public data, we CANNOT observe:
- Which specific mod took action
- Internal mod discussions
- Mod queue contents

**Feasibility of "Mod Sleep Schedule":** ✅ Medium — requires collecting removal timestamps across many posts over weeks, then analyzing patterns. Statistical approach: if removals cluster between 8AM-11PM EST and drop to zero at 2AM-6AM EST → mods are asleep.

**Development estimate:** 2-3 weeks for data collection + analysis algorithm

---

## 7. New Feature Ideas (25+) <a name="7-new-features"></a>

### Tier 1: "Holy Shit I Need This" — Game Changers

#### 1. Cross-Platform Content Performance Score
**What:** Unified score combining Reddit upvotes + RedGIFs views + link clicks for each piece of content.
**Why unique:** Nobody correlates data across platforms. A post with 50 upvotes but 50,000 RedGIFs views tells a completely different story than 50 upvotes + 500 views.
**Data source:** Reddit API + RedGIFs API + our click tracker
**Feasibility:** ✅ Easy | **Dev time:** 1 week | **Dependencies:** RedGIFs integration

#### 2. "Title Lab" — AI Title Testing
**What:** Given a piece of content, suggest 5-10 title variations optimized for specific subreddits. Track which title patterns historically perform best in each sub.
**Why unique:** No one does per-subreddit title optimization with actual data.
**Data source:** Historical post data + LLM for generation
**Feasibility:** ✅ Medium | **Dev time:** 2 weeks | **Dependencies:** Large historical dataset

#### 3. Subreddit Saturation Index (Live)
**What:** Real-time metric showing how "crowded" a subreddit is right now. Posts/hour + competition level + predicted score distribution.
**Why unique:** Tells creator "post now while competition is low" vs "wait, sub is flooded"
**Data source:** Reddit API — poll /new at intervals
**Feasibility:** ✅ Easy | **Dev time:** 1 week

#### 4. Content Theft Radar
**What:** Continuously scan NSFW subreddits for perceptual hash matches against creator's uploaded content. Alert when someone reposts your content.
**Why unique:** This DOES NOT EXIST for NSFW Reddit content.
**Data source:** Reddit image/video URLs + pHash library
**Feasibility:** ✅ Medium | **Dev time:** 3-4 weeks | **Dependencies:** Media download pipeline

#### 5. Revenue Attribution by Subreddit
**What:** Track which subreddits actually drive OF subscriptions (via our click tracking + user-reported sub counts).
**Why unique:** The #1 question every creator has: "Which subs make me money?"
**Data source:** Click tracker + user input
**Feasibility:** ✅ Medium | **Dev time:** 2 weeks

### Tier 2: "Smart Operator" — Efficiency Multipliers

#### 6. Smart Repost Scheduler
**What:** Analyze which old posts performed well, and suggest when/where to repost them for maximum impact. Account for subreddit repost rules and cooldown periods.
**Why unique:** Reposting is standard practice, but nobody automates the optimization.
**Data source:** Historical post performance + subreddit rules
**Feasibility:** ✅ Easy | **Dev time:** 1 week

#### 7. Account "Clone" Analytics
**What:** When onboarding a new Reddit account, analyze successful accounts in the same niche and generate a "growth playbook" — which subs to target, in what order, with what karma thresholds.
**Why unique:** New account strategy based on data, not guesswork.
**Data source:** Historical analysis of successful accounts
**Feasibility:** ✅ Medium | **Dev time:** 2-3 weeks

#### 8. Engagement Quality Scorer
**What:** Not all comments are equal. "omg so hot" = low quality. "just subscribed to your OF" = conversion signal. NLP-classify comments to detect conversion intent.
**Why unique:** Nobody analyzes COMMENT QUALITY as a conversion signal.
**Data source:** Reddit API + NLP/LLM classification
**Feasibility:** ✅ Medium | **Dev time:** 2 weeks

#### 9. Ban Wave Detector
**What:** Monitor removal rates across multiple accounts and subreddits. If sudden spike in removals → "ban wave in progress, pause posting"
**Why unique:** Early warning system that gets better with more users (network effect)
**Data source:** Aggregated removal data across all RedditPulse users
**Feasibility:** ✅ Easy | **Dev time:** 1 week | **Dependencies:** Critical mass of users

#### 10. Subreddit "Weather" Report
**What:** Daily/weekly report per subreddit: mod activity level, removal rate changes, traffic changes, rule changes, new mods added.
**Why unique:** Think of it as a "conditions report" before you post.
**Data source:** Reddit API + historical snapshots
**Feasibility:** ✅ Easy | **Dev time:** 1 week

### Tier 3: "Agency Gold" — Premium B2B Features

#### 11. White-Label Client Reports
**What:** Auto-generated PDF reports with custom branding. "Here's what we did for your account this month." Charts, metrics, recommendations.
**Why unique:** Agencies can charge MORE by showing professional reports.
**Data source:** All internal data
**Feasibility:** ✅ Medium | **Dev time:** 2-3 weeks

#### 12. Multi-Creator Benchmark Dashboard
**What:** Compare performance across all managed creators. "Creator A's content gets 3x more engagement than Creator B in the same subs."
**Why unique:** Agencies manage many creators but can't compare objectively.
**Data source:** Internal data across accounts
**Feasibility:** ✅ Easy | **Dev time:** 1 week

#### 13. Competitor Intelligence Suite
**What:** Track any public Reddit account's posting patterns, performance, and strategy. "Your competitor posts in these 15 subs you're not in, and gets 2x engagement in r/gonewild18."
**Why unique:** Actionable competitive intelligence.
**Data source:** Reddit API (public profiles)
**Feasibility:** ✅ Easy | **Dev time:** 1 week

#### 14. Team Activity Log
**What:** Track which team member posted what, when, from which account. Audit trail for agency operations.
**Why unique:** Essential for agency accountability but nobody offers it.
**Data source:** Internal tracking
**Feasibility:** ✅ Easy | **Dev time:** 1 week

#### 15. Automated Account Rotation Suggestions
**What:** When an account's health score drops, suggest which accounts to shift posting to. "Account X is at risk — shift r/gonewild posts to Account Y which has better standing there."
**Why unique:** Proactive risk management.
**Data source:** Account health scores + subreddit performance data
**Feasibility:** ✅ Medium | **Dev time:** 2 weeks

### Tier 4: "Data Nerds" — Advanced Analytics

#### 16. Upvote Source Analysis
**What:** By analyzing upvote timing patterns, estimate what % of upvotes come from feed vs. direct visit vs. cross-subreddit traffic.
**Why unique:** Tells you if your upvotes are "organic discovery" vs "your followers"
**Data source:** Upvote velocity curves + statistical modeling
**Feasibility:** ✅ Hard | **Dev time:** 3-4 weeks

#### 17. Content Half-Life Calculator
**What:** For each subreddit, calculate how long a post stays visible/relevant. "In r/gonewild, posts hit peak engagement at 2 hours and are essentially dead by 8 hours."
**Why unique:** Tells you when to repost and how to time cross-posts
**Data source:** Historical score velocity data
**Feasibility:** ✅ Easy | **Dev time:** 1 week

#### 18. Subreddit Network Map
**What:** Visual graph showing which subreddits share the most viewers (based on cross-poster analysis). Find hidden subreddits that share your audience.
**Why unique:** Beautiful, shareable visualization that's also actionable
**Data source:** Cross-poster analysis from Reddit API
**Feasibility:** ✅ Medium | **Dev time:** 2-3 weeks

#### 19. Predictive Post Score
**What:** Given a title, subreddit, and posting time, predict the likely score range using ML model trained on historical data.
**Why unique:** "Should I post this now or wait?" answered by data
**Data source:** Historical post data + ML model
**Feasibility:** ✅ Hard | **Dev time:** 4-6 weeks

#### 20. Seasonal/Event-Based Posting Calendar
**What:** Identify recurring patterns in subreddit engagement (holidays, events, seasonal trends). Generate a posting calendar.
**Why unique:** "Valentine's Day week increases engagement in r/lingerie by 40%"
**Data source:** Historical engagement data with time correlations
**Feasibility:** ✅ Medium | **Dev time:** 2 weeks

### Tier 5: "Network Effect" — Better With More Users

#### 21. Anonymous Benchmark Data
**What:** "Users in your tier (5 accounts, NSFW niche) average X karma/week and Y% removal rate. You're in the Xth percentile."
**Why unique:** Only possible with aggregated user data. Creates lock-in.
**Data source:** Anonymized aggregate from all RedditPulse users
**Feasibility:** ✅ Easy (once you have users) | **Dev time:** 1 week

#### 22. Subreddit Requirement Database (Crowd-Sourced)
**What:** Users report actual posting requirements they discover (karma thresholds, age requirements). We verify and compile.
**Why unique:** The most accurate requirement database possible — empirically tested by real users
**Data source:** User reports + our own testing
**Feasibility:** ✅ Easy | **Dev time:** 1 week | **Dependencies:** User base

#### 23. "Trending Before Reddit" — Emerging Content Detection
**What:** Detect content/tags/niches gaining traction on RedGIFs before they blow up on Reddit. Alert creators to jump on trends early.
**Why unique:** Predictive trend detection using RedGIFs trending data
**Data source:** RedGIFs trending API + tag analysis
**Feasibility:** ✅ Medium | **Dev time:** 2 weeks

#### 24. Creator Marketplace (Phase 4+)
**What:** Connect creators who want to cross-promote. "You both post in similar subs — consider a shoutout exchange."
**Why unique:** Network effect moat. Community feature that locks users in.
**Data source:** User profiles + posting overlap analysis
**Feasibility:** ✅ Medium | **Dev time:** 3-4 weeks

#### 25. API for Agencies
**What:** REST API so agencies can build custom dashboards, integrate with their own tools, automate workflows.
**Why unique:** Differentiator for enterprise/agency tier
**Data source:** All internal data
**Feasibility:** ✅ Easy | **Dev time:** 2 weeks

### Bonus: Features That Create FOMO

#### 26. Public "Top Subreddits" Leaderboard
**What:** SEO honey pot. Monthly ranking of top-performing NSFW subreddits by engagement, growth, etc.
**Why unique:** Free content that drives organic traffic
**Feasibility:** ✅ Easy | **Dev time:** 3 days

#### 27. "Your Account Age" Widget
**What:** Embeddable badge showing Reddit account stats. Creators put it on their Linktree/AllMyLinks.
**Why unique:** Viral distribution — every badge is a link back to RedditPulse
**Feasibility:** ✅ Easy | **Dev time:** 2 days

#### 28. Removal Recovery Assistant
**What:** When a post is removed, instantly suggest: why it was likely removed, which rule was violated, whether to appeal, and alternative subs to repost.
**Why unique:** Turns a negative event into an actionable recommendation
**Feasibility:** ✅ Medium | **Dev time:** 2 weeks

---

## 8. Crypto Payment Research <a name="8-crypto-payments"></a>

### NOWPayments.io — RECOMMENDED for MVP

| Feature | Details |
|---------|---------|
| **Fees** | 0.5% per transaction (mono-currency), 1% with conversion |
| **Subscription support** | ✅ Yes — two modes: auto-invoice email, or API-driven |
| **Supported coins** | 300+ including BTC, ETH, USDT, USDC, XMR |
| **Setup complexity** | Low — REST API, hosted payment pages, plugins for WooCommerce/WordPress |
| **KYC required** | For merchant account: basic business verification |
| **Recurring billing** | Customer receives email invoice at each billing period, pays manually |
| **Average transaction time** | Under 5 minutes for most coins |
| **Payouts** | Auto-convert to stablecoin or BTC |
| **Documentation** | Good — REST API with webhooks for payment confirmation |

**NOWPayments Subscription Flow:**
1. Create subscription plan (e.g., "Creator Plan - $49/mo")
2. Customer subscribes → NOWPayments sends invoice email monthly
3. Customer pays via crypto → webhook fires → we activate/maintain subscription
4. If payment missed → webhook fires → we deactivate

**Limitations:**
- Recurring payments are NOT automatic like Stripe — customer must actively pay each invoice
- This means higher churn risk (customer forgets to pay)
- Mitigation: Send reminder emails/Telegram alerts before subscription expires

### BTCPay Server — ALTERNATIVE (Self-Hosted)

| Feature | Details |
|---------|---------|
| **Fees** | 0% (self-hosted, no middleman) |
| **Setup complexity** | HIGH — requires VPS, Docker, Bitcoin full/pruned node, domain |
| **Subscription support** | ✅ Yes (since v2.3.0) — manual recurring + admin monetization |
| **Supported coins** | BTC, Lightning, + some altcoins via plugins |
| **KYC** | None (self-hosted) |
| **Maintenance** | Requires ongoing ops — node sync, updates, backups |

**BTCPay Subscription Flow (as of v2.3.0):**
- Admin enables subscriptions on their server
- Users pay monthly/yearly for access
- Manual renewal (user pays each period)
- No auto-debit (crypto doesn't support this)

**Recommendation:** BTCPay for Phase 2 (when MRR justifies the ops cost). NOWPayments for MVP.

### Stablecoin Payments (USDT/USDC)

**Best approach for SaaS recurring:**
- Accept USDT (Tron network — $0.10-1.00 fee) or USDC (Ethereum L2 — low fee)
- Stablecoins eliminate price volatility concern for both parties
- NOWPayments supports both natively
- Users in NSFW space are comfortable with crypto (many already use it for OF earnings)

### How Other NSFW SaaS Tools Handle Payments

| Tool | Payment Method | Notes |
|------|---------------|-------|
| **Social Rise** | Stripe | Somehow not flagged — positions as "social media tool" not "NSFW tool" |
| **Postpone** | Stripe | Same — positions as general Reddit tool |
| **Supercreator** | Stripe | OF management tool — hasn't been flagged yet |
| **FanCentro** | CCBill (adult processor) | Adult-specific payment processor |
| **Many NSFW tools** | Gumroad, Paxum, Epoch | Adult-friendly payment processors |

**Key insight:** Social Rise and Postpone use Stripe successfully because they position as "social media scheduling tools" not explicitly "NSFW promotion tools." RedditPulse could do the same — we're an "analytics tool for Reddit marketers" that happens to be useful for NSFW creators.

**Recommendation:**
1. **MVP:** NOWPayments (crypto — safe, no platform risk)
2. **Growth:** Add Stripe as secondary option (position as general analytics tool)
3. **If Stripe flags us:** Already have crypto fallback, add CCBill or Paxum
4. **Consider:** Running TWO payment flows — crypto for NSFW creators who want privacy, Stripe for SFW marketers who want convenience

---

## 9. Anti-Detection / Scaling Research <a name="9-scaling"></a>

### How Social Rise Handles Scale (25K+ Users)

Based on their website and technical analysis:

1. **OAuth API access** — they use Reddit's official OAuth API ("Every platform approved us to post on your behalf. We do it with the official APIs built by the platforms themselves.")
2. **9 million mobile IP rotation** — "We constantly rotate 9 million mobile IPs to keep your accounts safe. They appear exactly the same as if you accessed the site with mobile data."
3. **User-authorized OAuth tokens** — each user connects their OWN Reddit account via OAuth. This means Social Rise isn't using their own API apps for everything — they're using each USER's token.
4. **Rule validation** — they validate posts against known subreddit rules before submission

**The user-authorized model is key:** When users connect their own Reddit accounts, the API requests are authenticated as the USER, not as Social Rise. This:
- Distributes rate limits across all users
- Makes it look like normal user activity
- Doesn't require Social Rise to create hundreds of OAuth apps
- Each user's 100 req/min is used only for their own account

### Residential Proxy Costs (For Scraping Fallback)

| Provider | Price per GB | Notes |
|----------|-------------|-------|
| **Evomi** | $0.49/GB | Cheapest found |
| **DataImpulse** | $1.00/GB | Good balance |
| **IPRoyal** | $1.75/GB | Popular, reliable |
| **Decodo (Smartproxy)** | $2.20-5.50/GB | Depends on plan |
| **Oxylabs** | $8.00/GB | Enterprise |
| **Bright Data** | $6.60/GB | Premium |

**For Reddit scraping specifically:**
- Average Reddit page: ~50-100KB
- 100,000 page loads/day: ~5-10GB/day
- Monthly cost at $1/GB: $150-300/month
- At $0.49/GB: $75-150/month

**Mobile proxies (best for Reddit):**
- $50-100/month per port
- Unlimited bandwidth typically
- IP rotation built-in
- Best mimics real user behavior

### Reddit's Detection Methods

**How Reddit detects coordinated/automated activity:**

1. **Request patterns:** Too regular, too fast, no human-like pauses
2. **User-Agent analysis:** Default library UAs are flagged
3. **OAuth app behavior:** Many accounts using same app → suspicious
4. **IP clustering:** Many accounts from same IP/subnet
5. **Behavioral signals:** Accounts that ONLY post links, never comment, never upvote organically
6. **Content analysis:** Duplicate titles, same URLs, similar posting patterns
7. **Device fingerprinting:** TLS fingerprint, HTTP/2 settings, etc.

### Mitigation Strategies

1. **User-authorized OAuth model** — let users connect their own accounts (like Social Rise)
2. **Vary request timing** — add random delays (0.5-3s between requests)
3. **Realistic User-Agent rotation** — use real browser UAs
4. **IP rotation for scraping fallback** — residential/mobile proxies
5. **Intelligent caching** — don't re-request data that hasn't changed
6. **Rate limit respect** — always stay under 80% of limit
7. **Multiple OAuth apps** — spread across genuinely different accounts (but new approval process makes this harder)

### Recommended Architecture for Scale

```
Phase 1 (MVP, 0-100 users):
- 1-3 OAuth apps (pre-existing)
- Direct API calls with rate limiting
- No proxies needed

Phase 2 (100-500 users):
- User-authorized OAuth tokens (primary)
- 5-10 OAuth apps for background data collection
- Redis-based rate limiter
- Cache layer (Redis) with 15-60min TTL

Phase 3 (500-5000 users):
- All user-authorized tokens for user-specific data
- 20-50 OAuth apps for public data (subreddit scanning, etc.)
- Scraping fallback with residential proxies ($100-200/mo)
- Queue-based architecture (BullMQ)
- Multiple worker processes

Phase 4 (5000+ users):
- Full user-authorized model
- 100+ OAuth apps for shared data collection
- Mobile proxy pool ($200-500/mo)
- Distributed workers across multiple VPS
- Consider Reddit commercial API license
```

---

## 10. Legal / TOS Analysis <a name="10-legal"></a>

### Reddit Data API Terms — Key Clauses

**Section 3.2 (Restrictions) — THE CRITICAL ONE:**
> "You must not... sell, lease, or sublicense the Data APIs or access thereto or **derive revenues from the use or provision of the Data APIs, whether for direct commercial or monetary gain unless there is express written approval from Reddit**."

**This is a problem.** The TOS explicitly says you cannot make money from the API without Reddit's written approval.

**However, reality vs. TOS:**
- Social Rise ($22-30/mo, thousands of users) = actively commercial, using Reddit API
- GummySearch ($29-79/mo) = commercial, using Reddit API
- Postpone ($20-29/mo, 25K users) = commercial, using Reddit API
- Brand24 ($79-399/mo) = commercial, using Reddit API
- NONE of these have been shut down

**Interpretation:** Reddit's TOS is deliberately broad to give them power to shut down bad actors. In practice, they allow analytics and scheduling tools that provide value to the ecosystem. They've ONLY shut down tools that:
- Scrape at massive scale without OAuth (Pushshift)
- Build competing Reddit client apps (Apollo, RIF)
- Sell raw Reddit data to AI companies (violates new AI training rules)
- Fail to respond to Reddit's outreach

**Section 3.1 (Fees):**
> "Reddit reserves the right to charge fees for future use or access to the Data APIs."
> "If you are interested in using the Data APIs for commercial purposes... you will need to enter into a separate agreement with Reddit."

**Risk level for RedditPulse:** MEDIUM

### Responsible Builder Policy (Nov 2025)

**NEW requirement:** Must request and receive approval before creating new OAuth apps.

**Implications:**
- Cannot freely create dozens of OAuth apps
- Must justify use case in application
- Reddit is rejecting many applications
- EXISTING apps are grandfathered

**Mitigation:**
1. Use pre-existing OAuth apps (created before Nov 2025)
2. Apply with legitimate analytics tool description
3. Emphasize user-authorized model (users connect their own accounts)
4. Be transparent about being an analytics tool for Reddit marketers

### RedGIFs Terms of Service

**Key clause from Acceptable Use Policy:**
> "Unauthorized Commercial Use: Use RedGIFs for unauthorized commercial purposes, including... operation of third-party services... without RedGIFs' prior written authorization."

**Risk level:** MEDIUM
- We're reading public metadata, not downloading/redistributing content
- The TOS is broad enough to cover analytics
- RedGIFs has no known enforcement history against analytics tools
- They've focused enforcement on hotlinking/embedding (blocked in 2022)

### GDPR Implications

**What we collect:**
- Reddit usernames (pseudonymous, but can be linked to real identity)
- Post metadata (publicly available)
- Click tracking data (IP addresses if using our redirect links)

**GDPR analysis:**
- Reddit usernames ARE personal data under GDPR (can identify individuals)
- However, this is "manifestly made public" by the data subjects themselves
- We have legitimate interest basis for processing (providing analytics service)
- We must provide: data deletion rights, data export, privacy policy
- We must NOT: store data longer than necessary, share with third parties without consent

**Requirements:**
1. Clear privacy policy explaining what we collect and why
2. Data deletion endpoint (user can request all their data be removed)
3. Data export endpoint
4. Cookie consent for EU visitors (if using tracking on our site)
5. No need for explicit consent to process public Reddit data — legitimate interest applies

**Cost to be compliant:** ~$200-500 for lawyer-reviewed privacy policy + terms of service

### Precedent Analysis

| Tool | Status | Why |
|------|--------|-----|
| **Pushshift** | ❌ Killed | Massive data hoarding, unresponsive, violated explicit terms |
| **Apollo** | ❌ Killed | Third-party client, would cost $20M/yr under new pricing |
| **Reddit is Fun** | ❌ Killed | Same as Apollo |
| **Social Rise** | ✅ Alive | Uses official API, provides value to users, user-authorized model |
| **GummySearch** | ✅ Alive | Official API, legitimate market research tool |
| **Postpone** | ✅ Alive | Official API, scheduling tool, 25K+ users |
| **TrackReddit** | ✅ Alive | Keyword monitoring, been operating for years |
| **Redaccs** | ✅ Alive | Profile analysis, public data only |
| **Brand24** | ✅ Alive | Enterprise social listening |

**Pattern:** Tools that use the official API, don't impersonate clients, and provide genuine utility SURVIVE. Tools that mass-scrape, hoard data, or compete with Reddit's core product DIE.

**RedditPulse positioning:** We're an analytics tool that helps Reddit users understand their performance. We use the official API. We don't compete with Reddit. We help users be BETTER Reddit users (which Reddit wants). **Risk: LOW-MEDIUM.**

---

## 11. Feature Feasibility Matrix <a name="11-feasibility-matrix"></a>

### Core Features from MVP Plan

| Feature | Feasibility | Data Source | Dev Time | Dependencies | Risk |
|---------|------------|-------------|----------|-------------|------|
| **Account karma tracking** | ✅ Easy | Reddit API `/user/about` | 2 days | OAuth app | Low |
| **Post score tracking** | ✅ Easy | Reddit API `/user/submitted` | 2 days | OAuth app | Low |
| **Removal detection** | ✅ Easy | Reddit API `removed_by_category` field | 3 days | OAuth app | Low |
| **Removal classification** | ✅ Easy | Same field + heuristics | 2 days | Removal detection | Low |
| **Shadowban detection** | ✅ Easy | Profile 404 check + /new listing | 1 day | OAuth or no-auth | Low |
| **Posting time heatmaps** | ✅ Easy | Historical post timestamps | 2 days | Post tracking | Low |
| **Subreddit explorer** | ✅ Easy | Reddit API `/r/{sub}/about` + `/rules` | 1 week | Initial scrape | Low |
| **Account health score** | ✅ Medium | Composite of all signals | 1 week | Multiple data streams | Low |
| **Multi-account dashboard** | ✅ Easy | UI/UX work + data aggregation | 1 week | Account tracking | Low |
| **Email/Telegram alerts** | ✅ Easy | Resend + Telegram Bot API | 3 days | Alert triggers | Low |
| **Free account scan** | ✅ Easy | Reddit API one-shot | 2 days | OAuth app | Low |
| **Percentile ranking** | ✅ Medium | Requires aggregated data | 2 weeks | Large dataset | Medium |
| **Custom "Reddit Score"** | ✅ Medium | Proprietary algorithm | 1 week | Multiple signals | Low |

### Advanced Features

| Feature | Feasibility | Data Source | Dev Time | Dependencies | Risk |
|---------|------------|-------------|----------|-------------|------|
| **RedGIFs view tracking** | ✅ Easy | RedGIFs API | 1 week | Temp auth tokens | Medium (TOS) |
| **RedGIFs view velocity** | ✅ Easy | Polling views over time | 3 days | View tracking | Medium (TOS) |
| **Click tracking (redirect links)** | ✅ Easy | Our own server | 3 days | Domain + redirect service | Low |
| **Conversion funnel** | ✅ Medium | Clicks + user-reported subs | 2 weeks | Click tracking + UI | Low |
| **Content fingerprinting (images)** | ✅ Medium | imagehash library | 2 weeks | Media download pipeline | Low |
| **Content fingerprinting (video)** | ✅ Hard | videohash + download | 3-4 weeks | Bandwidth + storage | Medium |
| **Content theft alerts** | ✅ Hard | Fingerprinting + scanning pipeline | 4-6 weeks | Fingerprinting + scale | Medium |
| **Subreddit requirement extraction** | ✅ Medium | Rules API + NLP/LLM | 2 weeks | LLM API costs | Low |
| **Rule change detection** | ✅ Easy | Sidebar diff over time | 3 days | Subreddit snapshots | Low |
| **Mod sleep schedule** | ✅ Medium | Removal timestamp analysis | 2-3 weeks | Large removal dataset | Low |
| **Ban wave detector** | ✅ Easy | Aggregate removal spikes | 1 week | Multiple users | Medium (needs users) |
| **Title optimization** | ✅ Medium | Historical data + LLM | 2 weeks | Large dataset | Low |
| **Predictive post score** | ✅ Hard | ML model | 4-6 weeks | Training data | Medium |
| **Subreddit network map** | ✅ Medium | Cross-poster analysis | 2-3 weeks | Graph visualization | Low |
| **White-label reports** | ✅ Easy | PDF generation library | 2 weeks | All data in place | Low |
| **API for agencies** | ✅ Easy | REST endpoints | 2 weeks | All features stable | Low |

### Verdict: NOT Possible / Not Worth It

| Feature | Why Not |
|---------|---------|
| Linktree click data pull | No API exists, not even for scraping |
| AllMyLinks click data pull | No API exists |
| Reddit post view counts | Reddit doesn't expose this reliably |
| AutoMod config extraction | Mod-only access, not available via API |
| Karma breakdown by subreddit | Not available via API, requires crawling all posts |
| Actual OF subscription attribution | OF has no referral tracking API |
| Real-time vote manipulation detection | Would require Reddit internal data |

---

## Research Appendix: Raw Notes

### Reddit API Key Endpoints Reference

```
# User endpoints
GET /user/{username}/about.json     — profile data
GET /user/{username}/submitted.json — posts (max 100/page, 1000 total)
GET /user/{username}/comments.json  — comments
GET /user/{username}/trophies.json  — awards/trophies

# Post endpoints
GET /api/info?id=t3_{id}           — single post info
GET /by_id/{fullname}              — post by full name
GET /comments/{post_id}            — post + comments

# Subreddit endpoints
GET /r/{sub}/about.json            — sub info
GET /r/{sub}/about/rules.json      — rules
GET /r/{sub}/about/sidebar          — sidebar text (old reddit)
GET /r/{sub}/wiki/index             — wiki pages
GET /r/{sub}/hot.json              — hot posts
GET /r/{sub}/new.json              — new posts
GET /r/{sub}/rising.json           — rising posts
GET /r/{sub}/top.json              — top posts (with time filter)

# Search
GET /r/{sub}/search.json?q=...     — search within sub
GET /search.json?q=...             — global search

# Listing limits: max 100 items per page, max 1000 items total via pagination
```

### RedGIFs API Key Endpoints Reference

```
# Auth (required for all endpoints)
POST /v2/auth/temporary             — get temp bearer token

# GIF/content endpoints
GET /v2/gifs/{id}                   — single GIF: views, likes, tags, creator, urls
GET /v2/gifs/trending               — trending GIFs

# User endpoints
GET /v2/users/{username}            — user profile
GET /v2/users/{username}/search     — user's content (paginated)

# Search
GET /v2/search?query={text}         — search by text
GET /v2/search?tags={tag}           — search by tag

# Tags
GET /v2/tags                        — all tags
GET /v2/tags/trending               — trending tags
GET /v2/tags/suggestions?query=...  — tag suggestions

# Creators
GET /v2/creators/search             — browse creators
```

### NOWPayments Integration Flow

```
1. Merchant creates account at nowpayments.io
2. Get API key from dashboard
3. Create subscription plan:
   POST /v1/subscriptions
   { "name": "Creator Plan", "amount": 49, "currency": "USD", "interval": "monthly" }

4. Customer subscribes:
   POST /v1/subscriptions/{plan_id}/subscribe
   { "customer_email": "...", "pay_currency": "usdt" }

5. NOWPayments emails invoice to customer monthly
6. Customer pays → webhook fires:
   POST /your-webhook-url
   { "subscription_id": "...", "status": "active", "payment_id": "..." }

7. We update user's subscription status in our DB

Webhook events:
- payment_created — invoice created
- payment_pending — customer initiated payment
- payment_confirming — blockchain confirmation in progress
- payment_confirmed — payment confirmed
- payment_finished — payment complete
- payment_failed — payment failed
- payment_expired — invoice expired (customer didn't pay)
```

### Residential Proxy Quick Reference

For Reddit-specific scraping fallback:
- **Budget option:** Evomi @ $0.49/GB → ~$50-100/mo for moderate scraping
- **Reliable option:** IPRoyal @ $1.75/GB → ~$175-350/mo
- **Mobile proxy:** $50-100/port/month → best for Reddit (matches real user behavior)
- **Social Rise approach:** 9M mobile IPs → likely using a large mobile proxy provider or building their own network

---

## Key Strategic Takeaways

1. **Reddit's Responsible Builder Policy (Nov 2025) is the #1 risk.** Must plan around it — user-authorized OAuth model is the safest path.

2. **RedGIFs integration is a massive differentiator.** Nobody combines Reddit + RedGIFs analytics. View data is freely available via API.

3. **Stripe IS viable** if positioned correctly. Social Rise and Postpone prove NSFW-adjacent tools can use Stripe. Have crypto as backup.

4. **The user-authorized OAuth model solves most scaling problems.** Users connect their own accounts, their tokens handle their requests, we don't need hundreds of our own apps.

5. **Content fingerprinting is feasible but a Phase 2-3 feature.** Start with analytics, add theft detection as a premium differentiator later.

6. **No competitor combines all these data sources.** Reddit API + RedGIFs API + click tracking + aggregated intelligence = unique positioning.

7. **The free subreddit explorer is the growth engine.** SEO-friendly, high-value, shareable. Build this first.

8. **NSFW API access is NOT restricted for analytics tools.** Only third-party Reddit client apps lost NSFW access.

9. **Legal risk is manageable.** All major competitors operate without issues. Use official API, respect rate limits, provide value.

10. **Crypto-first payments dodge NSFW payment issues entirely** while Stripe remains viable as a secondary option.

---

*Research compiled: 2026-02-06*
*Sources: Reddit official documentation, r/redditdev, RedGIFs docs, NOWPayments docs, BTCPay docs, community analysis, competitor websites*
