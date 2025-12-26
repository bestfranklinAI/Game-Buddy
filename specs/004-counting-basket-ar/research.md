# Research: Counting Basket AR Game

## ml5.js Hand Landmarks & Pinch Detection

### Decision: Use `ml5.handPose` for landmark detection.
**Rationale**: `ml5.js` provides a high-level API for MediaPipe's HandPose model, which is efficient and accurate for real-time hand tracking in the browser.
**Alternatives considered**: 
- `ml5.bodyPix`: Too heavy for just hand tracking.
- Raw MediaPipe: More complex to integrate with p5.js compared to ml5.js.

### Pinch Gesture Implementation
**Decision**: Calculate Euclidean distance between `index_finger_tip` (landmark 8) and `thumb_tip` (landmark 4).
**Rationale**: These are the standard landmarks for pinch detection. A threshold of ~30-50 pixels (adjustable in settings) is typically effective for "grab" actions.
**Findings**:
- Landmark 4: Thumb Tip
- Landmark 8: Index Finger Tip
- Distance Formula: `sqrt((x2-x1)^2 + (y2-y1)^2)`

## AR Overlay & Performance

### Decision: Use `p5.js` `image()` function to draw the video feed as the first layer in the `draw()` loop.
**Rationale**: This ensures the video is always the background, and all game objects are rendered on top, creating the AR effect.
**Findings**:
- To maintain 30+ FPS, the video resolution should be capped (e.g., 640x480) if performance drops.
- `ml5.handPose` runs asynchronously; game logic must handle cases where landmarks are not yet available.

## Game Logic & State

### Decision: Extend `BaseGameMode` and implement a `CountingBasketMode` class.
**Rationale**: Follows the existing architecture for game modes (`AppleCatcherMode`, `AirTracerMode`, etc.).
**Findings**:
- `GameManager` will need to handle the transition between the 10 questions.
- Randomization logic: `Math.floor(Math.random() * (15 - 5 + 1)) + 5`.

## Best Practices for SEN

### Decision: Implement "Magnetic" Grabbing.
**Rationale**: To account for "fat fingers" or motor control challenges, the object should "snap" to the hand if the pinch occurs within a generous radius (e.g., 60px) of the object.
**Findings**:
- Visual feedback (glow/scale) is crucial when an object is successfully grabbed.
- Auditory feedback (pop/ding) when an object is placed in the basket.
