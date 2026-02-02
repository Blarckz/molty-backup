# GeeLark Cloud Phone Research

**Purpose:** Evaluate GeeLark as alternative/supplement to physical phone farm  
**Created:** 2026-02-03  
**Status:** Research complete, ready for testing

---

## What is GeeLark?

GeeLark provides **real Android cloud phones** (not emulators). Each cloud phone has:
- Unique device fingerprint (IMEI, hardware IDs)
- Real Android environment (not browser-based)
- Can run actual apps (Instagram, TikTok, etc.)
- Resistant to anti-detect because it's a real phone in a datacenter

**Key difference vs emulators:** Emulators are often detected by apps. GeeLark runs actual Android on real hardware in the cloud.

---

## Pricing Breakdown

### Plans (Base Features)

| Plan | Price | Profiles | Free Minutes | Key Features |
|------|-------|----------|--------------|--------------|
| Free | $0 | 2 | 30 min | Basic, 1 seat |
| Base | $19/mo | 50-1000 | 60+ min | API, ADB, automation |
| Pro | $29/mo | 50-50000 | 60+ min | Batch creation, AI tools, Synchronizer |
| Custom | Contact | 10000+ | Custom | Everything |

### Usage Costs

**Pay-as-you-go:** $0.007/minute = $0.42/hour
- Daily cap: $1/phone = 142 minutes max

**Monthly rental:** $29.90/device/month (unlimited use)
- Android 14: +$5/month
- 360-day commitment: 30% off ($20.93/mo)
- 180-day commitment: 20% off
- 90-day commitment: 10% off

**Parallel sessions:** $39.90/parallel/month (run multiple phones simultaneously)

### Minute Packs

| Minutes | Price | Per Minute |
|---------|-------|------------|
| 2,000 | $14 | $0.007 |
| 5,000 | $35 | $0.007 |
| 10,000 | $70 | $0.007 |
| 20,000 | $133 | $0.00665 (-5%) |
| 50,000 | $315 | $0.0063 (-10%) |
| 100,000 | $630 | $0.0063 (-10%) |

---

## Cost Comparison: GeeLark vs Physical Phones

### Scenario: 5 Phones, 3 posts/day

**Physical phones:**
- Hardware: ~$100-200/phone one-time
- SIM cards: ~$10-20/month per line (or free with existing)
- Total monthly: ~$50-100 for SIMs (after hardware)

**GeeLark (pay-as-you-go):**
- Assume 30 min/phone/day for posting
- 5 phones × 30 min × 30 days = 4,500 min/month
- Cost: 4,500 × $0.007 = $31.50/month
- Plus Pro plan: $29/month
- **Total: ~$60/month**

**GeeLark (monthly rental):**
- 5 phones × $29.90 = $149.50/month
- Plus Pro plan: $29/month
- **Total: ~$180/month**

### Verdict

- **Small scale (1-5 phones):** Physical phones cheaper long-term
- **Quick testing:** GeeLark pay-as-you-go is great
- **Scaling fast:** GeeLark easier (no hardware)
- **Detection risk:** GeeLark cloud IPs may be flagged vs physical phones with real carrier SIMs

---

## Features Relevant to Your Use Case

### Good
- ✅ **RPA Automation** — Built-in TikTok/Instagram automation (warming, posting)
- ✅ **Synchronizer** — Control multiple phones simultaneously
- ✅ **Batch operations** — Create/manage many profiles at once
- ✅ **ADB support** — Can control via Android Debug Bridge
- ✅ **Team management** — Assign profiles to VA
- ✅ **No hardware hassle** — No cables, no USB hubs

### Concerns
- ⚠️ **Cloud IPs** — May be recognized by Instagram as datacenter
- ⚠️ **Cost adds up** — Heavy use = high bills
- ⚠️ **Network issues** — Some reviews mention slow response
- ⚠️ **Learning curve** — Different workflow from physical phones

---

## Setup Guide (For Tomorrow's Test)

### Step 1: Create Account
1. Go to https://app.geelark.com/#/register
2. Register with email
3. Free tier gives 2 profiles, 30 minutes

### Step 2: Create First Cloud Phone
1. Dashboard → Profiles → Create
2. Choose Android version (12 or 14)
3. Add proxy (residential proxy recommended for IG)
4. Create profile

### Step 3: Install Instagram
1. Start the cloud phone
2. Go to Applications tab
3. Install Instagram
4. Login with test account

### Step 4: Test Posting
1. Record a simple post flow
2. Use RPA to automate
3. Monitor for detection/issues

### Step 5: Compare to Physical
After 1 week, compare:
- Ban rate
- Engagement
- Ease of use
- Time spent

---

## Recommended Test Plan

**Week 1:**
- Day 1: Set up 2 GeeLark phones (free tier)
- Day 1-7: Post 1x/day from each
- Day 1-7: Run 5 physical phones in parallel
- Day 7: Compare ban rates, engagement

**Metrics to Track:**
- Bans/restrictions per platform (GeeLark vs physical)
- Time to post (efficiency)
- Engagement rates
- Total cost

**Decision point:**
- If GeeLark ban rate similar to physical → consider scaling with GeeLark
- If GeeLark ban rate higher → stick with physical

---

## Proxies

GeeLark REQUIRES proxies. Recommended:
- **Residential proxies** — Best for IG (mobile residential ideal)
- **Mobile proxies** — Even better, mimics real phone carrier
- Avoid datacenter proxies for social media

Proxy providers to consider:
- BrightData (expensive, reliable)
- Smartproxy
- IPRoyal (cheaper)
- SOAX

---

## Alternatives Mentioned

- **GoLogin** — Browser-based, not cloud phones (different use case)
- **Multilogin** — Similar to GoLogin
- **YunLark** — GeeLark competitor (less established)

---

## Conclusion

**GeeLark is worth testing because:**
1. No hardware needed
2. Built-in automation for TikTok/IG
3. Can scale quickly if it works
4. Pay-as-you-go for low-risk testing

**But don't abandon physical phones because:**
1. Real SIMs = better trust
2. Lower long-term cost at small scale
3. No IP reputation concerns

**Recommendation:** Run GeeLark as supplement, not replacement. Test 2 profiles for 1 week, compare to physical phones, then decide.

---

*Questions for Petar:*
- Do you have residential/mobile proxies available?
- Which IG accounts should we test on GeeLark (sacrificial ones)?
