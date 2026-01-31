#!/bin/bash
#
# Phone Farm Bulk Operations
# Run ADB commands on all connected devices in parallel
#
# Usage:
#   ./phone-farm-bulk.sh list              # List all devices
#   ./phone-farm-bulk.sh reboot            # Reboot all devices
#   ./phone-farm-bulk.sh install app.apk   # Install APK on all
#   ./phone-farm-bulk.sh uninstall pkg     # Uninstall package
#   ./phone-farm-bulk.sh clear pkg         # Clear app data
#   ./phone-farm-bulk.sh screenshot        # Take screenshots
#   ./phone-farm-bulk.sh launch pkg        # Launch app
#   ./phone-farm-bulk.sh shell "cmd"       # Run shell command
#   ./phone-farm-bulk.sh wifi              # Show WiFi info
#   ./phone-farm-bulk.sh ip                # Show device IPs

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Get list of connected devices
get_devices() {
    adb devices | grep -E '\tdevice$' | cut -f1
}

# Run command on single device
run_on_device() {
    local device=$1
    shift
    local cmd="$@"
    
    echo -e "${YELLOW}[$device]${NC} Running: $cmd"
    adb -s "$device" $cmd 2>&1 | sed "s/^/  /"
    local exit_code=${PIPESTATUS[0]}
    
    if [ $exit_code -eq 0 ]; then
        echo -e "${GREEN}[$device]${NC} ✓ Success"
    else
        echo -e "${RED}[$device]${NC} ✗ Failed (exit $exit_code)"
    fi
}

# Run command on all devices in parallel
run_on_all() {
    local cmd="$@"
    local devices=$(get_devices)
    local count=$(echo "$devices" | wc -l)
    
    if [ -z "$devices" ]; then
        echo -e "${RED}No devices connected${NC}"
        exit 1
    fi
    
    echo -e "${GREEN}Running on $count devices...${NC}"
    echo ""
    
    # Run in parallel with job control
    for device in $devices; do
        run_on_device "$device" $cmd &
    done
    
    wait
    echo ""
    echo -e "${GREEN}Done!${NC}"
}

case "$1" in
    list)
        echo "Connected devices:"
        devices=$(get_devices)
        if [ -z "$devices" ]; then
            echo "  (none)"
        else
            count=0
            for device in $devices; do
                count=$((count + 1))
                model=$(adb -s "$device" shell getprop ro.product.model 2>/dev/null || echo "Unknown")
                android=$(adb -s "$device" shell getprop ro.build.version.release 2>/dev/null || echo "?")
                echo "  $count. $device ($model, Android $android)"
            done
            echo ""
            echo "Total: $count devices"
        fi
        ;;
    
    reboot)
        echo "⚠️  Rebooting all devices..."
        run_on_all reboot
        ;;
    
    install)
        if [ -z "$2" ]; then
            echo "Usage: $0 install <apk_file>"
            exit 1
        fi
        if [ ! -f "$2" ]; then
            echo "File not found: $2"
            exit 1
        fi
        run_on_all install -r "$2"
        ;;
    
    uninstall)
        if [ -z "$2" ]; then
            echo "Usage: $0 uninstall <package_name>"
            exit 1
        fi
        run_on_all uninstall "$2"
        ;;
    
    clear)
        if [ -z "$2" ]; then
            echo "Usage: $0 clear <package_name>"
            exit 1
        fi
        run_on_all shell pm clear "$2"
        ;;
    
    screenshot)
        mkdir -p screenshots
        ts=$(date +%Y%m%d_%H%M%S)
        devices=$(get_devices)
        for device in $devices; do
            echo "Capturing $device..."
            adb -s "$device" exec-out screencap -p > "screenshots/${device}_${ts}.png" &
        done
        wait
        echo "Screenshots saved to ./screenshots/"
        ;;
    
    launch)
        if [ -z "$2" ]; then
            echo "Usage: $0 launch <package_name>"
            exit 1
        fi
        run_on_all shell monkey -p "$2" -c android.intent.category.LAUNCHER 1
        ;;
    
    shell)
        if [ -z "$2" ]; then
            echo "Usage: $0 shell \"<command>\""
            exit 1
        fi
        shift
        run_on_all shell "$@"
        ;;
    
    wifi)
        echo "WiFi status:"
        devices=$(get_devices)
        for device in $devices; do
            ssid=$(adb -s "$device" shell dumpsys wifi 2>/dev/null | grep "mWifiInfo" | grep -oP 'SSID: [^,]+' | head -1 || echo "Not connected")
            echo "  $device: $ssid"
        done
        ;;
    
    ip)
        echo "Device IPs:"
        devices=$(get_devices)
        for device in $devices; do
            ip=$(adb -s "$device" shell ip route 2>/dev/null | grep -oP 'src \K[\d.]+' | head -1 || echo "Unknown")
            echo "  $device: $ip"
        done
        ;;
    
    *)
        echo "Phone Farm Bulk Operations"
        echo ""
        echo "Usage: $0 <command> [args]"
        echo ""
        echo "Commands:"
        echo "  list              List all connected devices"
        echo "  reboot            Reboot all devices"
        echo "  install <apk>     Install APK on all devices"
        echo "  uninstall <pkg>   Uninstall package from all devices"
        echo "  clear <pkg>       Clear app data on all devices"
        echo "  screenshot        Take screenshots from all devices"
        echo "  launch <pkg>      Launch app on all devices"
        echo "  shell \"<cmd>\"     Run shell command on all devices"
        echo "  wifi              Show WiFi status on all devices"
        echo "  ip                Show IP addresses of all devices"
        echo ""
        echo "Examples:"
        echo "  $0 list"
        echo "  $0 install myapp.apk"
        echo "  $0 clear com.instagram.android"
        echo "  $0 shell \"pm list packages\""
        ;;
esac
