# Research: Cross-Platform Optimization & iPad Support

## 1. iPad Safari Video Initialization

### Findings
- **Mandatory Attributes**: `playsinline` and `muted` are required for autoplay on iOS/iPadOS.
- **User Gesture**: While `getUserMedia` (camera) prompts for permission, the resulting stream still needs to be attached to a video element that is `muted` and has `playsinline` to play automatically.
- **Ready State**: Safari can be picky about when `play()` is called. Waiting for `loadedmetadata` or `canplay` events is safer than just checking `readyState`.
- **Low Power Mode**: iOS throttles CPU/GPU in Low Power Mode, which can affect ML performance. We should detect this if possible or provide a "Low Performance" mode.

### Decision
- Explicitly set `playsinline` and `muted` on the video element created by `p5.createCapture`.
- Use `video.elt.play()` inside a `loadedmetadata` listener.

---

## 2. ml5.handPose (MediaPipe) Optimization

### Findings
- **Model Complexity**: MediaPipe Hand Landmarker has `lite` (0) and `full` (1) models. `lite` is significantly faster on mobile devices with minimal accuracy loss for large hand movements.
- **Detection vs Tracking**: `minDetectionConfidence` affects how often the model looks for a hand. `minTrackingConfidence` affects how it follows a hand once found.
- **WASM vs WebGL**: MediaPipe uses WASM/WebGL. Ensuring the browser supports these is critical. Safari on iPad supports them well.

### Decision
- Use `modelComplexity: 0` for mobile devices.
- Set `minDetectionConfidence: 0.7` and `minTrackingConfidence: 0.7` to reduce jitter.
- Implement a "Vision Profile" that switches these based on `navigator.userAgent`.

---

## 3. p5.js Responsive Canvas

### Findings
- **Instance Mode**: In instance mode, `p.windowResized` must be defined inside the sketch function.
- **Canvas Scaling**: `p.resizeCanvas` is the standard way. However, we must also ensure the `VisionEngine` knows the new dimensions to map hand coordinates correctly.
- **Orientation**: iPad users frequently switch between Landscape and Portrait. The layout must handle this gracefully.

### Decision
- Implement `p.windowResized` to call `p.resizeCanvas(p.windowWidth, p.windowHeight)`.
- Update `VisionEngine` to use `p.width` and `p.height` dynamically instead of hardcoded values.

---

## 4. Sensory-Friendly Loading Animations

### Findings
- **SEN Considerations**: Avoid high-frequency flickering, rapid movement, or sudden loud sounds.
- **Effective Patterns**: 
    - Slow, rhythmic pulsing (breathing effect).
    - Simple progress bars with soft edges.
    - Branded characters (e.g., a pulsing apple) to maintain engagement.
- **Technical Implementation**: Use a React component that overlays the `Bridge` until the `VisionEngine` and `GameManager` report `ready`.

### Decision
- Create a `LoadingOverlay` component with a pulsing "SEN Apple" icon.
- Use a "Stage-based" progress indicator (e.g., "Waking up camera...", "Loading brain...", "Getting ready...").

---

## 5. Hand Tracking Accuracy (Tilted Camera)

### Findings
- **Perspective**: Tilted cameras change the aspect ratio of the hand.
- **ROI Mapping**: The current ROI mapping helps, but we might need to normalize coordinates based on the video aspect ratio vs canvas aspect ratio.

### Decision
- Implement "Letterboxing" or "Cover" logic for the video background to ensure the hand coordinates are mapped correctly regardless of how the video is scaled.
