#!/usr/bin/env python3
"""
Content Idea Generator - Random viral hook + content type combinations
Usage: python content-ideas.py [count]
"""

import random
import sys

HOOKS = [
    "If you're seeing this...",
    "You won't believe...",
    "How I did this in [time]...",
    "Here's why...",
    "Things you didn't know about...",
    "What happens if you...",
    "Before you [action], watch this",
    "Here's a secret...",
    "Only 1% of people know...",
    "Stop doing this...",
    "POV: You...",
    "This is your sign to...",
    "Nobody talks about...",
    "Watch until the end...",
]

FITNESS_TOPICS = [
    "squat form", "ab exercises", "protein timing", "gym mistakes",
    "workout splits", "recovery tips", "muscle building", "fat loss",
    "morning workouts", "home exercises", "no equipment workout",
    "gym motivation", "transformation", "consistency", "meal prep"
]

LIFESTYLE_TOPICS = [
    "morning routine", "glow up tips", "aesthetic room", "self care",
    "productivity hacks", "outfit ideas", "skincare routine", "daily habits",
    "confidence tips", "main character energy", "romanticize life",
    "healthy habits", "self improvement", "getting your life together"
]

CONTENT_TYPES = [
    "Tutorial/How-to",
    "Transformation/Before-After",
    "POV/Relatable moment",
    "Myth-busting",
    "Day in my life",
    "Get ready with me",
    "Quick tip",
    "Motivation/Inspiration",
]

def generate_idea():
    hook = random.choice(HOOKS)
    topic = random.choice(FITNESS_TOPICS + LIFESTYLE_TOPICS)
    content_type = random.choice(CONTENT_TYPES)
    
    # Combine hook with topic
    if "[time]" in hook:
        hook = hook.replace("[time]", random.choice(["2 weeks", "30 days", "1 week", "5 minutes"]))
    if "[action]" in hook:
        hook = hook.replace("[action]", random.choice(["start", "buy this", "try this", "do another rep"]))
    
    return {
        "hook": hook,
        "topic": topic,
        "type": content_type,
        "full": f"{hook} {topic}"
    }

def main():
    count = int(sys.argv[1]) if len(sys.argv) > 1 else 5
    
    print("=== Content Ideas ===\n")
    for i in range(count):
        idea = generate_idea()
        print(f"{i+1}. [{idea['type']}]")
        print(f"   Hook: \"{idea['full']}\"")
        print()

if __name__ == "__main__":
    main()
