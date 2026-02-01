# AI Character Consistency (2026)

> **TL;DR:** For single-persona strategy, your AI character must look identical across all content. Use IP-Adapter + InstantID for precise face lock, or Leonardo AI for easy cloud-based consistency.

**Updated:** 2026-02-01

---

## Why This Matters

Single-persona → 30 phones → 90-150 IG accounts → 1 OF.

The AI persona must look **identical** across all posts, reels, profile pics, stories.

Any facial drift = audience confusion = reduced conversion.

---

## The Problem

AI generators have no "memory" of your character. Each prompt = fresh interpretation.

Same prompt → different eyes, shifted hairstyle, altered proportions.

---

## Solutions

### Cloud Tools (Easy)

**Leonardo AI** ⭐ Recommended
- Upload few images, lock identity
- $12-48/mo
- Consistency: ★★★★☆
- Learning curve: Easy

**Midjourney --cref**
- Use `--cref [image URL]` in prompts
- $10-60/mo
- Consistency: ★★★☆☆
- Learning curve: Medium

**OpenArt**
- Character profiles persist across generations
- Free-$36/mo
- Consistency: ★★★★☆
- Learning curve: Easy

### Local Tools (Powerful, Free)

**InstantID + IP-Adapter (Stable Diffusion)**
- Best combo for precise face lock
- Consistency: ★★★★★
- Learning curve: Medium
- Cost: Free (run locally)

How it works:
1. Upload reference face → InsightFace extracts embedding
2. IP-Adapter conditions generation on reference
3. InstantID locks facial features
4. Vary pose, outfit, background freely

**LoRA Training**
- Train custom model on your character
- 5-20 reference images, ~30 min training
- Consistency: ★★★★★
- Ultimate control

---

## 3-Phase Approach

**Phase 1: Create Base Character**
1. Generate "hero" reference (front-facing, neutral)
2. Generate 4-8 variations (angles, expressions)
3. Pick best 5 that already match
4. These = your training set

**Phase 2: Lock Identity**

Easy path (Leonardo AI):
- Upload 5 reference images
- Generate new content with locked identity

Power path (Local):
- ComfyUI with InstantID + IP-Adapter
- Create workflow: reference face → any scene

Ultimate path (LoRA):
- Train on 5-20 images
- Trigger word = perfect consistency

**Phase 3: Content Production**
- Use locked character for all content
- Vary: outfits, poses, locations, activities
- Keep: face, body proportions, distinctive features

---

## Tips for Nano Banana Pro

- Include character description in every prompt
- Use "same woman from previous images"
- Reference specific features: "blue eyes, long blonde hair, slight smile"
- Generate sets together for better consistency

## Tips for Video (Kling, HeyGen)

- Always use same reference face
- Lip sync from consistent base video
- Don't change character between clips

## Tips for Stable Diffusion

- Checkpoint: SDXL or Juggernaut-XL for realism
- IP-Adapter weight: 0.5-0.8 (too high = copy, too low = drift)
- InstantID weight: 0.6-1.0
- Combine with OpenPose for body consistency

---

## Common Pitfalls

- **Style switching** — changing art style breaks consistency
- **Prompt variation** — different adjectives = different interpretation
- **Lighting extremes** — harsh lighting alters perceived features
- **Multiple characters** — adding people confuses identity
- **Extreme expressions** — can alter bone structure perception

---

## Action Items

- [ ] Decide: existing AI persona or create new?
- [ ] Generate 5-10 hero reference images
- [ ] Choose consistency method (Leonardo AI for speed)
- [ ] Test across 20+ generations before scaling
- [ ] Document character specs in bible
