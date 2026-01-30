# TOOLS.md - Local Notes

Skills define *how* tools work. This file is for *your* specifics — the stuff that's unique to your setup.

## X/Twitter (bird CLI)

**Account:** @clawdbotpero
**Auth:** ENV vars AUTH_TOKEN + CT0 (set in ~/.bashrc)

When using bird CLI, always prefix with:
```bash
AUTH_TOKEN="5cbf11a9b8649c06f4b150c42ce71912332a8a1c" CT0="40eb14bec846e96617d37972e002c195035110a00d9781120cb92f4d7121a4b2824f024cdbe2d063f71eb15126d8312b96b54723d2ee4c79f59ae1be825863c9dedfe9780ac0052995f36e6276eb0f73" bird <command>
```

**Watch list accounts:**
- @AnthropicAI
- @steipete (bird author)
- @mattprd (moltbook creator)
- @alexalbert__
- (add more as Petar sends)

**Daily scout:** 18:00 CET — search for Clawdbot tips, AI agent trends, business ideas

## Audio Transcription

**Model:** Whisper tiny (local, free)
**Language:** Croatian (hr) default
**Speed:** ~5 sec for short clips

## Why Separate?

Skills are shared. Your setup is yours. Keeping them apart means you can update skills without losing your notes, and share skills without leaking your infrastructure.

## Multi-Phone Control

**QtScrcpy:** https://github.com/barry-ran/QtScrcpy
- GUI for scrcpy, handles multiple phones
- Shows all connected devices, launch/control simultaneously
- VA can use via Rustdesk

**Setup:**
1. Install QtScrcpy
2. Enable USB debugging on all phones
3. Good data cables + powered USB hub
4. Connect phones → they appear in QtScrcpy list

---

Add whatever helps you do your job. This is your cheat sheet.
