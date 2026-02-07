# RedditPulse Features V2 — Deep Feature Expansion

## Context
Petar brain dump 2026-02-07. Full workflow understanding:
- Upload to RedGIFs → post RedGIFs link on Reddit → profile has SharingSocials link → OF
- 1 SharingSocials link per Reddit account
- VA workflow: inventory RedGIFs → segment → auto-generate posting schedule → VA writes titles + clicks post
- Subreddit discovery is manual (browsing + checking competitor profiles)

## Feature Priority (by impact)

### 🔥 P0: Killer Differentiators

**1. Mod Network Detection**
- Scrape mod lists for all NSFW subs
- Build graph: mod → [sub1, sub2, sub3...]
- Show: "These 5 subs share the same mod — use ONE account for all"
- Alert: "You're using 2 different accounts in subs modded by u/sameperson — ban risk!"
- Data: Reddit API `GET /r/{sub}/about/moderators` (public endpoint)
- This is HUGE for ban prevention

**2. Subreddit Rule Parser**
- Scrape sidebar/rules for each sub
- Extract: verification required (y/n), title format requirements, link restrictions, karma minimums
- Show per-sub: "Requires verification ✓", "Must include [F] in title", "No links in comments"
- AI-powered rule parsing (LLM reads rules, extracts structured data)

**3. Per-Sub Title Recommendations**
- Analyze top posts in each sub (titles that get most upvotes)
- Generate title templates per sub
- "r/gonewild top titles use: age in brackets, question format, teasing language"
- VA can one-click accept suggested title

### 🎯 P1: Core Analytics

**4. Click Tracking by Day (SharingSocials)**
- Probe API for time-series endpoint
- Build daily snapshot system: poll API every 24h, store deltas
- Show: "nolagouren: +847 clicks today, +1,200 yesterday"
- Correlate with posting activity
- Chart: clicks/day overlaid with posts/day

**5. Post → Click Attribution (Estimated)**
- Can't get exact per-post attribution (link is on profile)
- But: "You posted 3 times yesterday, got +1,200 clicks"
- Show daily correlation: posts made vs clicks received
- Highlight best days: "Thursdays average 40% more clicks"

**6. RedGIFs Analytics**
- Per-GIF: views, likes, view/like ratio
- Tag performance: which content categories get most views
- Best posting times
- RedGIFs inventory view (matches their Google Sheets workflow)

### 📊 P2: Intelligence Layer

**7. Subreddit Tags (Differentiator)**
- Content type: cosplay, amateur, fitness, asian, latina, redhead, etc.
- Rules: no-watermark, verification-required, link-in-bio-ok, self-promo-ok
- Quality: mod-strictness (1-5), ban-risk (low/med/high)
- Strategy: good-for-new-accounts, high-karma-required, fast-growth
- AI-categorized from sub descriptions + rules + post analysis

**8. Competitor Intelligence**
- Input a Reddit username → see all subs they post in
- "u/competitor posts in these 15 subs you're not in yet"
- Discover new subs by analyzing successful accounts

**9. Content Planner Integration**
- Import/view their Google Sheets content plan
- Or build native: RedGIFs inventory → segment → schedule
- Auto-assign which link goes to which sub on which day
- Title suggestions per assignment

### 🔮 P3: Advanced

**10. Ban Wave Detection**
- Track account health across all accounts
- Detect patterns: "3 accounts got suspended in subs modded by X"
- Early warning: "This sub just banned 5 accounts in 24h — avoid posting"

**11. Posting Heatmap + Optimizer**
- Best times to post per subreddit (from historical upvote data)
- "r/gonewild peaks at 8pm EST on Thursdays"

**12. Revenue Attribution**
- Once we know conversion rate: clicks → OF subs
- Show estimated revenue per subreddit, per account
- "r/collegesluts generated ~$X this month"

## Technical Approach

### Mod Network Detection
```
For each sub in our 29K+ public subs:
  GET /r/{sub}/about/moderators (public, no auth needed)
  Store: {sub, moderators: [username, ...]}
  
Build index: mod_username → [sub1, sub2, ...]
Alert when user's accounts overlap in same mod's subs
```

### Rule Parser
```
For each sub:
  GET /r/{sub}/about/rules
  GET /r/{sub}/wiki/rules (if exists)
  Feed to LLM: "Extract: verification_required, title_format, link_policy, karma_minimum"
  Store structured data
```

### Daily Click Snapshots
```
Every 24h:
  GET /api/v1/links (all links)
  Store: {date, link_id, clicks, uniqueClicks}
  Delta = today - yesterday
```

## What to Build First
1. Mod network scraper + UI (P0 — unique, defensible)
2. Rule parser + display (P0 — saves hours of manual checking)
3. Daily click snapshots (P1 — foundation for all analytics)
4. Subreddit tags AI (P2 — differentiator for picker)
5. Title recommendations (P0 — direct VA workflow improvement)
