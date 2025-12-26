# Implementation Plan - Cross-Platform Optimization & iPad Support

**Feature Branch**: `005-cross-platform-optimization`
**Status**: Ready
**Spec**: [spec.md](spec.md)

## Technical Context

### Current State
- **Vision Engine**: Uses `ml5.handPose` with default settings. Video capture is hardcoded to 640x480.
- **Canvas**: `p5.js` canvas is created once in `setup()` and does not handle window resizing or orientation changes.
- **Loading Flow**: The app switches directly from `Home` to `Bridge` (Canvas). There is no intermediate loading UI, leading to a "dark screen" while models and assets load.
- **Safari/iPad**: Video initialization is inconsistent. Hand tracking accuracy is reported as poor on mobile devices.

### Resolved Clarifications
- **Mobile ML Optimization**: Use `modelComplexity: 0` (Lite) for mobile. Increase confidence thresholds to 0.7 to reduce jitter.
- **Safari Video Constraints**: `playsinline` and `muted` are mandatory. Use `loadedmetadata` event for reliable `play()`.
- **Loading Orchestration**: Implement a stage-based loading state in `useStore` (Camera -> Model -> Assets -> Ready).
- **Orientation Handling**: Use `p.windowResized` with `p.resizeCanvas`. Update `VisionEngine` to use dynamic dimensions.

## Constitution Check

| Principle | Status | Notes |
| :--- | :--- | :--- |
| **I. Accessibility First** | ✅ | Loading animations will be simple and non-distracting. |
| **II. Zero Barrier** | ✅ | Optimizations target older iPads to ensure performance parity. |
| **III. Teacher Empowered** | ✅ | No changes to teacher controls, but improved stability helps teachers. |
| **IV. High Contrast** | ✅ | Loading UI will use high-contrast colors (Green/Black/White). |
| **V. Fat Finger Rule** | ✅ | Error recovery buttons (e.g., "Retry Camera") will be 60x60px+. |

## Gates

- [ ] **Performance**: Hand tracking must maintain 30 FPS on iPad.
- [ ] **Reliability**: Video must load 10/10 times on Safari iPad.
- [ ] **UX**: Zero "black screen" frames during game transition.

## Phase 0: Outline & Research

### Research Tasks
1. **Research iPad Safari Video Initialization**: Investigate `playsinline`, `muted`, and user-gesture requirements for `getUserMedia` in Safari.
2. **Research ml5.js Mobile Optimization**: Find best practices for `handPose` on mobile (model complexity, detection frequency).
3. **Research p5.js Responsive Canvas**: Best patterns for handling `windowResized` and orientation changes in instance mode.
4. **Research Loading Animation Patterns**: Identify sensory-friendly loading animations suitable for SEN students.

**Output**: `research.md`

## Phase 1: Design & Contracts

### Data Model Updates
- Update `DisplayConfiguration` to include orientation and device-specific scaling factors.
- Update `LoadingState` to track multiple initialization stages (Camera, Model, Assets).

### API/Contract Updates
- Define `VisionProfile` interface for hardware-specific tuning.
- Update `useStore` actions to handle granular loading progress.

**Output**: `data-model.md`, `contracts/`, `quickstart.md`

## Phase 2: Implementation

### Step 1: Responsive Canvas & Video
- Implement `windowResized` in `Sketch.ts`.
- Update `VisionEngine` to handle dynamic video scaling and Safari-specific attributes.

### Step 2: Vision Engine Optimization
- Implement `VisionProfile` selection based on device detection.
- Tune `ml5.handPose` parameters for mobile.

### Step 3: Unified Loading Experience
- Create a `LoadingOverlay` component.
- Update `GameManager` and `VisionEngine` to report loading progress to the store.
- Ensure `LoadingOverlay` stays visible until the first game frame is ready.

## Phase 3: Verification

- [ ] Test on iPad (Safari) - Landscape & Portrait.
- [ ] Test on Desktop (Chrome/Safari).
- [ ] Verify 0s dark screen transition.
- [ ] Verify hand tracking accuracy on tilted camera.
