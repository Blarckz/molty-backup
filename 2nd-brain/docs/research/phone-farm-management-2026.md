# Phone Farm Management (2026)

> **TL;DR:** For 30-phone operation, use QtScrcpy for visual control + ADB scripts for bulk ops. Consider GeeLark for scaling. Proxy rotation + device fingerprint management = critical for avoiding bans.

**Updated:** 2026-01-31

---

## Physical vs Cloud

**Physical (Your Current Setup)**
- Already invested, cheaper long-term
- ~$70-170/month ongoing (proxies + electricity)
- More control, harder to scale

**Cloud (GeeLark)**
- $29/mo for 10 phones, $99/mo for 50
- Built-in anti-detect
- Runs 24/7 even when PC off
- Better for scaling/testing

---

## Physical Farm Hardware

**Devices**
- Budget Android: Moto E, Samsung A, Xiaomi Redmi
- Min specs: 2GB RAM, Android 5.0+
- Refurbished bulk: ~$30-50/device

**Infrastructure**
- USB charging hubs (10+ ports)
- Cooling: USB fans, aluminum stands, airflow spacing
- USB 3.0 hub for ADB
- Good WiFi or mobile proxies

---

## Automation Stack

### QtScrcpy (Visual Control)
Already in your TOOLS.md. GUI for scrcpy, handles multiple phones. VA can use via Rustdesk.

### ADB Commands

**List devices:**
```
adb devices
```

**Execute on all devices:**
```
for device in $(adb devices | grep device$ | cut -f1); do
  adb -s $device shell pm clear com.instagram.android
done
```

**Install app on all:**
```
for device in $(adb devices | grep device$ | cut -f1); do
  adb -s $device install app.apk
done
```

**Reboot all:**
```
for device in $(adb devices | grep device$ | cut -f1); do
  adb -s $device reboot
done
```

### Tasker (On-Device) — $3.99

Auto-restart crashed apps, clear cache on schedule, temperature monitoring.

Example profile:
- Event: App Closed [Instagram]
- Task: Wait 10 sec → Launch Instagram

---

## Anti-Detection

### IP Management

**Rotating Mobile Proxies** (Best for IG)
- Providers: IPRoyal, Bright Data, Smartproxy
- ~$2-5 per GB
- Mimics real mobile traffic

**Residential Proxies**
- Static for consistent identity
- ~$10-15 per IP/month

**Proxy Rules:**
- 1 proxy per 3-5 accounts max
- Same proxy for same "persona"
- Rotate based on posting activity

### Device Fingerprinting

**What platforms check:**
- IMEI, MAC address, Android ID
- Device model, OS version
- Screen resolution, timezone
- Installed apps, usage patterns

**Mitigation:**
- Factory reset between account sets
- Different Google accounts per device
- Vary device models across farm
- Stagger activity patterns

---

## Recommended Setup (30 Phones)

**Phase 1: Organize (Week 1)**
1. Hardware audit: test all 30 phones, note issues
2. USB hub setup: powered 10-port hubs ×3
3. Network: dedicated WiFi or mobile proxy gateway
4. Install QtScrcpy on control PC

**Phase 2: Automate (Week 2)**
1. ADB scripts: bulk install, clear cache, reboot
2. Tasker profiles: crash recovery, overheating protection
3. VA training: QtScrcpy workflow docs

**Phase 3: Monitor (Ongoing)**
1. Health dashboard: script to check device status
2. Account tracking: which device → which accounts
3. Rotation schedule: proxies, posting times

---

## Scripts in /scripts/

**phone-farm-health.py**
Checks all connected devices: battery, temperature, connection status.

**phone-farm-bulk.sh**
Run ADB commands across all devices at once.

---

## Cost Comparison

**Physical Farm (30 phones)**
- Phones (refurb): $1,500 one-time
- USB hubs/cables: $150 one-time
- Cooling: $100 one-time
- Proxies: $50-150/month
- Electricity: ~$20/month
- **Monthly: ~$70-170**

**Cloud Farm (30 phones)**
- GeeLark: ~$60/month
- Proxies: $50-150/month
- **Monthly: ~$110-210**

Physical cheaper long-term if devices don't get banned.

---

## Key Insights

1. **Semi-automation > full bot** — human-like behavior survives longer
2. **Stagger everything** — don't have 30 phones do same thing simultaneously
3. **Device diversity** — mix phone models, Android versions, patterns
4. **Proxy quality > quantity** — one good mobile proxy > 10 datacenter IPs
5. **Monitor aggressively** — catch bans early, rotate before permanent flags

---

## Action Items

- [ ] Run device health check on all 30 phones
- [ ] Set up QtScrcpy for VA
- [ ] Create proxy rotation schedule
- [ ] Document which device → which account
