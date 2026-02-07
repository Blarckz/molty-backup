# SharingSocials API Reference

**Base URL:** `https://sharingsocials.com/api/v1`
**Auth:** `Authorization: Bearer <API_KEY>` or `X-API-Key: <API_KEY>`
**Key stored:** `~/.clawdbot/secrets/sharingsocials-api-key.txt`
**Rate limits:** 240 read/min, 30 write/min

## Endpoints

### GET /links
List all links with pagination and search.
- `?page=1` (default: 1)
- `?limit=10` (default: 10, max: 100)
- `?search=keyword` (optional)

Returns: clicks, uniqueClicks, landingPage details, genericLinks (OF tracking URLs), social links

### POST /links/bulk
Create multiple copies of a model's landing page (queued job).
```json
{
  "modelId": "model-id",
  "quantity": 10,
  "linkReplacements": {"original-url": "new-url"},
  "link": ["path1", "path2"],
  "campaignTagId": "tag-id"
}
```

### GET /links/[id]
Get single link by ID.

### DELETE /links/[id]
Delete link by ID.

### GET /tags
List campaign tags. `?search=keyword`

### GET /creators
List creators (models). `?search=keyword`

### GET /domains
List domains. `?type=landing` or `?type=direct`

## Current Data (as of 2026-02-07)
- 12 total links (2 pages)
- Top performer: nolagouren — 51,636 clicks, 30,904 unique
- mil-nola: 2,920 clicks, 1,719 unique
- bontennola: 594 clicks, 293 unique
- All links point to nola.xo OF tracking links (c25-c40)
- All use same "Nola" persona with same bio template

## Integration with RedditPulse
- Each SharingSocials link = one landing page used in Reddit bio/posts
- clicks + uniqueClicks = traffic from that Reddit account
- genericLinks contain OF tracking URLs = conversion funnel
- Correlate: Reddit account → SharingSocials link → clicks → OF sub
