#!/usr/bin/env python3
"""
Instagram Posting Times Generator
Generates optimal posting schedules for multiple accounts with staggering.

Usage:
  python ig-posting-times.py --accounts 30 --posts-per-day 3
  python ig-posting-times.py --accounts 10 --posts-per-day 2 --timezone CET
"""

import argparse
from datetime import datetime, timedelta
import random
import json

# Peak engagement times (UTC) based on 2026 research
PEAK_HOURS_UTC = [
    (6, 8),    # Early morning (pre-work)
    (11, 13),  # Lunch break
    (17, 19),  # After work
    (20, 22),  # Evening prime time
]

# Weights for each peak window (evening > lunch > morning)
PEAK_WEIGHTS = [0.15, 0.25, 0.30, 0.30]

def get_random_peak_time():
    """Get a random time within peak engagement windows."""
    # Select peak window based on weights
    r = random.random()
    cumulative = 0
    for i, weight in enumerate(PEAK_WEIGHTS):
        cumulative += weight
        if r <= cumulative:
            start, end = PEAK_HOURS_UTC[i]
            break
    
    hour = random.randint(start, end - 1)
    minute = random.randint(0, 59)
    return hour, minute

def generate_schedule(num_accounts: int, posts_per_day: int, days: int = 7, tz_offset: int = 1):
    """
    Generate posting schedule for multiple accounts.
    
    Args:
        num_accounts: Number of IG accounts
        posts_per_day: Posts per account per day
        days: Number of days to schedule
        tz_offset: Hours ahead of UTC (CET=1, CEST=2)
    """
    schedule = {}
    
    for day in range(days):
        date = datetime.now() + timedelta(days=day)
        date_str = date.strftime("%Y-%m-%d")
        
        daily_slots = []
        
        # Generate posting times for this day
        for account in range(1, num_accounts + 1):
            account_name = f"acc_{account:02d}"
            
            for post_num in range(posts_per_day):
                # Get base peak time
                hour, minute = get_random_peak_time()
                
                # Add stagger based on account number (spread accounts across minutes)
                stagger_minutes = (account * 2) % 60
                minute = (minute + stagger_minutes) % 60
                
                # Add randomness to avoid patterns
                jitter = random.randint(-5, 5)
                minute = max(0, min(59, minute + jitter))
                
                # Convert to local time
                local_hour = (hour + tz_offset) % 24
                
                time_str = f"{local_hour:02d}:{minute:02d}"
                
                daily_slots.append({
                    "account": account_name,
                    "time_utc": f"{hour:02d}:{minute:02d}",
                    "time_local": time_str,
                    "post_num": post_num + 1
                })
        
        # Sort by time
        daily_slots.sort(key=lambda x: x["time_utc"])
        schedule[date_str] = daily_slots
    
    return schedule

def print_schedule(schedule: dict, show_details: bool = False):
    """Print the schedule in a readable format."""
    for date, slots in schedule.items():
        print(f"\n{'='*60}")
        print(f"📅 {date}")
        print(f"{'='*60}")
        
        # Group by hour
        current_hour = None
        for slot in slots:
            hour = slot["time_local"].split(":")[0]
            if hour != current_hour:
                current_hour = hour
                print(f"\n{hour}:00 ────────────────────────")
            
            if show_details:
                print(f"  {slot['time_local']} | {slot['account']} | Post #{slot['post_num']}")
            else:
                print(f"  {slot['time_local']} | {slot['account']}")
        
        # Summary
        print(f"\n📊 Total posts: {len(slots)}")
        unique_accounts = len(set(s['account'] for s in slots))
        print(f"📱 Accounts posting: {unique_accounts}")

def export_csv(schedule: dict, filename: str):
    """Export schedule to CSV for VA."""
    import csv
    
    with open(filename, 'w', newline='') as f:
        writer = csv.writer(f)
        writer.writerow(['Date', 'Time (Local)', 'Time (UTC)', 'Account', 'Post #'])
        
        for date, slots in schedule.items():
            for slot in slots:
                writer.writerow([
                    date,
                    slot['time_local'],
                    slot['time_utc'],
                    slot['account'],
                    slot['post_num']
                ])
    
    print(f"\n✅ Exported to {filename}")

def main():
    parser = argparse.ArgumentParser(description='Generate IG posting schedule')
    parser.add_argument('--accounts', type=int, default=30, help='Number of accounts')
    parser.add_argument('--posts-per-day', type=int, default=2, help='Posts per account per day')
    parser.add_argument('--days', type=int, default=7, help='Days to schedule')
    parser.add_argument('--timezone', type=str, default='CET', help='Timezone (CET, CEST, UTC)')
    parser.add_argument('--export', type=str, help='Export to CSV file')
    parser.add_argument('--json', action='store_true', help='Output as JSON')
    parser.add_argument('--details', action='store_true', help='Show detailed output')
    
    args = parser.parse_args()
    
    # Timezone offset
    tz_offsets = {'UTC': 0, 'CET': 1, 'CEST': 2}
    tz_offset = tz_offsets.get(args.timezone.upper(), 1)
    
    print(f"🗓️  Generating schedule for {args.accounts} accounts...")
    print(f"📝 {args.posts_per_day} posts per account per day")
    print(f"🌍 Timezone: {args.timezone} (UTC+{tz_offset})")
    print(f"📆 Days: {args.days}")
    
    schedule = generate_schedule(
        num_accounts=args.accounts,
        posts_per_day=args.posts_per_day,
        days=args.days,
        tz_offset=tz_offset
    )
    
    if args.json:
        print(json.dumps(schedule, indent=2))
    else:
        print_schedule(schedule, show_details=args.details)
    
    if args.export:
        export_csv(schedule, args.export)
    
    # Stats
    total_posts = sum(len(slots) for slots in schedule.values())
    print(f"\n📈 Total posts scheduled: {total_posts}")
    print(f"📊 Daily posts: {total_posts // args.days}")

if __name__ == '__main__':
    main()
