#!/usr/bin/env python3
"""
Generate optimal posting schedule for multiple accounts
Usage: python posting-schedule.py [num_accounts] [posts_per_day]
"""

import sys
from datetime import datetime, timedelta
import random

# Optimal posting times (UTC) based on research
OPTIMAL_TIMES_UTC = [
    "06:00",  # US East Coast waking up
    "11:00",  # US lunch time
    "14:00",  # US afternoon
    "18:00",  # US evening / Europe night
    "21:00",  # US prime time
]

def generate_schedule(num_accounts: int, posts_per_day: int, days: int = 7):
    """Generate posting schedule for multiple accounts."""
    
    schedule = {}
    
    # Stagger accounts across time slots to avoid detection
    for account_num in range(1, num_accounts + 1):
        account_id = f"IG{account_num:03d}"
        schedule[account_id] = []
        
        for day in range(days):
            date = datetime.now() + timedelta(days=day)
            date_str = date.strftime("%Y-%m-%d")
            
            # Pick random times, slightly offset per account
            times = random.sample(OPTIMAL_TIMES_UTC, min(posts_per_day, len(OPTIMAL_TIMES_UTC)))
            
            for time in sorted(times):
                # Add random offset (-30 to +30 min) to avoid simultaneous posting
                hour, minute = map(int, time.split(":"))
                offset = random.randint(-30, 30)
                minute = (minute + offset) % 60
                if offset < 0 and minute > 30:
                    hour = (hour - 1) % 24
                elif offset > 0 and minute < 30:
                    hour = (hour + 1) % 24
                
                schedule[account_id].append({
                    "date": date_str,
                    "time": f"{hour:02d}:{minute:02d}",
                    "status": "scheduled"
                })
    
    return schedule

def main():
    num_accounts = int(sys.argv[1]) if len(sys.argv) > 1 else 10
    posts_per_day = int(sys.argv[2]) if len(sys.argv) > 2 else 3
    
    print(f"=== Posting Schedule ===")
    print(f"Accounts: {num_accounts}")
    print(f"Posts/day: {posts_per_day}")
    print()
    
    schedule = generate_schedule(num_accounts, posts_per_day, days=3)
    
    # Show first 3 accounts as sample
    for account_id in list(schedule.keys())[:3]:
        print(f"\n{account_id}:")
        for slot in schedule[account_id][:6]:  # Show first 6 slots
            print(f"  {slot['date']} {slot['time']} UTC")
    
    print(f"\n... and {num_accounts - 3} more accounts")
    print(f"\nTotal scheduled posts: {sum(len(s) for s in schedule.values())}")

if __name__ == "__main__":
    main()
