# Browser Relay Setup

*Night shift: 2026-01-30*

---

## Current Status

- **VPS:** prevps-10902 (91.99.223.156)
- **VNC:** Running on :1 (port 5901)
- **Browser:** Chromium 144 (snap) available
- **Clawdbot browser control:** Not working yet

---

## The Problem

Browser control server times out. VPS is headless — browser needs either:
1. VNC display (DISPLAY=:1) — already set up
2. Headless mode — cleaner for automation

---

## Options

### Option A: Headless Browser (Recommended for automation)
No VNC needed. Browser runs invisibly.

```bash
# Add to clawdbot config
clawdbot config set browser.headless true
clawdbot config set browser.noSandbox true  # needed for snap chromium
clawdbot gateway restart
```

### Option B: Use VNC Display
Browser visible via VNC. Good for debugging.

```bash
# Set DISPLAY before starting gateway
export DISPLAY=:1
clawdbot gateway restart
```

---

## Test Commands

```bash
# Check status
clawdbot browser --browser-profile clawd status

# Start browser
clawdbot browser --browser-profile clawd start

# Open a page
clawdbot browser --browser-profile clawd open https://example.com

# Take snapshot (what the agent sees)
clawdbot browser --browser-profile clawd snapshot
```

---

## For Agent Use

Once working, I can:
- `browser action=open targetUrl="https://site.com"` — open pages
- `browser action=snapshot` — see the page structure
- `browser action=act request={kind:"click", ref:"12"}` — click elements
- `browser action=act request={kind:"type", ref:"23", text:"hello"}` — type text

This enables automation without cookie/API hacking.

---

## Next Step

Need Petar to decide:
- [ ] Headless mode (set config + restart gateway)
- [ ] Or keep using VNC display

Then test with a simple site before trying complex auth flows.

---

*Blocked: needs gateway config change + restart*
