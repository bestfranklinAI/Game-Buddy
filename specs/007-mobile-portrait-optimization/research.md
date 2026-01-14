# Research: Mobile Portrait Coordinate Mapping & Responsiveness

## Findings

### 1. Coordinate Mirroring & ml5.js
- **Observation**: `VisionEngine.ts` uses `flipped: true` in the `ml5.handPose` profile.
- **ml5.js Behavior**: In ml5 v2, `flipped: true` typically handles the mirroring of keypoints to match a mirrored video feed.
- **Issue**: If it "works perfectly on laptop", it means the mirroring is currently consistent between the video drawing and the tracking data on those platforms.
- **Mobile Difference**: Mobile browsers often handle camera orientation differently. Some might provide a 4:3 landscape stream even in portrait mode, while others might provide a rotated 3:4 stream.

### 2. Video Dimensions on Mobile
- **Observation**: `this.video.size(640, 480)` is hardcoded.
- **Issue**: On many mobile devices, requesting `640x480` in portrait mode results in a `480x640` video (portrait) OR a `640x480` video that the browser "smartly" fits or crops.
- **Mapping Logic**: `mapVideoToCanvas` relies on `videoWidth` and `videoHeight`. If these are not updated or reported correctly when the camera starts, the mapping will be off.

### 3. Aspect Ratio and "Cover" Fit
- **Scenario**: Canvas (Portrait, e.g., 9:19.5) vs Video (Landscape, 4:3).
- **Current Logic**:
  ```typescript
  if (canvasAspect > videoAspect) { // Landscape canvas > landscape video?
    // ...
  } else {
    // This branch executes for portrait canvas (aspect < 1) vs landscape video (aspect > 1)
    const newSrcW = vH * canvasAspect; // Vertical slice of the horizontal video
    srcX = (vW - newSrcW) / 2;
    srcW = newSrcW;
  }
  ```
- **The "Weird" Layout**: On mobile, the `srcX` and `srcW` identify a very narrow vertical sliver of the landscape video. If the hand is outside this sliver physically, it won't be detected. If it is inside, the mapping should work *if* the browser hasn't done any internal rotation/scaling that we aren't aware of.

### 4. UI Responsiveness (Onboarding & Start Button)
- **Problem**: The onboarding uses a flex/grid layout that might not be suited for very tall/narrow screens.
- **Start Button**: It uses a `div` wrapped in `HandButton`. On mobile, it might be safer to ensure this button is always in the bottom third of the screen, which is the most reachable area for a thumb/index finger while holding the device.
- **Safe Areas**: Use `env(safe-area-inset-bottom)` to ensure buttons aren't hidden by the "home bar" on iOS/Android.

## Decisions

- **Decision 1**: Implement orientation-aware video handling. Instead of hardcoding `640x480`, let the browser decide the best resolution based on the container, or at least check the orientation before `video.size()`.
- **Decision 2**: Update `mapVideoToCanvas` to handle potential 90-degree rotations if the `videoWidth < videoHeight` (natural portrait).
- **Decision 3**: Use CSS `flex-grow` and `max-height` constraints on the onboarding graphic to ensure the "Action Area" is always visible.
- **Decision 4**: Implement "Tap" fallback in `HandButton` explicitly for mobile, but keep the hover as primary to maintain the app's spirit.

## Alternatives Considered
- **Force Landscape**: We could force the user to rotate their phone. *Rejected*: Against Principle II (Zero Barrier) and user preference.
- **Letterbox/Contain**: Instead of "cover", we could show the whole video with black bars. *Rejected*: Doesn't look as "immersive" and might make interaction targets too small.
