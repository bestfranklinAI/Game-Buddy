# Quickstart: Counting Basket AR Game

## Development Setup

1. **Branch**: Ensure you are on `004-counting-basket-ar`.
2. **Dependencies**: Run `npm install` to ensure `ml5.js` and `p5.js` are available.
3. **Run**: `npm run dev` to start the development server.

## Implementation Steps

### 1. Update Store
Add `countingGame` settings to `src/store/useStore.ts`.
```typescript
countingGame: {
  questions: 10,
  minObjects: 5,
  maxObjects: 15,
  pinchThreshold: 40
}
```

### 2. Implement Pinch Detection
Update `src/components/Game/VisionEngine.ts` to export hand landmarks and a `isPinching()` utility.

### 3. Create Game Mode
Create `src/components/Game/Modes/CountingBasketMode.ts` extending `BaseGameMode`.
- Implement `setup()` to initialize the first question.
- Implement `update()` to handle hand tracking and object physics.
- Implement `draw()` to render the video, objects, and basket.

### 4. Add UI Elements
Update `src/components/Game/UI/HUD.tsx` to show the counting progress (e.g., "Question 1/10: 3/8 objects").

## Testing the Pinch Gesture
1. Open the game.
2. Ensure your hand is visible.
3. Bring thumb and index finger together.
4. Verify the "grab" visual feedback on an object.
5. Move the hand to the right and release.
