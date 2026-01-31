#!/usr/bin/env python3
"""
Hashtag Generator - Generate hashtag sets for Instagram posts
Usage: python hashtag-generator.py [niche] [--count N]
"""

import sys
import random
from datetime import datetime

# Hashtag database by category
HASHTAGS = {
    "fitness_large": [
        "#Fitness", "#FitnessMotivation", "#FitnessModel", "#Workout", "#GymLife",
        "#FitGirls", "#GirlsWhoLift", "#StrongWomen", "#Gains", "#Physique",
        "#BodyGoals", "#FitnessJourney", "#FitLife", "#GymMotivation", "#InstaFit",
    ],
    "fitness_medium": [
        "#GymBabe", "#WorkoutVideo", "#LegDay", "#BootypBuilding", "#AbWorkout",
        "#FitnessBody", "#CurvyFit", "#ThickFit", "#HomeWorkout", "#HIITWorkout",
        "#FemaleAthlete", "#StrongIsSexy", "#FitChicks", "#WomenWhoLift", "#Athletic",
    ],
    "fitness_small": [
        "#FitAndThick", "#GymGirls", "#LeanBody", "#Toned", "#FitnessAddict",
        "#WorkoutTime", "#GymTime", "#LiftWeights", "#StrengthTraining", "#Cardio",
        "#FitFam", "#TrainHard", "#NeverGiveUp", "#FitGirlsOfIG", "#GymRat",
    ],
    "lifestyle_large": [
        "#Lifestyle", "#Beauty", "#Fashion", "#OOTD", "#StyleInspo",
        "#SelfLove", "#Confidence", "#GlowUp", "#DailyVibes", "#GoodVibes",
        "#Aesthetic", "#ContentCreator", "#DigitalCreator", "#LivingMyBestLife",
    ],
    "lifestyle_medium": [
        "#MorningRoutine", "#GetReadyWithMe", "#GRWM", "#SkinCare", "#SelfCare",
        "#MakeupLooks", "#FashionBlogger", "#BeautyTips", "#CozyVibes", "#ChillVibes",
        "#MainCharacterEnergy", "#Unbothered", "#BeYourself", "#Glam",
    ],
    "lifestyle_small": [
        "#Mood", "#Energy", "#Positivity", "#HappyVibes", "#GoodEnergy",
        "#BossLady", "#EmpoweredWomen", "#ConfidentWomen", "#Glamorous", "#Stunning",
        "#Gorgeous", "#BeautyQueen", "#NaturalBeauty", "#EffortlessStyle", "#Chic",
    ],
    "reels_discovery": [
        "#Reels", "#ReelsInstagram", "#ReelsViral", "#ReelsTrending", "#ViralReels",
        "#ExplorePage", "#Discover", "#FYP", "#Viral", "#Trending",
        "#InstaReels", "#ReelsOfTheDay", "#GoViral", "#TrendingReels",
    ],
    "yoga": [
        "#Yoga", "#YogaLife", "#YogaInspiration", "#YogaGirl", "#YogaPose",
        "#Flexibility", "#Stretching", "#YogaEveryDay", "#Namaste", "#YogaFlow",
        "#YogaPractice", "#YogaLove", "#YogaCommunity", "#MindBodySoul",
    ],
    "dance": [
        "#Dance", "#DanceVideo", "#Dancer", "#DanceReels", "#Dancing",
        "#DanceChallenge", "#Choreography", "#DanceCommunity", "#MoveYourBody",
        "#DanceMoves", "#DanceLife", "#DanceWithMe", "#DanceTrend",
    ],
}

def generate_hashtags(niche, count=30):
    """Generate a hashtag set for the given niche."""
    
    hashtags = []
    
    if niche == "fitness":
        # Mix from fitness categories + reels
        hashtags.extend(random.sample(HASHTAGS["fitness_large"], min(5, count//6)))
        hashtags.extend(random.sample(HASHTAGS["fitness_medium"], min(10, count//3)))
        hashtags.extend(random.sample(HASHTAGS["fitness_small"], min(10, count//3)))
        hashtags.extend(random.sample(HASHTAGS["reels_discovery"], min(5, count//6)))
        
    elif niche == "lifestyle":
        # Mix from lifestyle categories + reels
        hashtags.extend(random.sample(HASHTAGS["lifestyle_large"], min(5, count//6)))
        hashtags.extend(random.sample(HASHTAGS["lifestyle_medium"], min(10, count//3)))
        hashtags.extend(random.sample(HASHTAGS["lifestyle_small"], min(10, count//3)))
        hashtags.extend(random.sample(HASHTAGS["reels_discovery"], min(5, count//6)))
        
    elif niche == "mixed":
        # Mix of fitness and lifestyle
        hashtags.extend(random.sample(HASHTAGS["fitness_large"], min(4, count//8)))
        hashtags.extend(random.sample(HASHTAGS["fitness_medium"], min(6, count//5)))
        hashtags.extend(random.sample(HASHTAGS["lifestyle_large"], min(4, count//8)))
        hashtags.extend(random.sample(HASHTAGS["lifestyle_medium"], min(6, count//5)))
        hashtags.extend(random.sample(HASHTAGS["reels_discovery"], min(6, count//5)))
        
    elif niche == "yoga":
        hashtags.extend(random.sample(HASHTAGS["yoga"], min(12, count//3)))
        hashtags.extend(random.sample(HASHTAGS["fitness_medium"], min(8, count//4)))
        hashtags.extend(random.sample(HASHTAGS["lifestyle_medium"], min(5, count//6)))
        hashtags.extend(random.sample(HASHTAGS["reels_discovery"], min(5, count//6)))
        
    elif niche == "dance":
        hashtags.extend(random.sample(HASHTAGS["dance"], min(12, count//3)))
        hashtags.extend(random.sample(HASHTAGS["fitness_medium"], min(6, count//5)))
        hashtags.extend(random.sample(HASHTAGS["lifestyle_medium"], min(6, count//5)))
        hashtags.extend(random.sample(HASHTAGS["reels_discovery"], min(6, count//5)))
        
    else:
        # Default: mixed
        return generate_hashtags("mixed", count)
    
    # Remove duplicates and limit
    hashtags = list(dict.fromkeys(hashtags))[:count]
    
    return hashtags

def main():
    # Parse arguments
    niche = sys.argv[1] if len(sys.argv) > 1 else "mixed"
    count = 30
    
    for i, arg in enumerate(sys.argv):
        if arg == "--count" and i + 1 < len(sys.argv):
            count = int(sys.argv[i + 1])
    
    print(f"=== Hashtag Generator ===")
    print(f"Niche: {niche}")
    print(f"Count: {count}")
    print(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M')}")
    print()
    
    hashtags = generate_hashtags(niche, count)
    
    print(f"📋 Generated {len(hashtags)} hashtags:\n")
    
    # Print as single line for copy-paste
    print(" ".join(hashtags))
    print()
    
    # Print as formatted list
    print("📝 As list:")
    for i, tag in enumerate(hashtags, 1):
        print(f"  {i:2}. {tag}")
    
    print("\n" + "=" * 40)
    print(f"Available niches: fitness, lifestyle, mixed, yoga, dance")

if __name__ == "__main__":
    main()
