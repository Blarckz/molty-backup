# Phone Farm Management & Automation Guide (2026)

*Research compiled: 2026-01-31*

## Executive Summary

For Petar's 30-phone IG/OF operation, the key decisions are:
1. **Physical vs Cloud**: Stick with physical for now (already invested), but consider GeeLark for scaling
2. **Automation Tools**: ADB + scrcpy + Tasker combo for multi-device control
3. **Anti-Detection**: Proxy rotation + device fingerprint management critical

---

## Option 1: Physical Phone Farm (Current Setup)

### Hardware Requirements

**Devices:**
- Budget Android phones: Moto E, Samsung A series, Xiaomi Redmi
- Minimum specs: 2GB RAM, Android 5.0+, decent battery
- Refurbished bulk purchases: ~$30-50/device

**Infrastructure:**
- USB charging hubs (multi-port, 10+ devices)
- Cooling: USB fans, aluminum stands, airflow spacing
- USB 3.0 hub for ADB connections
- Good WiFi or mobile proxies

### Automation Stack

#### QtScrcpy (Already in TOOLS.md)
- GUI for scrcpy, handles multiple phones
- Shows all connected devices, launch/control simultaneously
- VA can use via Rustdesk

#### ADB (Android Debug Bridge)
```bash
# List all connected devices
adb devices

# Execute command on all devices
for device in $(adb devices | grep device$ | cut -f1); do
  adb -s $device shell pm clear com.instagram.android
done

# Install app on all devices
for device in $(adb devices | grep device$ | cut -f1); do
  adb -s $device install app.apk
done

# Reboot all devices
for device in $(adb devices | grep device$ | cut -f1); do
  adb -s $device reboot
done
```

#### Tasker (On-Device Automation) - $3.99
- Auto-restart crashed apps
- Clear cache on schedule
- Temperature monitoring → shutdown if overheating
- Simulate screen taps at coordinates

Example Profile:
```
Profile: App Crash Detection
Event: App Closed [Instagram]
Task: Wait 10 seconds → Launch App [Instagram]

Profile: Overheating Protection
State: Temperature > 45°C
Task: Close All Apps → Cool Down Alert
```

#### AutoInput (Tasker Plugin) - $2.99
- Simulate touches, swipes, text input
- Bypass captchas with OCR
- Navigate complex interfaces automatically

### Power Management
- Multi-port USB charging stations (10+ ports)
- Smart power strips with surge protection
- Schedule charging cycles to preserve battery
- Monitor with USB power meters

---

## Option 2: Cloud Phone Farm (For Scaling)

### GeeLark - Top Recommendation
**Pricing:** $29/mo for 10 cloud phones, $99/mo for 50

**Features:**
- Real Android environment (not emulator)
- Built-in anti-detect (unique IMEI, MAC, OS per instance)
- Proxy integration (HTTP, HTTPS, SOCKS5)
- API access for custom scripts
- RPA (low-code automation builder)
- Synchronizer: Control multiple phones from one window
- Runs 24/7 even when your PC is off

**Best For:**
- Scaling beyond 30 devices without hardware costs
- Avoiding IP/device bans
- Testing new accounts before physical deployment

### Other Cloud Options
- **Redfinger**: Budget option, decent for testing
- **DuoPlus**: Good API, China-based
- **MobileXpression Panel**: Passive income focus

---

## Anti-Detection Strategy

### IP Management

**Rotating Mobile Proxies** (Best for IG)
- Providers: IPRoyal, Bright Data, Smartproxy
- ~$2-5 per GB
- Mimics real mobile traffic

**Residential Proxies**
- Static residential for consistent identity
- ~$10-15 per IP/month

**Proxy Assignment:**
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
- Use different Google accounts per device
- Vary device models across the farm
- Stagger activity patterns

---

## Automation Tools Comparison

| Tool | Cost | Skill Level | Best For |
|------|------|-------------|----------|
| QtScrcpy | Free | Low | Visual multi-phone control |
| ADB | Free | Medium | Bulk commands, scripting |
| Tasker | $3.99 | Medium | On-device automation |
| MacroDroid | Free/Pro | Low | Simple automations |
| GeeLark RPA | Included | Low | Cloud phone automation |
| Python/ADB | Free | High | Custom full automation |

