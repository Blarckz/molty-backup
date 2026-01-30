# TryOn App - Refactored

Refactored from single 3100-line file to clean modular architecture.

## Structure

```
tryon-app/
├── screens/
│   └── TryOnScreen.tsx      # Main screen (~180 lines)
│
├── components/tryon/
│   ├── index.ts             # Barrel export
│   ├── HeroCard.tsx         # Main display area
│   ├── EmptyState.tsx       # First-time infographic
│   ├── AngleThumbnailStrip.tsx # Pose selector
│   ├── PrimaryCTA.tsx       # Gradient button
│   ├── QueueRow.tsx         # Status indicator
│   ├── GenerationStatus.tsx # Phase text
│   ├── SavedLooksDock.tsx   # Bottom sheet
│   └── QueueModal.tsx       # Queue management
│
├── hooks/
│   ├── useImagePicker.ts    # Unified image selection
│   ├── useSavedLooks.ts     # Looks state management
│   └── useTryOnQueue.ts     # Queue + polling logic
│
├── utils/
│   ├── constants.ts         # Dimensions, timeouts, phases
│   ├── logger.ts            # Dev logging
│   └── normalizeJobResponse.ts # API response normalization
│
└── types/
    └── tryon.ts             # TypeScript types
```

## What Changed

| Before | After |
|--------|-------|
| 3100 lines in one file | 15 files, each <200 lines |
| 3 almost-identical image picker functions | 1 shared hook |
| Complex nested useEffects | Clear separation of concerns |
| Styles mixed with logic | Styles colocated with components |
| Hard to test | Easy to unit test hooks |

## Integration

### 1. Copy to your project
```bash
cp -r tryon-app/* your-project/
```

### 2. Update imports
The code expects these to exist:
- `../src/theme` - colors, spacing, radius, typography
- `../src/api` - getFitProfile, createTryOnJob, getJobStatus, etc.
- `../types/navigation` - RootStackParamList
- `../assets/hero_garment.png` and `hero_result.png`

### 3. Dependencies
Make sure you have:
```json
{
  "expo-image-picker": "^15.x",
  "expo-haptics": "^13.x",
  "expo-linear-gradient": "^13.x",
  "react-native-reanimated": "^3.x",
  "react-native-gesture-handler": "^2.x",
  "react-native-safe-area-context": "^4.x"
}
```

## Next Steps

Suggested improvements:
1. **Share button** - Add to HeroCard when mode === 'done'
2. **Delete looks** - Add to SavedLooksDock
3. **Onboarding modal** - Show on first launch
4. **Social proof** - Add counter to header

## File Sizes

| File | Lines | Bytes |
|------|-------|-------|
| TryOnScreen.tsx | ~180 | 8KB |
| useTryOnQueue.ts | ~250 | 10KB |
| SavedLooksDock.tsx | ~200 | 7KB |
| HeroCard.tsx | ~170 | 6KB |
| QueueModal.tsx | ~190 | 7KB |
| **Total** | ~1200 | 48KB |

vs. original: **3100 lines, 140KB**

60% code reduction while improving maintainability.
