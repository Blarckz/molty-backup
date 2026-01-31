#!/usr/bin/env python3
"""
Subreddit Finder - Find relevant subreddits for promotion
Usage: python subreddit-finder.py [niche]
"""

import sys

# Curated subreddit lists by niche
SUBREDDITS = {
    "fitness": [
        ("r/FitNakedGirls", "850k", "Fitness + NSFW", "verification"),
        ("r/fitgirls", "1.2M", "Athletic women", "SFW-ish"),
        ("r/AthleticBabes", "300k", "Athletic bodies", "verification"),
        ("r/hardbodies", "600k", "Muscular women", "open"),
        ("r/GymBabes", "150k", "Gym content", "verification"),
        ("r/FlexiGirls", "200k", "Flexible fitness", "open"),
    ],
    "petite": [
        ("r/PetiteGoneWild", "1.5M", "Small body types", "verification"),
        ("r/xsmallgirls", "800k", "Extra small", "open"),
        ("r/TinyTits", "600k", "Small chest", "open"),
        ("r/skinnytail", "300k", "Slim bodies", "open"),
        ("r/funsized", "400k", "Short and petite", "verification"),
    ],
    "curvy": [
        ("r/curvy", "1.8M", "Curvy bodies", "verification"),
        ("r/thick", "900k", "Thick women", "open"),
        ("r/BustyPetite", "1.2M", "Big chest small frame", "verification"),
        ("r/Stacked", "1.4M", "Large chest", "verification"),
        ("r/BiggerThanYouThought", "1.1M", "Surprise reveals", "verification"),
    ],
    "lifestyle": [
        ("r/RealGirls", "2.5M", "Natural amateur", "verification"),
        ("r/AmateurBeauty", "400k", "Natural beauty", "open"),
        ("r/NextDoorGirls", "300k", "Girl next door", "open"),
        ("r/GoneMild", "900k", "Tasteful content", "verification"),
        ("r/gonemild", "900k", "Teasing content", "verification"),
    ],
    "general": [
        ("r/gonewild", "4.2M", "Original NSFW", "verification"),
        ("r/OnlyFans101", "2M", "OF promotion allowed", "open"),
        ("r/onlyfansgirls101", "500k", "OF creators", "open"),
        ("r/Nudes", "1.5M", "General nudes", "open"),
        ("r/Nude_Selfie", "800k", "Selfies", "open"),
    ],
}

def find_subreddits(niche):
    """Find subreddits for a given niche."""
    niche = niche.lower()
    
    if niche in SUBREDDITS:
        return SUBREDDITS[niche]
    elif niche == "all":
        all_subs = []
        for subs in SUBREDDITS.values():
            all_subs.extend(subs)
        return all_subs
    else:
        # Search across all niches
        results = []
        for category, subs in SUBREDDITS.items():
            for sub in subs:
                if niche in sub[0].lower() or niche in sub[2].lower():
                    results.append(sub)
        return results

def main():
    niche = sys.argv[1] if len(sys.argv) > 1 else "all"
    
    print(f"=== Subreddits for: {niche} ===\n")
    
    if niche == "all":
        for category, subs in SUBREDDITS.items():
            print(f"\n📁 {category.upper()}")
            print("-" * 50)
            for sub, members, desc, verify in subs:
                v_icon = "✓" if verify == "verification" else " "
                print(f"  {v_icon} {sub:<25} {members:>8} | {desc}")
    else:
        subs = find_subreddits(niche)
        if subs:
            print(f"Found {len(subs)} subreddits:\n")
            for sub, members, desc, verify in subs:
                v_icon = "✓ Verified" if verify == "verification" else "  Open"
                print(f"  {sub:<25} {members:>8} | {desc}")
                print(f"    {v_icon}")
                print()
        else:
            print(f"No subreddits found for '{niche}'")
            print("\nAvailable niches: fitness, petite, curvy, lifestyle, general")
    
    print("\n" + "=" * 50)
    print("✓ = Verification required (higher quality, less competition)")
    print("Tip: Start with verified subs for better results")

if __name__ == "__main__":
    main()
