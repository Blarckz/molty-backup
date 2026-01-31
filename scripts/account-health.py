#!/usr/bin/env python3
"""
Account Health Checker - Monitor account metrics and flag issues
Usage: python account-health.py [check|report]
"""

import json
import sys
from datetime import datetime, timedelta
from pathlib import Path

# Simulated account data file
ACCOUNTS_FILE = Path.home() / "clawd" / "2nd-brain" / "content" / "accounts.json"

# Health thresholds
THRESHOLDS = {
    "min_daily_growth": 10,      # Minimum followers gained per day
    "min_engagement_rate": 0.02, # 2% minimum
    "max_days_inactive": 2,      # Max days without posting
    "min_posts_per_day": 2,      # Minimum daily posts
    "warning_follower_drop": -5, # Warning if losing followers
}

def load_accounts():
    if not ACCOUNTS_FILE.exists():
        return create_sample_accounts()
    with open(ACCOUNTS_FILE) as f:
        return json.load(f)

def create_sample_accounts():
    """Create sample account data for testing."""
    accounts = []
    for i in range(1, 31):
        for j in range(1, 4):
            accounts.append({
                "id": f"IG{i:02d}_{j}",
                "phone": i,
                "username": f"@char_account_{i}_{j}",
                "followers": 100 + (i * j * 10),
                "follower_change_24h": (-5 if i % 7 == 0 else 5 + j),
                "posts_today": 2 if i % 5 != 0 else 0,
                "engagement_rate": 0.03 if i % 3 != 0 else 0.01,
                "last_post": (datetime.now() - timedelta(days=(0 if i % 5 != 0 else 3))).isoformat(),
                "status": "active" if i % 10 != 0 else "restricted",
                "content_group": ["fitness", "lifestyle", "tease"][j % 3],
            })
    
    # Save sample data
    ACCOUNTS_FILE.parent.mkdir(parents=True, exist_ok=True)
    with open(ACCOUNTS_FILE, 'w') as f:
        json.dump(accounts, f, indent=2)
    
    return accounts

def check_health(account):
    """Check health of a single account."""
    issues = []
    
    # Check follower growth
    if account.get("follower_change_24h", 0) < THRESHOLDS["warning_follower_drop"]:
        issues.append(f"⚠️ Losing followers ({account['follower_change_24h']})")
    
    # Check engagement rate
    if account.get("engagement_rate", 0) < THRESHOLDS["min_engagement_rate"]:
        issues.append(f"⚠️ Low engagement ({account['engagement_rate']:.1%})")
    
    # Check posting frequency
    if account.get("posts_today", 0) < THRESHOLDS["min_posts_per_day"]:
        issues.append(f"⚠️ Low posts today ({account['posts_today']})")
    
    # Check last post date
    if account.get("last_post"):
        last_post = datetime.fromisoformat(account["last_post"].replace('Z', '+00:00').replace('+00:00', ''))
        days_since = (datetime.now() - last_post).days
        if days_since >= THRESHOLDS["max_days_inactive"]:
            issues.append(f"⚠️ Inactive {days_since} days")
    
    # Check status
    if account.get("status") != "active":
        issues.append(f"🚨 Status: {account['status']}")
    
    return issues

def generate_report(accounts):
    """Generate health report for all accounts."""
    
    total = len(accounts)
    healthy = 0
    warning = 0
    critical = 0
    
    issues_by_type = {}
    problem_accounts = []
    
    for account in accounts:
        issues = check_health(account)
        
        if not issues:
            healthy += 1
        elif any("🚨" in i for i in issues):
            critical += 1
            problem_accounts.append((account, issues))
        else:
            warning += 1
            problem_accounts.append((account, issues))
        
        for issue in issues:
            issue_type = issue.split()[1] if len(issue.split()) > 1 else issue
            issues_by_type[issue_type] = issues_by_type.get(issue_type, 0) + 1
    
    return {
        "total": total,
        "healthy": healthy,
        "warning": warning,
        "critical": critical,
        "issues_by_type": issues_by_type,
        "problem_accounts": problem_accounts[:10],  # Top 10 problems
    }

def main():
    action = sys.argv[1] if len(sys.argv) > 1 else "report"
    accounts = load_accounts()
    
    if action == "check":
        # Quick check
        report = generate_report(accounts)
        print(f"✅ Healthy: {report['healthy']}/{report['total']}")
        print(f"⚠️ Warning: {report['warning']}/{report['total']}")
        print(f"🚨 Critical: {report['critical']}/{report['total']}")
        
    elif action == "report":
        # Full report
        report = generate_report(accounts)
        
        print("=== Account Health Report ===")
        print(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M')}")
        print()
        
        print(f"📊 Overview:")
        print(f"  Total accounts: {report['total']}")
        print(f"  ✅ Healthy: {report['healthy']} ({report['healthy']/report['total']*100:.0f}%)")
        print(f"  ⚠️ Warning: {report['warning']} ({report['warning']/report['total']*100:.0f}%)")
        print(f"  🚨 Critical: {report['critical']} ({report['critical']/report['total']*100:.0f}%)")
        print()
        
        if report['issues_by_type']:
            print("📋 Issues by Type:")
            for issue_type, count in sorted(report['issues_by_type'].items(), key=lambda x: -x[1]):
                print(f"  {issue_type}: {count} accounts")
            print()
        
        if report['problem_accounts']:
            print("🔍 Problem Accounts (top 10):")
            for account, issues in report['problem_accounts']:
                print(f"  {account['id']} ({account['username']})")
                for issue in issues:
                    print(f"    {issue}")
            print()
        
        # Recommendations
        print("💡 Recommendations:")
        if report['critical'] > 0:
            print("  - Review restricted accounts immediately")
        if report['issues_by_type'].get("Inactive", 0) > 5:
            print("  - Reactivate dormant accounts")
        if report['issues_by_type'].get("Low", 0) > 10:
            print("  - Improve content engagement")

if __name__ == "__main__":
    main()
