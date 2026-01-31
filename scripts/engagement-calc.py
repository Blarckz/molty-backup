#!/usr/bin/env python3
"""
Engagement Rate Calculator
Usage: python engagement-calc.py [followers] [likes] [comments]
"""

import sys

def calculate_engagement(followers, likes, comments):
    """Calculate various engagement metrics."""
    
    total_engagement = likes + comments
    engagement_rate = (total_engagement / followers) * 100 if followers > 0 else 0
    
    # Industry benchmarks for influencers
    benchmarks = {
        "excellent": 6.0,
        "very_good": 4.0,
        "good": 2.0,
        "average": 1.0,
        "poor": 0.5,
    }
    
    # Rate the engagement
    if engagement_rate >= benchmarks["excellent"]:
        rating = "🌟 Excellent"
        description = "Top performer! Keep doing what you're doing."
    elif engagement_rate >= benchmarks["very_good"]:
        rating = "✅ Very Good"
        description = "Above average engagement. Strong performance."
    elif engagement_rate >= benchmarks["good"]:
        rating = "👍 Good"
        description = "Solid engagement. Room for improvement."
    elif engagement_rate >= benchmarks["average"]:
        rating = "😐 Average"
        description = "Typical engagement. Try different content."
    elif engagement_rate >= benchmarks["poor"]:
        rating = "⚠️ Below Average"
        description = "Needs attention. Review content strategy."
    else:
        rating = "🚨 Poor"
        description = "Urgent improvement needed."
    
    # Like-to-comment ratio analysis
    if comments > 0:
        like_comment_ratio = likes / comments
        if like_comment_ratio > 50:
            ratio_analysis = "Low comments - try asking questions in captions"
        elif like_comment_ratio < 10:
            ratio_analysis = "High comments - great conversation starter"
        else:
            ratio_analysis = "Healthy like-to-comment ratio"
    else:
        ratio_analysis = "No comments - focus on engagement prompts"
    
    return {
        "followers": followers,
        "likes": likes,
        "comments": comments,
        "total_engagement": total_engagement,
        "engagement_rate": engagement_rate,
        "rating": rating,
        "description": description,
        "like_comment_ratio": likes / comments if comments > 0 else 0,
        "ratio_analysis": ratio_analysis,
    }

def main():
    # Parse arguments
    if len(sys.argv) < 4:
        print("Usage: python engagement-calc.py [followers] [likes] [comments]")
        print("Example: python engagement-calc.py 10000 500 25")
        print("\nOr enter interactively:")
        followers = int(input("Followers: "))
        likes = int(input("Likes: "))
        comments = int(input("Comments: "))
    else:
        followers = int(sys.argv[1])
        likes = int(sys.argv[2])
        comments = int(sys.argv[3])
    
    result = calculate_engagement(followers, likes, comments)
    
    print("\n" + "=" * 50)
    print("📊 ENGAGEMENT ANALYSIS")
    print("=" * 50)
    print(f"\n📈 Input Metrics:")
    print(f"   Followers: {result['followers']:,}")
    print(f"   Likes: {result['likes']:,}")
    print(f"   Comments: {result['comments']:,}")
    print(f"   Total engagement: {result['total_engagement']:,}")
    
    print(f"\n📊 Engagement Rate: {result['engagement_rate']:.2f}%")
    print(f"   Rating: {result['rating']}")
    print(f"   {result['description']}")
    
    print(f"\n💬 Like-to-Comment Ratio: {result['like_comment_ratio']:.1f}:1")
    print(f"   {result['ratio_analysis']}")
    
    print("\n📋 Benchmarks:")
    print("   🌟 Excellent: 6%+")
    print("   ✅ Very Good: 4-6%")
    print("   👍 Good: 2-4%")
    print("   😐 Average: 1-2%")
    print("   ⚠️ Below Avg: 0.5-1%")
    print("   🚨 Poor: <0.5%")
    
    # Projections
    print("\n💰 If this engagement rate holds:")
    for mult in [2, 5, 10]:
        new_followers = followers * mult
        projected_likes = int(likes * mult)
        projected_comments = int(comments * mult)
        print(f"   {new_followers:,} followers → ~{projected_likes:,} likes, ~{projected_comments:,} comments")

if __name__ == "__main__":
    main()
