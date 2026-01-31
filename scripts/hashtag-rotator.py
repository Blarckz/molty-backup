#!/usr/bin/env python3
"""
Hashtag Rotator for Instagram
Generate unique hashtag sets for multi-account posting to avoid patterns.

Usage:
  python hashtag-rotator.py --niche fitness --count 10
  python hashtag-rotator.py --file hashtags.txt --sets 30
"""

import argparse
import random
import json
from pathlib import Path

# Default hashtag pools by niche
HASHTAG_POOLS = {
    "fitness": {
        "high": ["fitness", "workout", "gym", "fitfam", "fitnessmotivation"],
        "medium": ["gymlife", "workoutmotivation", "fitnessjourney", "getfit", "fitlife", 
                   "healthylifestyle", "exercise", "training", "muscle", "gains"],
        "low": ["homeworkout", "bodybuilding", "fitgirl", "fitnessgirl", "gymmotivation",
                "fitnessmodel", "strongwomen", "fitchick", "girlswholift", "womenwholift",
                "fitnessgirls", "fitnessinspiration", "workouttime", "gymgirl", "fitbody"],
        "niche": ["hiit", "legday", "upperbody", "corefitness", "functionalfitness",
                  "strengthtraining", "cardio", "gluteworkout", "absworkout", "armday"]
    },
    "lifestyle": {
        "high": ["lifestyle", "instagood", "photooftheday", "beautiful", "happy"],
        "medium": ["life", "love", "fashion", "style", "beauty", "inspiration",
                   "motivation", "goals", "dailylife", "instadaily"],
        "low": ["lifestyleblogger", "dailyinspiration", "lifestyle", "goodvibes",
                "positivevibes", "blessed", "grateful", "livingmybestlife", "selfcare"],
        "niche": ["morningroutine", "selfimprovement", "mindfulness", "wellness",
                  "healthyliving", "balance", "mindset", "growthmindset"]
    },
    "fashion": {
        "high": ["fashion", "style", "ootd", "instafashion", "fashionblogger"],
        "medium": ["fashionstyle", "outfitoftheday", "streetstyle", "fashionista",
                   "lookoftheday", "stylish", "fashionable", "whatiwore"],
        "low": ["fashiondiaries", "fashiongram", "styleinspo", "outfitinspo",
                "fashionlover", "styleoftheday", "fashionpost", "fashionphotography"],
        "niche": ["minimalstyle", "casualstyle", "streetwear", "vintagestyle",
                  "bohostyle", "chicstyle", "elegantstyle", "summerstyle"]
    },
    "beauty": {
        "high": ["beauty", "makeup", "skincare", "beautiful", "makeupartist"],
        "medium": ["beautyblogger", "makeuplover", "beautytips", "skincareroutine",
                   "glam", "lashes", "lips", "brows", "highlighter"],
        "low": ["makeuptutorial", "makeupaddict", "beautyguru", "beautylover",
                "makeupoftheday", "beautycommunity", "skincaretips"],
        "niche": ["cleanbeauty", "naturalbeauty", "glowingskin", "lipstick",
                  "eyemakeup", "contour", "makeupinspo", "skincarelove"]
    }
}

