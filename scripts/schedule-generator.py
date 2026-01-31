#!/usr/bin/env python3
"""
Posting Schedule Generator
Usage: python schedule-generator.py [accounts] [posts_per_day]
"""

import sys
from datetime import datetime, timedelta
import random

# Optimal posting times by day (hour in 24h format)
OPTIMAL_TIMES = {
    "Monday": [18, 19, 20],      # 6pm, 7pm, 8pm
    "Tuesday": [15, 17, 19],     # 3pm, 5pm, 7pm
    "Wednesday": [8, 12, 18],    # 8am, 12pm, 6pm
    "Thursday": [7, 8, 9],       # 7am, 8am, 9am
    "Friday": [18, 21, 22],      # 6pm, 9pm, 10pm
    "Saturday": [20, 21, 22],    # 8pm, 9pm, 10pm
    "Sunday": [20, 21, 22],      # 8pm, 9pm, 10pm
}

def generate_schedule(num_accounts, posts_per_day):
    """Generate a staggered posting schedule."""
    
    # Calculate spacing between posts
    total_posts = num_accounts * posts_per_day
    
    schedules = {}
    
    for day, hours in OPTIMAL_TIMES.items():
        day_schedule = []
        
        # Distribute accounts across optimal hours
        accounts_per_hour = num_accounts // len(hours)
        remaining = num_accounts % len(hours)
        
        account_idx = 1
        for hour_idx, hour in enumerate(hours):
            # Number of accounts for this hour
            count = accounts_per_hour + (1 if hour_idx < remaining else 0)
            
            for i in range(count):
                # Stagger within the hour
                minute = (i * 60 // count) % 60
                time_str = f"{hour:02d}:{minute:02d}"
                
                day_schedule.append({
                    "account": f"Account_{account_idx}",
                    "time": time_str,
                    "hour": hour,
                })
                account_idx += 1
        
        schedules[day] = sorted(day_schedule, key=lambda x: (x["hour"], x["time"]))
    
    return schedules

def main():
    num_accounts = int(sys.argv[1]) if len(sys.argv) > 1 else 30
    posts_per_day = int(sys.argv[2]) if len(sys.argv) > 2 else 3
    
    print(f"=== Posting Schedule Generator ===")
    print(f"Accounts: {num_accounts}")
    print(f"Posts per day: {posts_per_day}")
    print(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M')}")
    print()
    
    schedule = generate_schedule(num_accounts, posts_per_day)
    
    for day, posts in schedule.items():
        print(f"\n📅 {day.upper()}")
        print("-" * 50)
        
        # Group by hour
        by_hour = {}
        for post in posts:
            hour = post["hour"]
            if hour not in by_hour:
                by_hour[hour] = []
            by_hour[hour].append(post)
        
        for hour in sorted(by_hour.keys()):
            hour_posts = by_hour[hour]
            print(f"\n  {hour:02d}:00 - {hour+1:02d}:00 ({len(hour_posts)} accounts)")
            for post in hour_posts[:5]:  # Show first 5
                print(f"    {post['time']} - {post['account']}")
            if len(hour_posts) > 5:
                print(f"    ... and {len(hour_posts) - 5} more")
    
    # Summary
    print("\n" + "=" * 50)
    print("📊 SUMMARY")
    print(f"  Total accounts: {num_accounts}")
    print(f"  Posts per account per day: {posts_per_day}")
    print(f"  Total daily posts: {num_accounts * posts_per_day}")
    print(f"  Posting windows: 3 per day (staggered)")
    
    print("\n💡 Tips:")
    print("  - Each account posts at a unique time")
    print("  - Times are staggered to avoid detection")
    print("  - Adjust times based on your analytics")

if __name__ == "__main__":
    main()
