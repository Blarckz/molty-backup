#!/usr/bin/env python3
"""
Generate captions and hashtags for posts
Usage: python caption-generator.py [niche: fitness|lifestyle|both]
"""

import random
import sys

HASHTAGS = {
    "fitness": [
        "#fitness", "#gym", "#workout", "#fitnessmotivation", "#fitspo",
        "#gymlife", "#healthylifestyle", "#fitnessjourney", "#fitgirl",
        "#gymmotivation", "#workoutmotivation", "#exercise", "#training",
        "#fitfam", "#health", "#fit", "#gymgirl", "#bodybuilding",
        "#personaltrainer", "#gains", "#strength", "#cardio", "#abs"
    ],
    "lifestyle": [
        "#lifestyle", "#aesthetic", "#mood", "#vibes", "#daily",
        "#fashion", "#ootd", "#style", "#beauty", "#selfcare",
        "#wellness", "#mindset", "#motivation", "#inspiration", "#goals",
        "#positivevibes", "#lifestyle", "#aesthetic", "#vibe", "#inspo",
        "#trending", "#viral", "#fyp", "#foryou", "#explore"
    ]
}

CAPTIONS = {
    "fitness": [
        "No excuses, just results 💪",
        "Sweat now, shine later ✨",
        "Strong is the new beautiful",
        "Progress, not perfection",
        "Your only limit is you",
        "Making gains, not excuses",
        "Earned, never given 🏋️",
        "The gym is my therapy",
        "Results happen over time, not overnight",
        "Discipline is choosing what you want most",
        "Every rep counts",
        "Be stronger than your excuses",
    ],
    "lifestyle": [
        "Main character energy ✨",
        "Living my best life",
        "Romanticize your life",
        "Good vibes only",
        "This is your sign",
        "That girl era 💅",
        "Soft life loading...",
        "Creating the life I want",
        "Glowing differently",
        "Self love club 💕",
        "Unbothered and thriving",
        "Plot twist: I am the moment",
    ]
}

CTAS = [
    "Link in bio 😏",
    "Save this for later 📌",
    "Tag someone who needs this",
    "Follow for more ✨",
    "Double tap if you agree 👆",
    "Comment your thoughts 👇",
    "Share with a friend who needs this",
]

def generate_hashtags(niche: str, count: int = 15) -> list:
    if niche == "both":
        pool = HASHTAGS["fitness"] + HASHTAGS["lifestyle"]
    else:
        pool = HASHTAGS.get(niche, HASHTAGS["fitness"])
    return random.sample(pool, min(count, len(pool)))

def generate_caption(niche: str) -> str:
    if niche == "both":
        pool = CAPTIONS["fitness"] + CAPTIONS["lifestyle"]
    else:
        pool = CAPTIONS.get(niche, CAPTIONS["fitness"])
    
    caption = random.choice(pool)
    cta = random.choice(CTAS)
    
    return f"{caption}\n\n{cta}"

def main():
    niche = sys.argv[1] if len(sys.argv) > 1 else "both"
    
    print("=== Caption Generator ===\n")
    
    # Generate 3 caption options
    print("📝 Caption Options:\n")
    for i in range(3):
        print(f"Option {i+1}:")
        print(generate_caption(niche))
        print()
    
    # Generate hashtag set
    print("# Hashtags (copy all):\n")
    hashtags = generate_hashtags(niche, 20)
    print(" ".join(hashtags))
    print()
    
    # Smaller set for stories
    print("# Hashtags (stories - smaller set):\n")
    print(" ".join(hashtags[:8]))

if __name__ == "__main__":
    main()
