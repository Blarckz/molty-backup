#!/usr/bin/env python3
"""
Content Ideas Generator for AI Influencer Operation
Generates themed content ideas based on niche, trends, and engagement patterns.

Usage:
  python content-ideas-generator.py --niche fitness --count 20
  python content-ideas-generator.py --niche lifestyle --week
  python content-ideas-generator.py --trending
"""

import argparse
import random
from datetime import datetime, timedelta
import json

# Content templates by niche
CONTENT_TEMPLATES = {
    "fitness": {
        "hooks": [
            "Stop doing {exercise} wrong - here's the fix",
            "I did {exercise} for 30 days - results shocked me",
            "Why {myth} is killing your gains",
            "The {time} workout that changed my body",
            "{number} mistakes beginners make at the gym",
            "POV: You finally nail {exercise}",
            "Gym crush watching me do {exercise}",
            "When someone asks for gym advice",
            "This {exercise} hack will change your life",
            "Day {number} of my fitness journey",
        ],
        "exercises": ["squats", "deadlifts", "push-ups", "pull-ups", "lunges", 
                     "planks", "burpees", "hip thrusts", "rows", "bench press"],
        "myths": ["cardio burns muscle", "lifting makes women bulky", 
                 "you need protein immediately after workout", "crunches give abs",
                 "more sweat = better workout"],
        "formats": ["tutorial", "transformation", "day-in-life", "myth-bust", 
                   "workout-routine", "before-after", "tips-list", "reaction"],
    },
    "lifestyle": {
        "hooks": [
            "My {time} routine that changed everything",
            "{number} things I stopped buying",
            "How I organize my {item}",
            "Aesthetic {activity} vlog",
            "Things that just make sense",
            "Small changes, big impact",
            "POV: You have your life together",
            "Living alone diaries",
            "Romanticizing my {activity}",
            "That girl morning routine",
        ],
        "activities": ["morning", "evening", "Sunday reset", "self-care", 
                      "productivity", "cleaning", "cooking", "journaling"],
        "items": ["closet", "kitchen", "desk", "bathroom", "skincare"],
        "formats": ["vlog", "routine", "haul", "organization", "tips", 
                   "day-in-life", "aesthetic", "asmr"],
    },
    "beauty": {
        "hooks": [
            "This {product} changed my skin",
            "Get ready with me for {event}",
            "{number}-step routine for {result}",
            "Products I regret buying vs love",
            "Dupes that are better than the original",
            "POV: Your makeup actually lasts all day",
            "Skincare mistakes I made so you don't have to",
            "Testing viral {product}",
            "My holy grail {category} products",
            "How I cleared my {skin_issue}",
        ],
        "products": ["serum", "moisturizer", "foundation", "mascara", "lip gloss"],
        "events": ["date night", "work", "brunch", "party", "everyday"],
        "categories": ["skincare", "makeup", "haircare", "bodycare"],
        "skin_issues": ["acne", "dark circles", "texture", "hyperpigmentation"],
        "formats": ["tutorial", "grwm", "review", "comparison", "routine", "haul"],
    },
    "fashion": {
        "hooks": [
            "Outfit ideas for {occasion}",
            "How to style {item} {number} ways",
            "Building a capsule wardrobe",
            "Thrift flip transformation",
            "POV: You found the perfect {item}",
            "Wardrobe staples everyone needs",
            "Styling trends for {season}",
            "Affordable alternatives to {brand}",
            "What I'd wear to {event}",
            "Fashion mistakes to avoid",
        ],
        "items": ["jeans", "blazer", "white shirt", "little black dress", "sneakers"],
        "occasions": ["work", "date night", "brunch", "travel", "casual day"],
        "seasons": ["spring", "summer", "fall", "winter"],
        "formats": ["outfit-ideas", "styling-tips", "haul", "lookbook", "transition"],
    },
}

# Trending content formats (cross-niche)
TRENDING_FORMATS = [
    {"name": "POV videos", "description": "First-person perspective storytelling"},
    {"name": "Get Ready With Me", "description": "Routine while chatting with audience"},
    {"name": "Day in my life", "description": "Aesthetic daily vlog format"},
    {"name": "Before/After", "description": "Transformation reveals"},
    {"name": "Storytime", "description": "Personal anecdote with visual B-roll"},
    {"name": "Tutorial with twist", "description": "How-to with unexpected element"},
    {"name": "Duet/Stitch reactions", "description": "React to trending content"},
    {"name": "Silent ASMR style", "description": "No talking, satisfying visuals/sounds"},
    {"name": "Talking head + captions", "description": "Direct to camera with text overlay"},
    {"name": "Photo slideshow", "description": "Images with trending audio"},
]

