#!/usr/bin/env python3
"""
Revenue Projection Calculator
Usage: python revenue-projection.py [followers] [conversion_rate] [avg_spend]
"""

import sys

# Industry benchmarks
BENCHMARKS = {
    "ig_to_profile_visit": 0.05,      # 5% of reach visits profile
    "profile_to_link_click": 0.10,    # 10% of profile visits click link
    "link_to_of_visit": 0.50,         # 50% of link clicks visit OF
    "of_to_subscribe": 0.05,          # 5% of OF visitors subscribe
    "subscriber_monthly_spend": 25,    # Average monthly spend per subscriber
    "churn_rate": 0.30,               # 30% monthly churn
}

def calculate_projections(total_followers, custom_conversion=None, custom_spend=None):
    """Calculate revenue projections based on follower count."""
    
    # Use custom rates if provided
    conversion = custom_conversion or BENCHMARKS["of_to_subscribe"]
    avg_spend = custom_spend or BENCHMARKS["subscriber_monthly_spend"]
    
    # Funnel calculations (monthly)
    daily_reach = total_followers * 0.1  # 10% daily reach
    monthly_reach = daily_reach * 30
    
    profile_visits = monthly_reach * BENCHMARKS["ig_to_profile_visit"]
    link_clicks = profile_visits * BENCHMARKS["profile_to_link_click"]
    of_visits = link_clicks * BENCHMARKS["link_to_of_visit"]
    new_subscribers = of_visits * conversion
    
    # Revenue calculation
    # Assuming steady state with churn
    active_subscribers = new_subscribers / BENCHMARKS["churn_rate"]
    monthly_revenue = active_subscribers * avg_spend
    
    return {
        "total_followers": total_followers,
        "monthly_reach": monthly_reach,
        "profile_visits": profile_visits,
        "link_clicks": link_clicks,
        "of_visits": of_visits,
        "new_subscribers_monthly": new_subscribers,
        "active_subscribers": active_subscribers,
        "monthly_revenue": monthly_revenue,
        "annual_revenue": monthly_revenue * 12,
    }

def main():
    # Parse arguments
    followers = int(sys.argv[1]) if len(sys.argv) > 1 else 100000
    conversion = float(sys.argv[2]) if len(sys.argv) > 2 else None
    avg_spend = float(sys.argv[3]) if len(sys.argv) > 3 else None
    
    proj = calculate_projections(followers, conversion, avg_spend)
    
    print("=== Revenue Projection ===")
    print()
    print(f"📊 Input:")
    print(f"  Total followers: {proj['total_followers']:,}")
    print()
    
    print(f"📈 Funnel (Monthly):")
    print(f"  Monthly reach: {proj['monthly_reach']:,.0f}")
    print(f"  Profile visits: {proj['profile_visits']:,.0f}")
    print(f"  Link clicks: {proj['link_clicks']:,.0f}")
    print(f"  OF page visits: {proj['of_visits']:,.0f}")
    print(f"  New subscribers: {proj['new_subscribers_monthly']:,.0f}")
    print()
    
    print(f"💰 Revenue Projection:")
    print(f"  Active subscribers: {proj['active_subscribers']:,.0f}")
    print(f"  Monthly revenue: ${proj['monthly_revenue']:,.0f}")
    print(f"  Annual revenue: ${proj['annual_revenue']:,.0f}")
    print()
    
    # Scenarios
    print("📋 Scenarios (same followers, different conversion):")
    for conv_rate in [0.03, 0.05, 0.08, 0.10]:
        p = calculate_projections(followers, conv_rate)
        print(f"  {conv_rate:.0%} conversion: ${p['monthly_revenue']:,.0f}/mo")
    
    print()
    print("📋 Growth Scenarios:")
    for mult in [0.5, 1, 2, 5, 10]:
        f = int(followers * mult)
        p = calculate_projections(f)
        print(f"  {f:,} followers: ${p['monthly_revenue']:,.0f}/mo")

if __name__ == "__main__":
    main()
