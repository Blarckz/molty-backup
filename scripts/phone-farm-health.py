#!/usr/bin/env python3
"""
Phone Farm Health Checker
Check status of all connected Android devices via ADB.

Usage: 
  python phone-farm-health.py          # Check all devices
  python phone-farm-health.py --json   # Output as JSON
  python phone-farm-health.py --watch  # Continuous monitoring
"""

import subprocess
import json
import sys
import time
import argparse
from datetime import datetime


def run_adb(device: str, cmd: str) -> str:
    """Run ADB command on specific device."""
    try:
        result = subprocess.run(
            ['adb', '-s', device, 'shell', cmd],
            capture_output=True,
            text=True,
            timeout=10
        )
        return result.stdout.strip()
    except (subprocess.TimeoutExpired, Exception):
        return ""


def get_devices() -> list[str]:
    """Get list of connected devices."""
    try:
        result = subprocess.run(
            ['adb', 'devices'],
            capture_output=True,
            text=True,
            timeout=5
        )
        devices = []
        for line in result.stdout.strip().split('\n')[1:]:
            if '\tdevice' in line:
                devices.append(line.split('\t')[0])
        return devices
    except Exception as e:
        print(f"Error getting devices: {e}", file=sys.stderr)
        return []


def get_battery_info(device: str) -> dict:
    """Get battery level and temperature."""
    output = run_adb(device, 'dumpsys battery')
    info = {'level': -1, 'temp': -1, 'status': 'unknown', 'charging': False}
    
    for line in output.split('\n'):
        line = line.strip()
        if line.startswith('level:'):
            try:
                info['level'] = int(line.split(':')[1].strip())
            except:
                pass
        elif line.startswith('temperature:'):
            try:
                info['temp'] = int(line.split(':')[1].strip()) / 10
            except:
                pass
        elif line.startswith('status:'):
            status_code = line.split(':')[1].strip()
            status_map = {'1': 'unknown', '2': 'charging', '3': 'discharging', '4': 'not charging', '5': 'full'}
            info['status'] = status_map.get(status_code, 'unknown')
            info['charging'] = info['status'] in ['charging', 'full']
    
    return info


def get_device_model(device: str) -> str:
    """Get device model name."""
    return run_adb(device, 'getprop ro.product.model') or 'Unknown'


def get_android_version(device: str) -> str:
    """Get Android version."""
    return run_adb(device, 'getprop ro.build.version.release') or 'Unknown'


def get_uptime(device: str) -> str:
    """Get device uptime."""
    output = run_adb(device, 'cat /proc/uptime')
    try:
        seconds = int(float(output.split()[0]))
        hours = seconds // 3600
        minutes = (seconds % 3600) // 60
        return f"{hours}h {minutes}m"
    except:
        return "Unknown"


def get_storage_info(device: str) -> dict:
    """Get storage usage."""
    output = run_adb(device, 'df /data')
    info = {'used_gb': -1, 'total_gb': -1, 'percent': -1}
    
    try:
        lines = output.strip().split('\n')
        if len(lines) >= 2:
            parts = lines[1].split()
            if len(parts) >= 4:
                total_kb = int(parts[1])
                used_kb = int(parts[2])
                info['total_gb'] = round(total_kb / 1024 / 1024, 1)
                info['used_gb'] = round(used_kb / 1024 / 1024, 1)
                info['percent'] = round((used_kb / total_kb) * 100, 1) if total_kb > 0 else 0
    except:
        pass
    
    return info


def get_wifi_info(device: str) -> dict:
    """Get WiFi connection info."""
    output = run_adb(device, 'dumpsys wifi | grep "mWifiInfo"')
    info = {'connected': False, 'ssid': '', 'rssi': 0}
    
    if 'SSID:' in output:
        info['connected'] = True
        try:
            # Extract SSID
            ssid_start = output.find('SSID:') + 5
            ssid_end = output.find(',', ssid_start)
            info['ssid'] = output[ssid_start:ssid_end].strip().strip('"')
            
            # Extract RSSI
            if 'RSSI:' in output:
                rssi_start = output.find('RSSI:') + 5
                rssi_end = output.find(',', rssi_start)
                info['rssi'] = int(output[rssi_start:rssi_end].strip())
        except:
            pass
    
    return info


def get_running_apps(device: str, package_filter: str = None) -> list[str]:
    """Get list of running apps (foreground)."""
    output = run_adb(device, 'dumpsys activity activities | grep mResumedActivity')
    apps = []
    
    for line in output.split('\n'):
        if 'mResumedActivity' in line:
            try:
                # Extract package name
                parts = line.split()
                for part in parts:
                    if '/' in part:
                        package = part.split('/')[0]
                        if package_filter:
                            if package_filter in package:
                                apps.append(package)
                        else:
                            apps.append(package)
                        break
            except:
                pass
    
    return apps


