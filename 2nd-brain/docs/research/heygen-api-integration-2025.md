# HeyGen API Integration Research
**Date:** 2026-01-31
**Goal:** Understand HeyGen API for potential Clawdbot integration

---

## API Overview

**Auth:** X-API-KEY header
**Base:** All HeyGen App users get Free Trial API access
**Paid tiers:** Pro, Scale, Enterprise

### Video Agent API (NEW!)
- Generate videos with a single prompt
- No web app required
- Docs: https://docs.heygen.com/reference/generate-video-agent

---

## Capabilities

1. **Video Generation** - Create avatar videos from text
2. **Video Translation** - Translate/dub existing videos
3. **Avatar Selection** - 300+ AI avatars
4. **Voice Cloning** - Use custom voices
5. **Templates** - Pre-built video formats

---

## Integration Options

### 1. Direct API (HTTP)
```python
import requests

headers = {"X-API-KEY": "your-api-key"}
response = requests.post(
    "https://api.heygen.com/v2/video/generate",
    headers=headers,
    json={...}
)
```

### 2. MCP (Composio)
```bash
npx @composio/cli add cursor --app heygen
```
- Works with Cursor, could adapt for Claude Code

### 3. n8n Workflow
- HTTP Request node
- Chain with other automations

### 4. Claude Code Skill
- HeyGen announced direct integration (Jan 30, 2026)
- "Install a skill. Describe what you want. Get a video."

---

## Pricing Notes

- Free Trial: Included with HeyGen App account
- API separate from App subscription
- Usage limits vary by tier

---

## Potential Use Cases for Petar

1. **Automated UGC ads** - Script → Avatar video
2. **Translation pipeline** - English → German dubbing
3. **Batch content** - Generate multiple videos from scripts
4. **Clawdbot integration** - Voice command → Video output

---

## Next Steps

1. [ ] Get HeyGen API key (from Petar's account or new trial)
2. [ ] Test Video Agent API with simple prompt
3. [ ] Build Clawdbot skill for HeyGen if viable
4. [ ] Compare with Arcads for UGC use case

---

*Status: Research complete, awaiting API key for testing*