---

## Recommended Stack for 30 Phones

### Phase 1: Organize (Week 1)
1. **Hardware audit**: Test all 30 phones, note issues
2. **USB hub setup**: Powered 10-port hubs x3
3. **Network**: Dedicated WiFi or mobile proxy gateway
4. **Install QtScrcpy** on control PC

### Phase 2: Automate (Week 2)
1. **ADB scripts**: Bulk install, clear cache, reboot
2. **Tasker profiles**: Crash recovery, overheating protection
3. **VA training**: QtScrcpy workflow documentation

### Phase 3: Monitor (Ongoing)
1. **Health dashboard**: Script to check device status
2. **Account tracking**: Which device → which accounts
3. **Rotation schedule**: Proxies, posting times

---

## Scripts for Physical Farm

### Device Health Check (Python)
```python
#!/usr/bin/env python3
"""Check all connected devices' health."""
import subprocess
import json

def get_devices():
    result = subprocess.run(['adb', 'devices'], capture_output=True, text=True)
    devices = []
    for line in result.stdout.strip().split('\n')[1:]:
        if '\tdevice' in line:
            devices.append(line.split('\t')[0])
    return devices

def get_battery(device):
    result = subprocess.run(
        ['adb', '-s', device, 'shell', 'dumpsys', 'battery'],
        capture_output=True, text=True
    )
    for line in result.stdout.split('\n'):
        if 'level:' in line:
            return int(line.split(':')[1].strip())
    return -1

def get_temp(device):
    result = subprocess.run(
        ['adb', '-s', device, 'shell', 'dumpsys', 'battery'],
        capture_output=True, text=True
    )
    for line in result.stdout.split('\n'):
        if 'temperature:' in line:
            return int(line.split(':')[1].strip()) / 10
    return -1

if __name__ == '__main__':
    devices = get_devices()
    print(f"Found {len(devices)} devices\n")
    for d in devices:
        batt = get_battery(d)
        temp = get_temp(d)
        status = "⚠️" if temp > 40 else "✅"
        print(f"{status} {d}: Battery {batt}%, Temp {temp}°C")
```

### Bulk App Install
```bash
#!/bin/bash
# install_all.sh <apk_path>
APK=$1
for device in $(adb devices | grep device$ | cut -f1); do
  echo "Installing on $device..."
  adb -s $device install -r "$APK" &
done
wait
echo "Done!"
```

### Bulk Cache Clear
```bash
#!/bin/bash
# clear_cache.sh <package_name>
PACKAGE=${1:-com.instagram.android}
for device in $(adb devices | grep device$ | cut -f1); do
  echo "Clearing $PACKAGE on $device..."
  adb -s $device shell pm clear "$PACKAGE" &
done
wait
echo "Done!"
```

---

## Cost Analysis

### Physical Farm (30 phones)
- Phones (refurb): $1,500 one-time
- USB hubs/cables: $150 one-time
- Cooling: $100 one-time
- Proxies: $50-150/month
- Electricity: ~$20/month
- **Monthly: ~$70-170**

### Cloud Farm (30 phones)
- GeeLark 30 phones: ~$60/month
- Proxies: $50-150/month
- **Monthly: ~$110-210**

**Verdict**: Physical is cheaper long-term if you already have devices. Cloud is better for fast scaling and if devices keep getting banned.

---

## Key Insights

1. **Automation != Full Bot**: Semi-automation that mimics human behavior survives longer
2. **Stagger Everything**: Don't have all 30 phones do the same thing at the same time
3. **Device Diversity**: Mix phone models, Android versions, posting patterns
4. **Proxy Quality > Quantity**: One good mobile proxy > 10 datacenter IPs
5. **Monitor Aggressively**: Catch bans early, rotate before permanent flags

---

## Resources

- [Pixelscan Guide](https://pixelscan.net/blog/phone-farming-explained-guide/)
- [GeeLark](https://www.geelark.com/product/phone-farm/)
- [Multilogin Blog](https://multilogin.com/blog/automating-a-phone-farm/)
- Reddit: r/beermoney, r/phonefarm

---

*Next Steps for Petar:*
1. Run device health check on all 30 phones
2. Set up QtScrcpy for VA
3. Create proxy rotation schedule
4. Document which device → which account