# Weekly themes
WEEKLY_THEMES = {
    "Monday": "Motivation Monday - transformation, goals, fresh start",
    "Tuesday": "Tutorial Tuesday - how-to, educational content",
    "Wednesday": "Wellness Wednesday - self-care, mental health, balance",
    "Thursday": "Throwback Thursday - journey, progress, old vs new",
    "Friday": "Fun Friday - lighter content, trends, entertainment",
    "Saturday": "Saturday vibes - aesthetic, lifestyle, leisure",
    "Sunday": "Sunday reset - prep, organization, reflection",
}

def generate_hook(niche: str) -> dict:
    """Generate a content hook for the given niche."""
    templates = CONTENT_TEMPLATES.get(niche, CONTENT_TEMPLATES["lifestyle"])
    
    hook = random.choice(templates["hooks"])
    
    # Fill in placeholders
    replacements = {
        "{exercise}": random.choice(templates.get("exercises", ["activity"])),
        "{myth}": random.choice(templates.get("myths", ["common belief"])),
        "{time}": random.choice(["5-minute", "10-minute", "morning", "evening"]),
        "{number}": str(random.choice([3, 5, 7, 10, 30])),
        "{item}": random.choice(templates.get("items", ["stuff"])),
        "{activity}": random.choice(templates.get("activities", ["life"])),
        "{product}": random.choice(templates.get("products", ["product"])),
        "{event}": random.choice(templates.get("events", templates.get("occasions", ["event"]))),
        "{category}": random.choice(templates.get("categories", ["beauty"])),
        "{skin_issue}": random.choice(templates.get("skin_issues", ["skin concern"])),
        "{occasion}": random.choice(templates.get("occasions", ["everyday"])),
        "{season}": random.choice(templates.get("seasons", ["this season"])),
        "{brand}": random.choice(["designer", "luxury", "high-end"]),
        "{result}": random.choice(["glowing skin", "flawless makeup", "clear skin"]),
    }
    
    for placeholder, value in replacements.items():
        hook = hook.replace(placeholder, value)
    
    return {
        "hook": hook,
        "format": random.choice(templates.get("formats", ["video"])),
        "niche": niche,
    }

def generate_weekly_calendar(niche: str) -> list:
    """Generate a week's worth of content ideas."""
    calendar = []
    today = datetime.now()
    
    for i in range(7):
        date = today + timedelta(days=i)
        day_name = date.strftime("%A")
        
        idea = generate_hook(niche)
        idea["date"] = date.strftime("%Y-%m-%d")
        idea["day"] = day_name
        idea["theme"] = WEEKLY_THEMES.get(day_name, "General content")
        
        calendar.append(idea)
    
    return calendar

def print_ideas(ideas: list, verbose: bool = False):
    """Print content ideas in readable format."""
    for i, idea in enumerate(ideas, 1):
        print(f"\n{'─'*50}")
        print(f"#{i}")
        if "date" in idea:
            print(f"📅 {idea['date']} ({idea['day']})")
            print(f"🎯 Theme: {idea['theme']}")
        print(f"💡 Hook: {idea['hook']}")
        print(f"🎬 Format: {idea['format']}")
        if verbose:
            print(f"📂 Niche: {idea['niche']}")

def main():
    parser = argparse.ArgumentParser(description='Generate content ideas')
    parser.add_argument('--niche', type=str, default='lifestyle',
                        choices=list(CONTENT_TEMPLATES.keys()),
                        help='Content niche')
    parser.add_argument('--count', type=int, default=10, help='Number of ideas')
    parser.add_argument('--week', action='store_true', help='Generate weekly calendar')
    parser.add_argument('--trending', action='store_true', help='Show trending formats')
    parser.add_argument('--json', action='store_true', help='Output as JSON')
    parser.add_argument('--verbose', action='store_true', help='Show more details')
    
    args = parser.parse_args()
    
    if args.trending:
        print("🔥 TRENDING CONTENT FORMATS 2026")
        print("="*50)
        for fmt in TRENDING_FORMATS:
            print(f"\n• {fmt['name']}")
            print(f"  {fmt['description']}")
        return
    
    if args.week:
        print(f"📅 WEEKLY CONTENT CALENDAR - {args.niche.upper()}")
        print("="*50)
        ideas = generate_weekly_calendar(args.niche)
    else:
        print(f"💡 CONTENT IDEAS - {args.niche.upper()}")
        print("="*50)
        ideas = [generate_hook(args.niche) for _ in range(args.count)]
    
    if args.json:
        print(json.dumps(ideas, indent=2))
    else:
        print_ideas(ideas, args.verbose)
    
    print(f"\n{'='*50}")
    print(f"Generated {len(ideas)} content ideas for {args.niche}")

if __name__ == '__main__':
    main()
