# Reddit Tracker — Product Research & Plan

**Created:** 2026-02-06
**Status:** In Progress
**Goal:** Build a comprehensive product plan for scaling Reddit Tracker to 1,000s–100,000s of users

---

## Feature Ideas (Petar's Brainstorm)

### Free Tier (1 free account check)
- **Account Profile:** Account age, first post date, follower count (if public)
- **Subreddit Banner Rates:** What subreddits pay for promotions, what the going rates are
- **Post Search:** Look up any specific post — read engagement, GIF links, comment count
- **Expected Revenue Estimate:** Based on subreddit, engagement, posting frequency — rough $/month estimate

### Core Analytics (Paid)
- **Best Posting Times:** Analyze when posts perform best per subreddit
- **Percentile Ranking:** "Examine 1000 accounts — what % are you?" — rank within subreddit
- **Per-Subreddit Breakdown:**
  - Upvotes per subreddit (daily)
  - Rank vs other posters in that subreddit
  - Engagement rate (comments / upvotes ratio)
- **Posting Frequency Analysis:** How many times they post, GIF link frequency
- **Unique Data:** Comment engagement rate, cross-subreddit performance comparison

### Long-Term Tracking (Paid — continuous monitoring)
- **Upvote Velocity:** How fast upvotes come in — 30min/1hr/4hr curves per post
- **Time-to-Click Decay:** When do clicks peak after posting? When do they die?
- **Custom "Reddit Score"** (proprietary): Comments-per-post ratio, engagement quality, branded metric (e.g. "RTS — Reddit Traction Score")
- **Trend lines:** Karma growth, posting frequency, engagement rate over weeks/months

### Link Tracking / Conversion Funnel (Paid)
- **Custom redirect links:** `redditpulse.io/go/abcdef` → logs click → forwards to their link tree
- **Click tracking per post:** Clicks/minute after posting, total click-through
- **Conversion tracking via OF tracking links:** OnlyFans has built-in tracking at `onlyfans.com/my/settings/tracking-links` — creates labeled referral links per source. Our redirect → OF tracking link → we get clicks AND they get native sub attribution.

### Link Service Partnerships (KEY STRATEGY)
- **Partnership targets:** Beacons.ai (most popular for OF), Solo.to (has click analytics, small team), Direct.me (advanced analytics), LinkGenie (geo data)
- **Value prop to them:** "We have X thousand Reddit users, integrate for distribution"
- **Value prop to us:** Click data completing the Reddit → link → OF funnel
- **Even without partnerships:** Custom redirect + OF tracking links solve 90% of attribution

### Multi-Account (Premium $50/mo)
- All of above for multiple accounts
- Comparative analytics across accounts
- Portfolio view

### RedGIFs Integration (UNIQUE — nobody does this)
- RedGIFs API is open: `api.redgifs.com/v2/gifs/{id}` — views, likes, tags, creator data, no auth needed
- Track view velocity per video over time
- Cross-reference: Reddit upvotes vs RedGIFs views = content quality vs title quality
- Content fingerprinting: hash videos, detect reposts/theft by other accounts
- Full funnel: Reddit post → RedGIFs views → bio link clicks → OF subs

### Intelligence Tools (UNIQUE)
- **Subreddit Saturation Index:** Posts/day vs upvote distribution — find undervalued subs
- **Mod Sleep Schedule:** Track removal timing → find safe posting windows
- **Ban Wave Detector:** Monitor mass removals across accounts → "don't post there today"
- **Account Network Detection:** Detect linked accounts (same patterns)
- **Content Type Performance:** GIF vs image vs video per sub, which RedGIFs tags win
- **Title Keyword Analysis:** Which words correlate with high scores per sub
- **Content Recycling Optimizer:** Suggest when/where to repost old high-performers
- **Competitor Tracking:** Analyze any public account's strategy
- **Engagement Quality Score:** Comment-to-upvote ratio (comments = higher conversion intent)

### Early Warning Systems (UNIQUE)
- **Shadowban Early Warning:** Detect signals 12-24h before full ban
- **Account Risk Heatmap:** Green/yellow/red per account based on multiple signals
- **Subreddit Rule Change Alerts:** Monitor sidebar/wiki text changes
- **Verification Status Tracker:** Which subs require it, which accounts have it

### Social Blade Model for Reddit (NETWORK EFFECT — HUGE)
- Aggregate data from ALL users' RedGIFs views + link clicks
- Calculate platform-wide conversion rates: views → link clicks → subs
- Show ranges like Social Blade does for YouTube: "Estimated monthly revenue: $800-$2,400"
- The more users we have, the more accurate our estimates get → **network effect moat**
- Per-subreddit conversion benchmarks: "r/gonewild averages 0.3% view-to-click, r/nsfw averages 0.5%"
- Forward RedGIFs views → estimated link clicks → estimated subs → estimated revenue

### Subreddit Mini-Leaderboard
- Per subreddit: scan top posters, show their avg views, projected revenue
- Don't need to scan thousands — just the top active posters
- "Top 10 performers in r/gonewild this month"
- Shows: avg RedGIFs views, estimated click-through, projected sub rate
- Great for free tier (drives traffic) AND paid tier (competitive intel)

### Product Model: Instant vs Long-Term
- **Instant (Free):** One-time snapshot — scan any account, see stats, score, subreddit breakdown
- **Long-Term (Paid):** Continuous tracking — velocity curves, trend lines, alerts, conversion funnel
- This is the natural upsell: free shows what you COULD track, paid tracks it over time

---

## Existing Codebase Analysis

