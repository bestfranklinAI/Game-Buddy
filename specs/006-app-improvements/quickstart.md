# Quickstart: App Improvements Implementation

**Feature**: 006-app-improvements  
**Date**: January 1, 2026  
**Estimated Time**: 4-6 hours  
**Prerequisites**: p5.js, Zustand, Web Speech API support in browser.

## Overview
Implement minor improvements to enhance user experience: better onboarding, encouraging voice, and game-specific fixes. Focus on voiceover and animations for engagement.

## Step 1: Update Game Settings (30 min)
1. Extend `src/store/useStore.ts` with new settings from `contracts/GameSettings.ts`.
2. Add UI controls in `src/components/Settings/` for bubble speed, question count, motion sensitivity.
3. Ensure persistence via Zustand.

## Step 2: Implement Onboarding (1 hour)
1. Create `Onboarding.tsx` component with countdown timer and animated instructions.
2. Use p5.js for graphics (e.g., hand motion demo).
3. Integrate into `App.tsx` before game start.

## Step 3: Enhance Voice Feedback (1 hour)
1. Update `src/utils/speech.ts` with `VoiceConfiguration` contract.
2. Select encouraging voices from Web Speech API.
3. Modify scripts in game modes (e.g., `AppleCatcherMode.ts`) to use positive phrases.
4. Test on different browsers for voice quality.

## Step 4: Improve Arithmetic Rain (45 min)
1. Make bubble speed configurable via settings.
2. Add prominent question pop-up in center of screen.
3. Ensure question count setting is respected.

## Step 5: Update Bubble Popper (30 min)
1. Modify label speech to skip "face" (e.g., "lion" instead of "lion face").

## Step 6: Enhance Air Tracer (1 hour)
1. Add pen visual indicator in `AirTracerMode.ts`.
2. Expand shapes using `ShapeLibrary` contract.
3. Implement easing animations for smoother drawing feedback.

## Step 7: Fix Counting Basket (45 min)
1. Display score consistently in top box.
2. Adjust motion sensor sensitivity based on settings.

## Step 8: Optimize Animations (1 hour)
1. Add easing functions to `Sketch.ts` (ease-out for movements).
2. Use `deltaTime` for frame-independent animations.
3. Implement offscreen canvases for backgrounds.
4. Test FPS on mobile devices.

## Testing
- Run on mobile/tablet for performance.
- Test voice on different devices.
- Validate settings persistence.
- Ensure 60 FPS animations.

## Resources
- Research: [research.md](research.md)
- Contracts: [contracts/](contracts/)
- Data Model: [data-model.md](data-model.md)