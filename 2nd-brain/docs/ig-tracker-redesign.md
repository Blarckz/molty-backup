# IG Tracker Redesign Plan

**Created:** 2026-02-02
**Status:** In Progress

## Goals

1. Track multiple model accounts for OF/marketing
2. Monitor follower & view growth over time
3. Find top performers (accounts & posts)
4. Content analytics - what works, when to post
5. Actionable insights at a glance

## Current Problems

- Data shows zeros → scraping broken or data not connected
- Fragmented pages → hard to find info
- No historical tracking → can't see trends
- No graphs/analytics

## Architecture

### Data Layer

```
SCRAPER (continuous, every 30 min)
├── Fetch account stats (followers, posts count)
├── Fetch recent posts with views/likes
├── Store historical snapshots
└── Calculate deltas (24h, 7d growth)

DATA STORAGE
├── /data/ig-tracker/accounts/{username}.json  → account history
├── /data/ig-tracker/posts/{post_id}.json      → post view tracking
└── /data/ig-tracker/daily/YYYY-MM-DD.json     → daily rollups
```

### Dashboard (ONE PAGE)

```
┌─────────────────────────────────────────────────────────────────┐
│ 📊 IG TRACKER                              [Refresh] [Settings] │
├─────────────────────────────────────────────────────────────────┤
│ SUMMARY: 19 accts | 8.3K followers | +234/24h | 1.2M views     │
├─────────────────────────────────────────────────────────────────┤
│ 🔥 TOP MOVERS: @model1 +500 | @model2 +340 | @model3 +220      │
├─────────────────────────────────────────────────────────────────┤
│ 📈 GROWTH CHART [7d] [30d]                                      │
│ ▁▂▃▄▅▆▇█                                                        │
├─────────────────────────────────────────────────────────────────┤
│ ACCOUNTS (sortable)                                             │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ @user  3.7K  +120/24h  │  45K views +2.3K  │  3.2% eng  ▁▂▃ │ │
│ │ └─ Top: 12K views │ [Posts] [Analytics]                     │ │
│ └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### Key Metrics Per Account Row

| Metric | Description |
|--------|-------------|
| Followers | Current count |
| Growth 24h | Change in last 24h (green/red) |
| Growth 7d | Change in last 7 days |
| Total Views | Sum of all tracked post views |
| Views 24h | View increase in last 24h |
| Engagement | Avg likes+comments / followers |
| Sparkline | 7-day mini chart |
| Top Post | Best performing recent post |

### Modals

- **Posts Modal**: Grid of posts with views, likes, thumbnails
- **Analytics Modal**: Charts for followers, views over time
- **Settings Modal**: Add/remove accounts, cookies

## Execution Phases

### Phase 1: Fix Data ✅ (Current)
- [ ] Debug scraper - why zeros?
- [ ] Set up continuous scraping (every 30 min)
- [ ] Verify data storage and retrieval
- [ ] Add historical tracking

### Phase 2: New Dashboard
- [ ] Dense single-page layout
- [ ] Summary cards with real data
- [ ] Account rows with all metrics inline
- [ ] Mini sparklines in rows

### Phase 3: Analytics
- [ ] Charts component (recharts)
- [ ] Follower growth over time
- [ ] Views per day
- [ ] Best posting times heatmap

### Phase 4: Polish
- [ ] Mobile responsive
- [ ] Loading/error states
- [ ] Auto-refresh (30s)

## Technical Notes

### Scraper Schedule
- Run every 30 minutes via cron
- Full scrape: all accounts + recent posts
- Quick scrape: just follower counts (every 10 min option)

### Data Retention
- Keep daily snapshots for 90 days
- Keep post view history for 30 days
- Aggregate older data to weekly/monthly

### API Endpoints
- GET /api/ig-tracker → main data + summary
- GET /api/ig-tracker/account/{username} → detailed account data
- GET /api/ig-tracker/posts/{username} → posts with views
- GET /api/ig-tracker/analytics/{username} → chart data
- POST /api/ig-tracker/manage → add/remove/scrape actions
