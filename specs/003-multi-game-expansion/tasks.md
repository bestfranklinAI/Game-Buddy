# Tasks: Multi-Game Platform Expansion

**Input**: Design documents from `/specs/003-multi-game-expansion/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Install `idb` dependency for IndexedDB management
- [x] T002 Create directory structure: `src/components/Game/Modes/`, `src/components/Game/Objects/`, `src/components/UI/Catalog/`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

- [x] T003 Implement IndexedDB utility for custom objects in `src/utils/db.ts`
- [x] T004 Update `src/store/useStore.ts` with new state (activeGameId, ROI, QuietMode, CustomObjects)
- [x] T005 Refactor `src/components/Game/Sketch.ts` to use `GameManager` and `IGameMode` interface
- [x] T006 Implement `BaseGameMode` abstract class in `src/components/Game/BaseGameMode.ts`
- [x] T007 Implement `GameManager` in `src/components/Game/GameManager.ts`

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Game Selection & Navigation (Priority: P1) 🎯 MVP

**Goal**: Provide a home page catalog for selecting games.

**Independent Test**: Navigate to the home page, see game cards, and click one to launch the game.

### Implementation for User Story 1

- [x] T008 [P] [US1] Create `GameCard` component in `src/components/UI/Catalog/GameCard.tsx`
- [x] T009 [US1] Create `Home` page component in `src/components/UI/Catalog/Home.tsx`
- [x] T010 [US1] Update `src/App.tsx` to handle routing between Home and Game views

---

## Phase 4: User Story 2 - General Teacher Settings & Customization (Priority: P1)

**Goal**: Allow teachers to select default objects or upload custom images.

**Independent Test**: Change object in settings and verify it appears in the game.

### Implementation for User Story 2

- [x] T011 [P] [US2] Create `ObjectSelector` component in `src/components/Settings/ObjectSelector.tsx`
- [x] T012 [US2] Implement image upload and retrieval logic with IndexedDB in `src/components/Settings/ObjectSelector.tsx`
- [x] T013 [US2] Update `src/components/Settings/Controls.tsx` to include object selection and custom upload UI
- [x] T014 [US2] Update `src/components/Game/Objects/FallingObject.ts` to render the selected object image

---

## Phase 5: User Story 3 - Range of Motion (ROI) Calibration (Priority: P2)

**Goal**: Calibrate game area to student's physical reach.

**Independent Test**: Run calibration and verify hand coordinates are mapped to the new range.

### Implementation for User Story 3

- [x] T015 [P] [US3] Create `ROICalibration` component in `src/components/Settings/ROICalibration.tsx`
- [x] T016 [US3] Implement Dwell Timer logic for capturing High/Low reach points
- [x] T017 [US3] Update `src/components/Game/VisionEngine.ts` to apply ROI mapping to hand coordinates

---

## Phase 6: User Story 4 - Sensory Management (Quiet Mode) (Priority: P2)

**Goal**: Provide a low-sensory mode for sensitive students.

**Independent Test**: Toggle Quiet Mode and verify reduced audio/visual intensity.

### Implementation for User Story 4

- [x] T018 [P] [US4] Add Quiet Mode toggle to `src/components/Settings/Controls.tsx`
- [x] T019 [US4] Update sound and visual effect logic in `src/components/Game/Sketch.ts` to respect `quietMode`

---

## Phase 7: User Story 5 - New Game Mode: Arithmetic Rain (Priority: P3)

**Goal**: Math problem solving game mode.

**Independent Test**: Play Arithmetic Rain and verify correct/wrong answer feedback.

### Implementation for User Story 5

- [x] T020 [P] [US5] Implement `ArithmeticRainMode` in `src/components/Game/Modes/ArithmeticRainMode.ts`
- [x] T021 [US5] Implement math problem generator utility in `src/utils/math.ts`

---

## Phase 8: User Story 6 - New Game Mode: Bubble Popper (Priority: P3)

**Goal**: Categorization game mode with rising bubbles.

**Independent Test**: Play Bubble Popper and verify "swatting" interaction pops bubbles.

### Implementation for User Story 6

- [x] T022 [P] [US6] Implement `BubblePopperMode` in `src/components/Game/Modes/BubblePopperMode.ts`
- [x] T023 [US6] Implement `Bubble` object class in `src/components/Game/Objects/Bubble.ts`

---

## Phase 9: User Story 7 - New Game Mode: Air Tracer (Priority: P3)

**Goal**: Pre-writing game mode for tracing numbers.

**Independent Test**: Play Air Tracer and verify path coverage calculation.

### Implementation for User Story 7

- [x] T024 [P] [US7] Implement `AirTracerMode` in `src/components/Game/Modes/AirTracerMode.ts`
- [x] T025 [US7] Implement path tracing logic using `textToPoints` in `src/components/Game/Modes/AirTracerMode.ts`

---

## Phase 10: Polish & Cross-Cutting Concerns

- [x] T026 [P] Implement visual trail feedback following hand cursor in `src/components/Game/Sketch.ts`
- [x] T027 [P] Update all translation files in `src/locales/` for new UI elements
- [x] T028 Final accessibility audit and performance optimization for low-end devices

---

## Dependencies & Parallel Execution

### Story Completion Order
1. **Setup & Foundational** (Phases 1 & 2) - MUST be first.
2. **US1 & US2** (Phases 3 & 4) - High priority MVP.
3. **US3 & US4** (Phases 5 & 6) - Accessibility & Sensory.
4. **US5, US6, US7** (Phases 7, 8, 9) - New game modes (can be done in any order).

### Parallel Opportunities
- T008, T011, T015, T018, T020, T022, T024 can all be started once Phase 2 is complete.
- UI components (T008, T011) can be developed in parallel with game logic (T020, T022).

## Implementation Strategy
- **MVP First**: Focus on the Home Page (US1) and Custom Objects (US2) to establish the platform feel.
- **Incremental Delivery**: Each game mode (US5-7) is a standalone increment.
- **Accessibility First**: Ensure ROI calibration (US3) is robust before finalizing game modes.