### Scripts (at `2nd-brain/scripts/`)
| Script | What it does | Data source |
|--------|-------------|-------------|
| `reddit-karma-sync.js` | Tracks link/comment/total karma + account age | Reddit profile page |
| `reddit-upvote-sync.js` | Tracks post scores and upvotes | Reddit post pages |
| `reddit-removal-sync.js` | Checks live/removed_mod/removed_reddit/deleted/unknown | Reddit post pages |

### Current Architecture
- **Auth:** Browser cookies (`~/.clawdbot/secrets/reddit-cookies.json`) — NOT OAuth
- **Storage:** Google Sheets via service account (`sa.json`)
- **Account list:** Read from ACCOUNTS tab in Google Sheet
- **Post URLs:** Read from History tab in Google Sheet
- **Scaling problem:** Cookie-based scraping = personal tool, not scalable product

---

## API Strategy: Own Account Pool (NOT User OAuth)
- **Users NEVER connect their Reddit accounts** — too scary for 6-figure accounts
- Petar provides 50-100 Reddit accounts with cookies
- Run in AdsPower anti-detect browser + residential proxies
- Users just enter a username → we scan from our pool
- 100 accounts × 100 req/min = 10,000 req/min = ~4,000 tracked users
- This eliminates the #1 conversion barrier (trust)

## Payments
- **Crypto ONLY** — no Stripe, no traditional payment processors
- Avoids NSFW payment processor headaches entirely
- Options: NOWPayments.io (easy, supports subscriptions), CoinsPaid (white-label), Loop Crypto (recurring)
- NOWPayments looks simplest: free to set up, 0.5% fee, supports BTC/ETH/USDT/100+ coins, has subscription/recurring API

## Competitor Analysis

### Postpone.app (MAIN competitor)
- $20-29/mo, 25,000+ users, $500K+ ARR
- **Features:** Post scheduling, subreddit analysis, best time to post, flair analysis, auto-replies, auto-DM
- **Gap:** General social media tool, NOT focused on NSFW/OF creators, no account scanning, no revenue estimation
- Uses Reddit OAuth API legitimately

### Redaccs.com (Reddit Profile Analyzer)
- Free Reddit account analysis tool
- Shows: karma breakdown, karma growth chart, top posts/comments, subreddit participation, activity heatmap
- **Gap:** Generic, no NSFW focus, no monetization data, no long-term tracking, no conversion funnel

### Social Rise (postpone alternative)
- Cheaper Postpone clone, targets OF creators specifically
- 8,000 posts/mo plan
- **Gap:** Scheduling focused, not analytics/scanning focused

### RedX (what Petar mentioned)
- Appears to be a similar scanner tool
- **Gap according to Petar:** "They don't give you the real monetizable data"
- This is the key differentiator — our tool shows DATA THAT MAKES MONEY

### Brandwatch
- Enterprise ($$$), not targeting individual creators
- Irrelevant for our market

### Redaccs.com (Screenshots Analyzed)
What they show:
- Karma history chart, activity heatmap, top subreddits, posts/comments by sub
- Top words used, AI-generated "strengths/opportunities/marketing takeaways"
- Stats: karma, avg score, best posting time, controversiality 1/10

What they DON'T show (our edge):
- Zero monetization/revenue data
- No RedGIFs view counts (the REAL metric for NSFW)
- No removal detection
- No subreddit ROI analysis
- No account health/risk score
- No percentile ranking within subreddits
- No velocity/trend data (static only)
- No competitor comparison
- "Marketing Takeaways" are generic AI fluff, not data-driven recommendations

**Our free scan alone would crush their full analysis.**

### KEY INSIGHT: No one combines ALL of:
1. NSFW subreddit analytics
2. Account scanning with revenue estimates
3. Conversion funnel (Reddit → link tree → OF subs)
4. Crypto payments (NSFW-friendly)
5. Percentile ranking across subreddits

**This is an open lane.**

## Research Needed

### 1. Reddit API & TOS
- [ ] Official Reddit API rate limits (OAuth vs scraping)
- [ ] Reddit TOS on data collection / reselling
- [ ] What happened to third-party apps (2023 API pricing changes)
- [ ] What's allowed for analytics tools specifically
- [ ] NSFW content policies for API access

### 2. Scaling Architecture
- [ ] OAuth vs cookie auth at scale
- [ ] Rate limit management (1000s of users hitting Reddit)
- [ ] Proxy/rotation strategies
- [ ] Database (Sheets → Postgres/Supabase)
- [ ] Queue system for async data fetching
- [ ] Anti-blocking / fingerprinting protection

### 3. Monetization
- [ ] Free tier: 1 instant account scan (hook)
- [ ] Pro tier ($X/mo): Long-term tracking, velocity curves, best times, ranking
- [ ] Agency tier ($50/mo): Multi-account, portfolio view, conversion funnel
- [ ] Subreddit-level data as premium feature

---

## Attempts Log

| Time | What | Result |
|------|------|--------|
| 17:30 | Analyzed 3 existing scripts | ✅ Understood architecture |
| 18:00 | Mapped data flow | ✅ Identified cookie-auth scaling bottleneck |
| 23:30 | Captured Petar's feature brainstorm | ✅ Organized into tiers |
| 23:32 | Second brainstorm: velocity tracking, link integration, conversion funnel | ✅ Added long-term tracking tier |
| 23:33 | Third brainstorm: crypto payments, full account analysis, RedX competitor | ✅ Added payments + competitor research |
| 23:33 | Competitor research: Postpone, Redaccs, Social Rise, Brandwatch | ✅ Open lane identified |
