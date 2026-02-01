# Mass Posting / Phone Farm Research

> **TL;DR:** 1 Account = 1 Isolated Device + 1 Static Residential IP. Physical phones (your setup) = 92%+ survival. Cloud phones (GeeLark) = cheaper to scale. App cloners = 20% survival (avoid).

**Updated:** 2026-01-31

---

## The Core Problem

TikTok/IG detect "bot farms" through 4 layers:

1. **Hardware** — IMEI, MAC address, sensor data
2. **Network** — IP type (datacenter = ban), DNS leaks
3. **SIM/Carrier** — ICCID, carrier mismatch with IP region
4. **Behavior** — Simultaneous actions, copy-paste content

---

## Golden Rule

**1 Account = 1 Isolated Cloud Device + 1 Static Residential IP**

---

## Your Setup (30 Physical Phones)

**Hardware:**
- Real SIM cards (not eSIM)
- Non-jailbroken, non-rooted phones
- No proxy needed (real cellular IPs)

**Account Distribution:**
- 3-5 Instagram accounts per phone
- Each account = unique IP (cellular rotation)

**Why this works:**
- Real device fingerprints
- Real carrier IPs
- No VPN/proxy detection
- Mimics real user behavior
- Zero emulator flags

**Trade-offs:**
- Higher upfront cost (~$100/phone)
- Physical maintenance required
- But: Lower ban rate, longer account lifespan

---

## Risk Assessment

**App Cloners / Dual Space** — EXTREME risk
Shares OS kernel, MAC, hardware ID. All accounts seen as 1 device.
Survival: ~20%

**PC Emulators (BlueStacks)** — HIGH risk
Exposes x86 CPU, lacks sensor data.

**Physical Phone Farm** — LOW risk
Safe but expensive, maintenance required.

**Cloud Phone (GeeLark)** — MINIMAL risk
Independent Android, unique hardware IDs.
Survival: ~92%

---

## Tools

### Cloud Phones
- **GeeLark** — geelark.com (popular, scalable)
- **Moimobi** — moimobi.com (ARM servers)
- **Gologin** — Multi-account browser
- **Multilogin** — Anti-detect browser

### Proxy Services (Static Residential)
- **BrightData** — Premium
- **Smartproxy** — Budget
- **Oxylabs** — Enterprise

### Content Sanitization (Unique MD5)
Must modify each video:
- Add 1-pixel transparent filter
- Change brightness by 1%
- Cut 0.5 seconds from end
- Flip horizontally
- Speed up by 1.05x
- Add unique sticker/frame

---

## 7-Day Warm-Up Blueprint

**DO NOT post immediately after creating account!**

**Day 1-2:** Just scroll, watch videos, like naturally
**Day 3-4:** Follow some accounts, engage with comments
**Day 5-6:** Post first content (low-stakes test)
**Day 7+:** Begin regular posting schedule

---

## Cost Comparison

### Physical Phones (30 devices)
- Phones: $100-150 each = ~$3,500 upfront
- SIMs: $10-20/mo each = ~$450/mo
- Maintenance: Battery, cables, charging stations

### Cloud Phones (30 devices)
- GeeLark: ~$5-10/device/mo = ~$200/mo
- Static Residential IP: ~$5-15/IP/mo = ~$200/mo
- **Total: ~$400/mo**

Cloud wins for scale and maintenance.

---

## Content Pipeline

1. **Generate variations**
   - Unique MD5 hash (brightness/cut/filter)
   - Unique caption
   - Different posting time

2. **Batch upload**
   - Later.com, Publer
   - Native TikTok scheduler
   - Custom automation

3. **Account rotation**
   - Spread across 10-20 accounts
   - Stagger posting times

---

## Recommended Stack

### Phase 1: Start Small (10 accounts)
- GeeLark 10 devices (~$100/mo)
- Static residential proxies (~$150/mo)
- Content sanitizer script
- 1 VA for warm-up/posting

### Phase 2: Scale (50 accounts)
- Upgrade GeeLark plan
- More proxies
- Automation scripts
- 2-3 VAs

### Phase 3: Matrix (100+ accounts)
- Full cloud phone matrix
- Automated content distribution
- Monitoring dashboard
- Multiple VAs or full automation

---

## Risks

1. **Platform changes** — TikTok updates detection constantly
2. **Payment linking** — Use virtual cards (Privacy.com)
3. **Content violations** — Bad content = ban regardless of isolation
4. **Diversification** — Don't put all eggs in TikTok

---

## Next Steps

- [ ] Test GeeLark with 5 accounts
- [ ] Get static residential proxies
- [ ] Build content sanitizer script
- [ ] Create warm-up SOP for VA
- [ ] Test posting automation
