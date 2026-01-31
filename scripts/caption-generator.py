#!/usr/bin/env python3
"""
Caption Generator for Instagram/TikTok
Generates engaging captions with CTAs, emojis, and formatting.

Usage:
  python caption-generator.py --niche fitness --style motivational
  python caption-generator.py --hook "My morning routine" --cta save
  python caption-generator.py --bulk 10 --niche lifestyle
"""

import argparse
import random

# Caption templates by style
CAPTION_STYLES = {
    "motivational": [
        "Every day is a new chance to become who you want to be ✨",
        "Small steps lead to big changes 💪",
        "Your only limit is you 🔥",
        "Progress, not perfection 📈",
        "Trust the process 🙏",
        "You're stronger than you think 💫",
        "One day or day one? You decide 🎯",
        "Consistency is key 🔑",
    ],
    "educational": [
        "Here's what most people get wrong about {topic}... 👇",
        "Let me break this down for you 📝",
        "Save this for later! You'll need it 📌",
        "The truth about {topic} that no one talks about 🤫",
        "Quick tip that changed everything for me ⚡",
        "{number} things I wish I knew sooner about {topic} 💡",
    ],
    "relatable": [
        "Tell me I'm not the only one 😅",
        "POV: You finally figured it out 😌",
        "It's the little things ✨",
        "Living for moments like this 💕",
        "No caption needed, just vibes ☁️",
        "This > everything else 💯",
    ],
    "question": [
        "What's your go-to {topic}? 👇",
        "Which one are you? Comment below! 💬",
        "Agree or disagree? Let me know 🤔",
        "Has this ever happened to you? 😂",
        "Drop a {emoji} if you relate!",
        "What would you add to this list? 📝",
    ],
    "storytelling": [
        "Here's my story... 📖",
        "I never thought I'd be sharing this, but... 💭",
        "3 months ago I started {topic} and here's what happened 📈",
        "The moment that changed everything for me ✨",
        "Let me take you behind the scenes 🎬",
    ],
}

# CTAs (Call to Action)
CTAS = {
    "save": [
        "📌 Save this for later!",
        "💾 Bookmark this post!",
        "🔖 Save so you don't forget!",
        "📚 Save for your reference!",
    ],
    "share": [
        "📤 Share with someone who needs this!",
        "🔄 Tag a friend who'd love this!",
        "💌 Send this to your bestie!",
        "👥 Share with your squad!",
    ],
    "comment": [
        "💬 Drop your thoughts below!",
        "👇 Comment your favorite!",
        "🗣️ Tell me in the comments!",
        "💭 What do you think? Comment!",
    ],
    "follow": [
        "👉 Follow for more!",
        "🔔 Follow for daily tips!",
        "✨ Follow for more content like this!",
        "📱 Follow for your daily dose!",
    ],
    "link": [
        "🔗 Link in bio!",
        "👆 Check the link in bio!",
        "📲 Tap the link in bio!",
        "🌐 More at link in bio!",
    ],
}

# Niche-specific additions
NICHE_ADDITIONS = {
    "fitness": {
        "emojis": ["💪", "🏋️", "🔥", "⚡", "🎯", "💯", "🏃", "🥗"],
        "topics": ["workout", "gains", "fitness", "health", "gym", "training"],
        "hashtag_hint": "Add 5-8 fitness hashtags",
    },
    "lifestyle": {
        "emojis": ["✨", "🌿", "☕", "🌸", "💫", "🏠", "📚", "🧘"],
        "topics": ["routine", "self-care", "productivity", "wellness", "balance"],
        "hashtag_hint": "Add 5-8 lifestyle hashtags",
    },
    "beauty": {
        "emojis": ["💄", "✨", "💅", "🌸", "💕", "👄", "🪞", "💆"],
        "topics": ["skincare", "makeup", "glow", "beauty routine", "self-care"],
        "hashtag_hint": "Add 5-8 beauty hashtags",
    },
    "fashion": {
        "emojis": ["👗", "✨", "👠", "🛍️", "💃", "🧥", "👜", "💎"],
        "topics": ["outfit", "style", "look", "wardrobe", "fashion"],
        "hashtag_hint": "Add 5-8 fashion hashtags",
    },
}

def generate_caption(
    niche: str = "lifestyle",
    style: str = "motivational",
    hook: str = None,
    cta: str = None,
    include_hashtag_hint: bool = True
) -> str:
    """Generate a single caption."""
    
    niche_data = NICHE_ADDITIONS.get(niche, NICHE_ADDITIONS["lifestyle"])
    
    # Start with hook or template
    if hook:
        caption = hook
    else:
        templates = CAPTION_STYLES.get(style, CAPTION_STYLES["motivational"])
        caption = random.choice(templates)
        
        # Fill in placeholders
        caption = caption.replace("{topic}", random.choice(niche_data["topics"]))
        caption = caption.replace("{number}", str(random.choice([3, 5, 7, 10])))
        caption = caption.replace("{emoji}", random.choice(niche_data["emojis"]))
    
    # Add line breaks for readability
    parts = [caption]
    
    # Add CTA if specified
    if cta:
        cta_options = CTAS.get(cta, CTAS["save"])
        parts.append("")
        parts.append(random.choice(cta_options))
    
    # Add hashtag hint
    if include_hashtag_hint:
        parts.append("")
        parts.append(f"[{niche_data['hashtag_hint']}]")
    
    return "\n".join(parts)

def generate_bulk(count: int, niche: str) -> list:
    """Generate multiple unique captions."""
    captions = []
    styles = list(CAPTION_STYLES.keys())
    ctas = list(CTAS.keys())
    
    for i in range(count):
        style = styles[i % len(styles)]
        cta = ctas[i % len(ctas)]
        caption = generate_caption(niche=niche, style=style, cta=cta)
        captions.append({
            "id": i + 1,
            "style": style,
            "cta": cta,
            "caption": caption
        })
    
    return captions

def print_caption(caption: str, index: int = None):
    """Print a formatted caption."""
    if index:
        print(f"\n{'━'*50}")
        print(f"Caption #{index}")
        print(f"{'━'*50}")
    print(caption)
    print()

def main():
    parser = argparse.ArgumentParser(description='Generate Instagram/TikTok captions')
    parser.add_argument('--niche', type=str, default='lifestyle',
                        choices=['fitness', 'lifestyle', 'beauty', 'fashion'],
                        help='Content niche')
    parser.add_argument('--style', type=str, default='motivational',
                        choices=list(CAPTION_STYLES.keys()),
                        help='Caption style')
    parser.add_argument('--hook', type=str, help='Custom opening hook')
    parser.add_argument('--cta', type=str, choices=list(CTAS.keys()),
                        help='Call to action type')
    parser.add_argument('--bulk', type=int, help='Generate multiple captions')
    parser.add_argument('--no-hashtag-hint', action='store_true',
                        help='Omit hashtag reminder')
    
    args = parser.parse_args()
    
    print(f"📝 CAPTION GENERATOR - {args.niche.upper()}")
    print("="*50)
    
    if args.bulk:
        captions = generate_bulk(args.bulk, args.niche)
        for c in captions:
            print(f"\n{'━'*50}")
            print(f"#{c['id']} | Style: {c['style']} | CTA: {c['cta']}")
            print(f"{'━'*50}")
            print(c['caption'])
    else:
        caption = generate_caption(
            niche=args.niche,
            style=args.style,
            hook=args.hook,
            cta=args.cta,
            include_hashtag_hint=not args.no_hashtag_hint
        )
        print_caption(caption)
    
    print("="*50)
    print("💡 Tip: Customize and add your personal touch!")

if __name__ == '__main__':
    main()