def load_custom_hashtags(filepath: str) -> dict:
    """Load hashtags from a text file (one per line, can include # or not)."""
    hashtags = []
    with open(filepath) as f:
        for line in f:
            tag = line.strip().lstrip('#').lower()
            if tag:
                hashtags.append(tag)
    
    # Split into categories by rough popularity (assume equal distribution)
    n = len(hashtags)
    return {
        "high": hashtags[:n//4],
        "medium": hashtags[n//4:n//2],
        "low": hashtags[n//2:3*n//4],
        "niche": hashtags[3*n//4:]
    }

def generate_hashtag_set(pool: dict, count: int = 10) -> list:
    """
    Generate a balanced hashtag set.
    
    Strategy (2026 best practices):
    - 1-2 high competition (broad reach)
    - 3-4 medium competition (targeted)
    - 3-4 low competition (discoverable)
    - 2-3 niche specific (highly relevant)
    """
    result = []
    
    # Pick from each category
    high_count = min(random.randint(1, 2), len(pool.get("high", [])))
    medium_count = min(random.randint(3, 4), len(pool.get("medium", [])))
    low_count = min(random.randint(3, 4), len(pool.get("low", [])))
    niche_count = count - high_count - medium_count - low_count
    
    if pool.get("high"):
        result.extend(random.sample(pool["high"], min(high_count, len(pool["high"]))))
    if pool.get("medium"):
        result.extend(random.sample(pool["medium"], min(medium_count, len(pool["medium"]))))
    if pool.get("low"):
        result.extend(random.sample(pool["low"], min(low_count, len(pool["low"]))))
    if pool.get("niche"):
        result.extend(random.sample(pool["niche"], min(max(0, niche_count), len(pool["niche"]))))
    
    # Ensure we have exactly count hashtags
    while len(result) < count:
        all_tags = sum(pool.values(), [])
        remaining = [t for t in all_tags if t not in result]
        if remaining:
            result.append(random.choice(remaining))
        else:
            break
    
    random.shuffle(result)
    return result[:count]

def generate_unique_sets(pool: dict, num_sets: int, tags_per_set: int = 10) -> list:
    """Generate multiple unique hashtag sets."""
    sets = []
    used_combinations = set()
    
    max_attempts = num_sets * 10
    attempts = 0
    
    while len(sets) < num_sets and attempts < max_attempts:
        new_set = generate_hashtag_set(pool, tags_per_set)
        combo_key = tuple(sorted(new_set))
        
        if combo_key not in used_combinations:
            used_combinations.add(combo_key)
            sets.append(new_set)
        
        attempts += 1
    
    return sets

def format_hashtags(tags: list, style: str = "inline") -> str:
    """Format hashtags for copying."""
    if style == "inline":
        return " ".join(f"#{t}" for t in tags)
    elif style == "vertical":
        return "\n".join(f"#{t}" for t in tags)
    elif style == "comment":
        # Hidden in first comment style
        return ".\n.\n.\n.\n.\n" + " ".join(f"#{t}" for t in tags)
    return " ".join(f"#{t}" for t in tags)

def main():
    parser = argparse.ArgumentParser(description='Generate unique hashtag sets')
    parser.add_argument('--niche', type=str, choices=list(HASHTAG_POOLS.keys()), 
                        help='Niche category')
    parser.add_argument('--file', type=str, help='Custom hashtags file (one per line)')
    parser.add_argument('--sets', type=int, default=10, help='Number of unique sets')
    parser.add_argument('--count', type=int, default=10, help='Hashtags per set')
    parser.add_argument('--style', type=str, default='inline', 
                        choices=['inline', 'vertical', 'comment'],
                        help='Output format')
    parser.add_argument('--json', action='store_true', help='Output as JSON')
    parser.add_argument('--export', type=str, help='Export to file')
    
    args = parser.parse_args()
    
    # Get hashtag pool
    if args.file:
        pool = load_custom_hashtags(args.file)
        print(f"📁 Loaded {sum(len(v) for v in pool.values())} hashtags from {args.file}")
    elif args.niche:
        pool = HASHTAG_POOLS[args.niche]
        print(f"🏷️  Using {args.niche} hashtag pool")
    else:
        print("❌ Please specify --niche or --file")
        return
    
    # Generate sets
    print(f"🔄 Generating {args.sets} unique sets of {args.count} hashtags...\n")
    
    sets = generate_unique_sets(pool, args.sets, args.count)
    
    if args.json:
        output = {
            "niche": args.niche or "custom",
            "sets_generated": len(sets),
            "tags_per_set": args.count,
            "sets": [{"id": i+1, "hashtags": s} for i, s in enumerate(sets)]
        }
        print(json.dumps(output, indent=2))
    else:
        for i, tag_set in enumerate(sets, 1):
            print(f"━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
            print(f"Set #{i}")
            print(f"━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
            print(format_hashtags(tag_set, args.style))
            print()
    
    if args.export:
        with open(args.export, 'w') as f:
            for i, tag_set in enumerate(sets, 1):
                f.write(f"# Set {i}\n")
                f.write(format_hashtags(tag_set, args.style))
                f.write("\n\n")
        print(f"✅ Exported to {args.export}")
    
    # Stats
    all_tags = set()
    for s in sets:
        all_tags.update(s)
    
    print(f"📊 Generated {len(sets)} unique sets")
    print(f"🏷️  Unique hashtags used: {len(all_tags)}")

if __name__ == '__main__':
    main()