def check_device(device: str) -> dict:
    """Check full health of a device."""
    return {
        'id': device,
        'model': get_device_model(device),
        'android': get_android_version(device),
        'battery': get_battery_info(device),
        'storage': get_storage_info(device),
        'wifi': get_wifi_info(device),
        'uptime': get_uptime(device),
        'timestamp': datetime.now().isoformat()
    }


def print_device_status(device_info: dict, index: int = None):
    """Print device status in human-readable format."""
    prefix = f"{index:2d}. " if index is not None else ""
    
    # Status emoji based on health
    battery = device_info['battery']
    temp = battery['temp']
    level = battery['level']
    
    if temp > 45:
        status = "🔥"  # Overheating
    elif level < 20 and not battery['charging']:
        status = "🪫"  # Low battery
    elif level < 0:
        status = "❓"  # Unknown
    else:
        status = "✅"  # OK
    
    # Battery bar
    if level >= 0:
        filled = int(level / 10)
        battery_bar = '█' * filled + '░' * (10 - filled)
        battery_str = f"[{battery_bar}] {level}%"
    else:
        battery_str = "[Unknown]"
    
    charging = "⚡" if battery['charging'] else ""
    temp_color = "🌡️" if temp > 40 else ""
    
    wifi = device_info['wifi']
    wifi_str = f"📶 {wifi['ssid'][:15]}" if wifi['connected'] else "📵 No WiFi"
    
    storage = device_info['storage']
    storage_str = f"💾 {storage['percent']}%" if storage['percent'] >= 0 else "💾 ?"
    
    print(f"{prefix}{status} {device_info['id'][:16]:<16} | {device_info['model'][:12]:<12} | {battery_str} {charging}{temp_color} | {temp}°C | {wifi_str:<18} | {storage_str} | Up: {device_info['uptime']}")


def main():
    parser = argparse.ArgumentParser(description='Phone Farm Health Checker')
    parser.add_argument('--json', action='store_true', help='Output as JSON')
    parser.add_argument('--watch', action='store_true', help='Continuous monitoring')
    parser.add_argument('--interval', type=int, default=30, help='Watch interval in seconds')
    args = parser.parse_args()
    
    while True:
        devices = get_devices()
        
        if not devices:
            if args.json:
                print(json.dumps({'error': 'No devices connected', 'devices': []}))
            else:
                print("❌ No devices connected. Check ADB and USB connections.")
            if not args.watch:
                return
            time.sleep(args.interval)
            continue
        
        results = []
        for device in devices:
            info = check_device(device)
            results.append(info)
        
        if args.json:
            print(json.dumps({
                'timestamp': datetime.now().isoformat(),
                'total_devices': len(results),
                'devices': results
            }, indent=2))
        else:
            if args.watch:
                print("\033c", end="")  # Clear screen
            
            print(f"╔══════════════════════════════════════════════════════════════════════════════════════════════════╗")
            print(f"║  📱 PHONE FARM STATUS  •  {len(results)} devices  •  {datetime.now().strftime('%Y-%m-%d %H:%M:%S'):<44} ║")
            print(f"╠══════════════════════════════════════════════════════════════════════════════════════════════════╣")
            print(f"║  ID                 | Model        | Battery              | Temp  | WiFi               | Storage  ║")
            print(f"╠══════════════════════════════════════════════════════════════════════════════════════════════════╣")
            
            # Sort by issues (overheating, low battery first)
            def health_score(d):
                score = 0
                if d['battery']['temp'] > 45:
                    score += 100
                if d['battery']['level'] < 20 and not d['battery']['charging']:
                    score += 50
                if not d['wifi']['connected']:
                    score += 25
                return -score  # Negative so bad ones sort first
            
            results.sort(key=health_score)
            
            for i, info in enumerate(results, 1):
                print("║  ", end="")
                print_device_status(info, i)
                print("  ║")
            
            # Summary
            overheating = sum(1 for d in results if d['battery']['temp'] > 45)
            low_battery = sum(1 for d in results if d['battery']['level'] < 20 and not d['battery']['charging'])
            no_wifi = sum(1 for d in results if not d['wifi']['connected'])
            
            print(f"╠══════════════════════════════════════════════════════════════════════════════════════════════════╣")
            alerts = []
            if overheating:
                alerts.append(f"🔥 {overheating} overheating")
            if low_battery:
                alerts.append(f"🪫 {low_battery} low battery")
            if no_wifi:
                alerts.append(f"📵 {no_wifi} no WiFi")
            
            if alerts:
                print(f"║  ⚠️  ALERTS: {' • '.join(alerts):<82} ║")
            else:
                print(f"║  ✅ All devices healthy!{' ' * 71} ║")
            
            print(f"╚══════════════════════════════════════════════════════════════════════════════════════════════════╝")
        
        if not args.watch:
            break
        
        time.sleep(args.interval)


if __name__ == '__main__':
    main()
