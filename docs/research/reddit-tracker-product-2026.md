# Reddit Tracker as a Product — Research Brief
**Date:** 2026-02-06

## Our Current Setup

**Scripts:**
- `reddit-karma-sync.js` — Scrapes karma data via cookies (logged-in session)
- `reddit-upvote-sync.js` — Tracks post scores via cookies
- `reddit-removal-sync.js` — Checks if posts were removed/deleted

**Method:** Cookie-based scraping (NOT Reddit API). Uses EditThisCookie export → fetch requests pretending to be a browser session.

**Storage:** Google Sheets via service account

**Problem for scaling:** This approach scrapes Reddit without API, which Reddit has been actively suing companies over (see below).

---

## Reddit API Tiers (Current)

| Tier | Rate Limit | Cost | Notes |
|------|-----------|------|-------|
| **Free (no auth)** | 10 req/min | Free | IP-based, useless for product |
| **Free (OAuth)** | 100 req/min | Free | Per client ID, non-commercial only |
| **Commercial** | Higher | $0.24/1K calls | Requires approval from Reddit |
| **Enterprise** | Custom | Custom | Direct deal with Reddit |

**Key constraint:** Free tier is explicitly **non-commercial**. The moment you charge users, you need the paid tier.

### Cost Math at Scale
- 1000 accounts × 4 checks/day = 4,000 API calls/day
- ~120K calls/month = **~$29/month** in API costs
- 10K accounts × 4 checks/day = **~$288/month**
- 100K accounts = **~$2,880/month**

Not terrible, but you need Reddit's approval first.

---

## ⚠️ Legal Risk: Reddit Is Suing Scrapers

**October 2025:** Reddit filed a major lawsuit against:
- **Perplexity AI** — for scraping Reddit content
- **SerpAPI** — data scraping company
- **Oxylabs** — proxy/scraping infrastructure
- **AWMProxy** — proxy service

Reddit's position is clear: **scraping without API = theft**. They're enforcing this legally.

### What's OK vs. Not OK

| Method | Legal? | Scalable? |
|--------|--------|-----------|
| Cookie scraping (our current) | ❌ TOS violation | ❌ Fragile, accounts get banned |
| Official API (free tier) | ✅ But non-commercial only | ⚠️ 100 req/min cap |
| Official API (paid) | ✅ Fully legal | ✅ With Reddit approval |
| Browser automation | ❌ TOS violation | ❌ Expensive, slow |

---

## Competitor Landscape

### Reddit-Specific Tools
| Product | Price | What It Does |
|---------|-------|--------------|
| **GummySearch** | $29-79/mo | Reddit audience research, keyword tracking, pain point discovery |
| **TrackReddit** | $15-30/mo | Keyword monitoring, mention alerts |
| **F5Bot** | Free | Simple keyword alerts via email |
| **Pulse for Reddit** | ~$20/mo | Thread monitoring, quick triage |

### Enterprise Social Listening (includes Reddit)
| Product | Price | Notes |
|---------|-------|-------|
| **Brandwatch** | $800+/mo | Full social listening suite |
| **Sprout Social** | $249+/mo | Recently added Reddit monitoring |
| **Brand24** | $79-399/mo | Mention tracking across platforms |
| **Meltwater** | Enterprise | Best listening accuracy |

### Key Gap in Market
Nobody is doing what we do: **per-account karma tracking, post removal detection, and upvote monitoring for Reddit marketing operations.** 

GummySearch = market research tool (finding audiences)
Our tracker = **operations tool** (managing multiple accounts, tracking ROI per post, detecting removals)

This is a different niche entirely.

---

## Product Viability Assessment

### Target Market
- Reddit marketers managing multiple accounts
- Agencies doing Reddit marketing for clients
- OF/adult industry using Reddit for traffic
- SaaS companies doing Reddit outreach
- Crypto/Web3 projects with Reddit presence

### What We'd Offer
1. **Multi-account karma tracking** — see all accounts in one dashboard
2. **Post performance** — upvotes, removal detection, which posts work
3. **Subreddit analytics** — best times, best subreddits per niche
4. **Health monitoring** — shadowban detection, account standing
5. **Alerts** — post removed, karma drop, shadowban detected

### MVP Feature Set
- Connect Reddit accounts via OAuth (user authorizes their own accounts)
- Dashboard showing karma, post scores, removal status
- Daily email report
- Shadowban checker
- Subreddit recommendation engine

---

## How to Do It Legally

### Option A: Official Reddit API (Recommended)
1. Register OAuth app at reddit.com/prefs/apps
2. Apply for commercial API access
3. Pay $0.24/1K calls
4. Each user authorizes their own accounts via OAuth
5. You never touch their passwords/cookies

**Pros:** Legal, scalable, Reddit-approved
**Cons:** Need Reddit's approval (they may reject if they see it enables "manipulation"), API costs scale with users

### Option B: User-Provided Tokens
1. Users generate their own Reddit API tokens
2. Your app uses their tokens to fetch their data
3. API calls count against their quota, not yours

**Pros:** Free API costs, each user stays within free tier
**Cons:** Friction (users must create Reddit apps), free tier is non-commercial

### Option C: Hybrid
1. Use official API for core features (karma, posts)
2. Users can optionally provide their own OAuth tokens for higher limits
3. Premium tier uses your commercial API access

---

## How to Protect Against Reddit Blocking

1. **Use official API only** — never scrape, never use cookies
2. **OAuth per user** — each user authorizes their own data access
3. **Rate limit respect** — implement proper backoff, respect headers
4. **Don't sell data** — sell the dashboard/analytics, not raw Reddit data
5. **User-Agent compliance** — proper identification in all requests
6. **No automation of posting** — only READ operations, never write
7. **Terms of Service compliance** — read and follow Reddit Data API Terms
8. **Caching** — cache aggressively to minimize API calls
9. **Don't store deleted content** — if a post is deleted, remove it

### Red Flags Reddit Watches For
- High-volume automated account creation
- Coordinated voting/posting
- Scraping without API
- Reselling raw Reddit data
- Tools that enable TOS violations (vote manipulation, etc.)

---

## Recommendation

**YES, this can be a product.** But:

1. **Switch from cookie scraping → official API immediately** for our own use
2. **Apply for commercial API access** — position it as "analytics tool for content creators"
3. **Frame it carefully** — "Reddit performance analytics" not "Reddit marketing automation"
4. **MVP cost:** API ~$30-300/mo depending on scale, hosting ~$20-50/mo
5. **Pricing:** $29-79/mo per user (competitive with GummySearch)
6. **Differentiation:** Account management + removal detection + ROI tracking (nobody does this)

### Biggest Risk
Reddit could deny commercial API access if they think the tool enables manipulation. Frame it as **analytics/monitoring** (like GummySearch), not **marketing automation**.
