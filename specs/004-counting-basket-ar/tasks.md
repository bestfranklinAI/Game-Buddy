# Tasks: Counting Basket AR Game

**Input**: Design documents from `/specs/004-counting-basket-ar/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 [P] Add counting game localization strings to `src/locales/en.json`
- [x] T002 [P] Add counting game localization strings to `src/locales/zh.json`
- [x] T003 [P] Add counting game localization strings to `src/locales/fr.json`
- [x] T004 [P] Add counting game localization strings to `src/locales/hi.json`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

- [x] T005 Update `src/store/useStore.ts` to include `countingGame` settings and session state
- [x] T006 Update `src/components/Game/VisionEngine.ts` to export hand landmarks and pinch detection logic
- [x] T007 Create `src/components/Game/Objects/CountingObject.ts` base class for interactive objects
- [x] T008 Update `src/components/Settings/Controls.tsx` to include settings for the counting game (pinch threshold, object count)

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - Basic Counting and Moving (Priority: P1) 🎯 MVP

**Goal**: Implement the core gameplay loop of grabbing, moving, and placing objects in the basket.

**Independent Test**: Spawn 3 objects, move them to the basket, and verify the counter reaches 3.

### Implementation for User Story 1

- [x] T009 [US1] Create `src/components/Game/Modes/CountingBasketMode.ts` extending `BaseGameMode`
- [x] T010 [US1] Implement `setup()` in `CountingBasketMode.ts` to initialize the first question and spawn objects
- [x] T011 [US1] Implement `update()` in `CountingBasketMode.ts` to handle hand tracking and object "grab" logic
- [x] T012 [US1] Implement "Magnetic" grabbing logic in `CountingObject.ts` to snap objects to the hand
- [x] T013 [US1] Implement basket collision detection and object placement logic in `CountingBasketMode.ts`
- [x] T014 [US1] Update `src/components/Game/UI/HUD.tsx` to display the current count and target count

**Checkpoint**: User Story 1 is fully functional and testable independently.

---

## Phase 4: User Story 2 - AR Visual Feedback (Priority: P2)

**Goal**: Enhance the AR experience with visual feedback for grabbing and smooth video background.

**Independent Test**: Verify objects glow/scale when grabbed and the video feed remains active.

### Implementation for User Story 2

- [x] T015 [P] [US2] Implement visual feedback (glow/scale) in `CountingObject.ts` when `isGrabbed` is true
- [x] T016 [US2] Ensure `CountingBasketMode.ts` renders the video feed as the background in the `draw()` loop
- [x] T017 [P] [US2] Add sound effects for grabbing and placing objects in `src/assets/sounds/` (if not present) and trigger them in `CountingBasketMode.ts`

---

## Phase 5: User Story 3 - Session Completion (Priority: P3)

**Goal**: Implement the 10-question session logic and the final celebration screen.

**Independent Test**: Complete 10 questions and verify the success message appears.

### Implementation for User Story 3

- [x] T018 [US3] Implement question transition logic in `CountingBasketMode.ts` (randomize 5-15 objects)
- [x] T019 [US3] Implement session completion logic and "Success" screen trigger in `CountingBasketMode.ts`
- [x] T020 [US3] Add "Play Again" functionality to the success screen

---

## Phase 6: Polish & Cross-Cutting Concerns

- [x] T021 [P] Perform accessibility audit (Lighthouse) and ensure 60x60px touch targets
- [x] T022 [P] Optimize performance for low-end devices (FPS monitoring and resolution scaling)
- [x] T023 Final integration testing of the entire 10-question session

## Dependency Graph

```mermaid
graph TD
    T005 --> T009
    T006 --> T011
    T007 --> T009
    T009 --> T010
    T010 --> T011
    T011 --> T013
    T013 --> T014
    T014 --> T018
    T018 --> T019
```

## Parallel Execution Examples

- **Localization**: T001, T002, T003, T004 can run in parallel.
- **Foundational**: T006, T007, T008 can run in parallel.
- **Visuals/Audio**: T015, T017 can run in parallel.
