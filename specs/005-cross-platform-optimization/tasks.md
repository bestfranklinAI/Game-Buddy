# Tasks: Cross-Platform Optimization & iPad Support

**Input**: Design documents from `/specs/005-cross-platform-optimization/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 [P] Define `VisionProfile` and `LoadingState` interfaces in `src/store/useStore.ts`
- [x] T002 [P] Create device detection utility in `src/utils/device.ts` to identify iPad/Mobile

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

- [x] T003 Update `useStore.ts` with actions for `setLoadingStage`, `setLoadingProgress`, and `setDisplayConfig`
- [x] T004 Implement `VisionProfile` selection logic in `src/components/Game/VisionEngine.ts` constructor

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - Seamless iPad Gameplay (Priority: P1)

**Goal**: Ensure video background and canvas adapt to iPad screen and load reliably in Safari.

**Independent Test**: Open app on iPad Safari; video should play immediately and canvas should fill the screen in both orientations.

- [x] T005 [P] [US1] Implement `windowResized` handler in `src/components/Game/Sketch.ts` to call `resizeCanvas`
- [x] T006 [P] [US1] Update `VisionEngine.ts` to set `playsinline` and `muted` attributes on the video element
- [x] T007 [US1] Implement dynamic video scaling (Cover/Contain) in `VisionEngine.drawVideo()`
- [x] T008 [US1] Update coordinate mapping in `VisionEngine.ts` to account for video-to-canvas scaling factors

**Checkpoint**: User Story 1 complete - App is responsive and video is reliable on iPad.

---

## Phase 4: User Story 2 - Accurate Hand Tracking on Tablets (Priority: P1)

**Goal**: Optimize ML model parameters for mobile hardware to improve accuracy and reduce jitter.

**Independent Test**: Play any game on iPad; hand tracking should be smooth and responsive even with tilted camera.

- [x] T009 [P] [US2] Update `VisionEngine.init()` to use `modelComplexity: 0` for mobile profiles
- [x] T010 [P] [US2] Adjust `minDetectionConfidence` and `minTrackingConfidence` to 0.7 in `VisionEngine.ts`
- [x] T011 [US2] Implement smoothing/interpolation for hand coordinates in `VisionEngine.ts` to reduce jitter

**Checkpoint**: User Story 2 complete - Hand tracking is optimized for tablet performance.

---

## Phase 5: User Story 3 - Smooth Loading Experience (Priority: P2)

**Goal**: Replace the "dark screen" with a branded, sensory-friendly loading animation.

**Independent Test**: Start a game; a pulsing loading animation should appear and transition smoothly to the game.

- [x] T012 [P] [US3] Create `LoadingOverlay` component with pulsing animation in `src/components/UI/LoadingOverlay.tsx`
- [x] T013 [US3] Update `VisionEngine.ts` to emit loading progress events for camera and model initialization
- [x] T014 [US3] Update `GameManager.ts` to report asset loading progress to the store
- [x] T015 [US3] Integrate `LoadingOverlay` into `src/components/UI/Layout.tsx` and control visibility via store status
- [x] T016 [US3] Implement "Ready" signal in `Sketch.ts` to transition from `loading` to `playing` status

**Checkpoint**: User Story 3 complete - Loading experience is smooth and informative.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [x] T017 [P] Add "Camera Access Required" error state to `LoadingOverlay`
- [x] T018 [P] Implement orientation change debouncing to prevent canvas flickering
- [x] T019 Final verification of all game modes on iPad (Safari) and Desktop (Chrome)

## Dependency Graph

```mermaid
graph TD
    Phase1 --> Phase2
    Phase2 --> US1
    Phase2 --> US2
    Phase2 --> US3
    US1 --> Polish
    US2 --> Polish
    US3 --> Polish
```

## Parallel Execution Examples

- **Group A**: T005 (Sketch), T006 (VisionEngine), T012 (LoadingOverlay) - Different files, different stories.
- **Group B**: T009 (VisionEngine), T010 (VisionEngine) - Same file, but independent parameter updates.
