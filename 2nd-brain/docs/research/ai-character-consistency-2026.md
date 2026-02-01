# AI Character Consistency Techniques (2026)

## Why This Matters for Single-Persona Strategy

For Petar's single-persona → 30 phones → 90-150 IG accounts → 1 OF strategy, character consistency is **critical**. The AI-generated persona must look identical across:
- All IG posts (static images)
- Reels and video content
- Profile pictures
- Story content

Any facial drift = audience confusion = reduced conversion.

---

## The Core Problem

AI image generators (Midjourney, DALL·E, Stable Diffusion) were built to create **one image per prompt**. They have no "memory" of your character between generations. Each new prompt = fresh interpretation.

**Result:** Same character prompt → different eyes, shifted hairstyle, altered proportions.

## 2024-2025 Breakthroughs

### 1. Character Reference Features
- **Midjourney**: `--cref` parameter introduced 2024
- **Leonardo AI**: Character Reference mode (upload few images, lock identity)
- **OpenArt**: Character profiles that persist across generations

### 2. IP-Adapter & InstantID (Stable Diffusion)
The power combo for local/ComfyUI workflows:
- **IP-Adapter**: Image Prompt Adapter - conditions generation on reference image
- **InstantID**: Face-specific conditioning using InsightFace embeddings
- **Combined**: Generate any pose/outfit while maintaining exact face

**Workflow:**
1. Upload reference face → InsightFace extracts embedding
2. IP-Adapter conditions the generation
3. InstantID locks facial features
4. Vary pose, outfit, background freely

**ComfyUI nodes:** `ComfyUI_IPAdapter_plus`, `ComfyUI_InstantID`

### 3. LoRA Training
For ultimate consistency, train a custom LoRA on your character:
- 5-20 reference images
- ~30 min training
- Use trigger word in prompts
- Works across any pose/scene

### 4. Purpose-Built Platforms
- **Neolemon**: Built specifically for consistent cartoon characters
- **ConsistentCharacter.ai**: One-upload consistency
- **Getimg.ai**: Quick model training for mascots/avatars

---

## Tool Comparison

| Tool | Best For | Consistency | Learning Curve | Cost |
|------|----------|-------------|----------------|------|
| **Leonardo AI** | All-around | ★★★★☆ | Easy | $12-48/mo |
| **Midjourney --cref** | Stylized/cinematic | ★★★☆☆ | Medium | $10-60/mo |
| **Stable Diffusion + LoRA** | Full control | ★★★★★ | Hard | Free (local) |
| **InstantID + IP-Adapter** | Precise face lock | ★★★★★ | Medium | Free (local) |
| **Neolemon** | Cartoon/children's books | ★★★★★ | Easy | $29/mo |
| **OpenArt** | Multi-style versatility | ★★★★☆ | Easy | Free-$36/mo |

---

## Recommended Approach for Single Persona

### Phase 1: Create Base Character
1. Generate "hero" reference image (front-facing, neutral pose)
2. Generate 4-8 variations (different angles, expressions)
3. Select best 5 that are already consistent
4. These become your "training set"

### Phase 2: Lock Identity
**Option A - Cloud (Easy)**
- Use Leonardo AI Character Reference
- Upload 5 reference images
- Generate new content with locked identity

**Option B - Local (Powerful)**
- Set up ComfyUI with InstantID + IP-Adapter
- Create workflow: reference face → any scene
- Full control, no monthly cost

**Option C - Train LoRA (Ultimate)**
- Use Civitai or local training
- Train on your 5-20 best images
- Trigger word gives perfect consistency

### Phase 3: Content Production
- Use locked character for all IG content
- Same face across posts, reels, stories
- Vary: outfits, poses, locations, activities
- Keep: face, body proportions, distinctive features

---

## Technical Tips

### For Nano Banana Pro (Google Gemini)
- Include character description in every prompt
- Use "same woman from previous images"
- Reference specific features: "blue eyes, long blonde hair, slight smile"
- Generate sets of images together

### For Video (Kling, HeyGen)
- Always use same reference face for video generation
- Lip sync from consistent base video
- Avoid changing character between video clips

### For Stable Diffusion
- **Checkpoint**: SDXL or Juggernaut-XL for realism
- **IP-Adapter weight**: 0.5-0.8 (too high = copy, too low = drift)
- **InstantID weight**: 0.6-1.0
- **Combine with pose control** (OpenPose) for body consistency

---

## Common Pitfalls

1. **Style switching**: Changing art styles breaks consistency
2. **Prompt variation**: Different adjectives = different interpretation
3. **Lighting extremes**: Harsh lighting alters perceived features
4. **Multiple characters**: Adding people confuses identity
5. **Aging/expression**: Extreme expressions can alter bone structure

---

## Resources

- [Leonardo AI Character Reference](https://leonardo.ai)
- [Midjourney Docs - Character Reference](https://docs.midjourney.com/hc/en-us/articles/32162917505293-Character-Reference)
- [ComfyUI_InstantID GitHub](https://github.com/cubiq/ComfyUI_InstantID)
- [ComfyUI_IPAdapter_plus GitHub](https://github.com/cubiq/ComfyUI_IPAdapter_plus)
- [Civitai LoRA Training](https://civitai.com)

---

## Action Items for Petar

- [ ] Decide character: existing AI persona or create new?
- [ ] Generate 5-10 hero reference images
- [ ] Choose consistency method (Leonardo AI recommended for speed)
- [ ] Test consistency across 20+ generations before scaling
- [ ] Document character specs in character bible

*Created: 2026-02-01 | Night shift research*
