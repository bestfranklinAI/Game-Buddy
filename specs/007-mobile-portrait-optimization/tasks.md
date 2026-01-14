# Tasks: Mobile Portrait Optimization

**Input**: Design documents from `specs/007-mobile-portrait-optimization/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, quickstart.md

**Tests**: Tests are OPTIONAL. Per spec, manual usability testing on mobile devices is the primary validation method.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Initialize feature environment and verify mobile dev server access
- [X] T002 [P] Update `src/utils/device.ts` with enhanced mobile orientation detection logic
- [X] T003 Update `src/store/useStore.ts` with `isMobilePortrait` and `interactionSettings` flags

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

- [X] T004 Implement `HandCoordinateMap` logic in `src/components/Game/VisionEngine.ts` to support dynamic video-to-canvas mapping
- [X] T005 Refactor `VisionEngine.init` to handle orientation-aware video sizing instead of hardcoded 640x480

**Checkpoint**: Foundation ready - tracking logic can handle dynamic aspect ratios.

---

## Phase 3: User Story 1 - Precise Hand Tracking on Mobile (Priority: P1) 🎯 MVP

**Goal**: Align yellow cursor with physical finger on narrow mobile screens using "Cover" fit logic.

**Independent Test**: Open app in portrait mode; cursor must follow index finger across all edges without offset.

### Implementation for User Story 1

- [X] T006 [P] [US1] Implement "Cover" fit coordinate transformation in `src/components/Game/VisionEngine.ts`
- [X] T007 [US1] Update `src/components/Game/Sketch.ts` to use orientation-aware height for ROI (Region of Interest) calculation
- [X] T008 [US1] Fix coordinate mirroring in `src/components/Game/VisionEngine.ts` specifically for rotated mobile streams

**Checkpoint**: Hand tracking is precise on mobile portrait screens.

---

## Phase 4: User Story 2 - Visible and Accessible Start Action (Priority: P1)

**Goal**: Ensure the Start Button is visible, reachable, and supports Tap interaction on mobile.

**Independent Test**: Start the game by tapping the button on a mobile screen; button must be visible within safe areas.

### Implementation for User Story 2

- [X] T009 [P] [US2] Implement explicit `onClick` tap fallback in `src/components/UI/HandButton.tsx`
- [X] T010 [US2] Refactor `src/components/UI/Onboarding.tsx` layout to ensure Start button visibility within safe areas
- [ ] T011 [US2] Scale interaction dwell zones in `src/components/UI/HandButton.tsx` for mobile screen proportions

**Checkpoint**: Users can reliably start the game on mobile via hover or tap.

---

## Phase 5: User Story 3 - Responsive HUD and Gameplay Layout (Priority: P2)

**Goal**: Reposition HUD and game objects to fit narrow portrait viewports.

**Independent Test**: Verify HUD elements don't overlap and apples/objects fall within visible boundaries.

### Implementation for User Story 3

- [X] T012 [P] [US3] reposition HUD elements (Score, Timer) in `src/components/UI/HUD.tsx` for mobile widths (< 500px)
- [ ] T013 [US3] Update game object spawn and boundary logic in `src/components/Game/Sketch.ts` to match dynamic canvas width

**Checkpoint**: Gameplay layout is fully responsive and non-overlapping.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [ ] T014 [P] Verify transition smoothness between onboarding and gameplay in `src/components/UI/Onboarding.tsx`
- [ ] T015 Final accessibility audit for mobile: check target sizes and high contrast on small screens

## Dependency Graph

```mermaid
graph TD
    T001 --> T002
    T002 --> T004
    T004 --> T005
    T005 --> T006
    T006 --> T007
    T006 --> T013
    T002 --> T009
    T009 --> T010
    T003 --> T012
```

## Parallel Execution Groups

- **Group A (Logic)**: T002, T004, T006, T013
- **Group B (UI)**: T009, T010, T012

## Implementation Strategy

1. **MVP First**: Complete Phase 1-3 to get precise tracking working first. Tracking is the mechanical foundation.
2. **Incremental Delivery**: Phase 4 enables gameplay (starting the game), then Phase 5 polishes the experience.
