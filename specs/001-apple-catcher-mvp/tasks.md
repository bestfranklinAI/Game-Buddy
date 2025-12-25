# Tasks: Apple Catcher MVP

**Input**: Design documents from `/specs/001-apple-catcher-mvp/`
**Prerequisites**: plan.md, spec.md, data-model.md, research.md

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Create project structure (src/components/Game, src/components/Settings, src/components/UI, src/store, src/locales)
- [X] T002 [P] Install dependencies: `p5`, `ml5`, `zustand`, `tailwind-merge`, `clsx`, `react-i18next`, `i18next`, `vite-plugin-pwa`
- [X] T003 [P] Configure Tailwind CSS with high-contrast color palette and Nunito/Open Dyslexic fonts in `tailwind.config.js`
- [X] T004 [P] Initialize i18next with basic translation keys for English, French, and Chinese in `src/locales/`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

- [X] T005 Implement Zustand store for `AppSettings` and `GameState` with persistence in `src/store/useStore.ts`
- [X] T006 Create the React-p5 Bridge component to host the game canvas in `src/components/Game/Bridge.tsx`
- [X] T007 Configure Vite PWA plugin for offline support in `vite.config.ts`

---

## Phase 3: User Story 1 - Student Play (Priority: P1) 🎯 MVP

**Goal**: Implement the core gameplay loop where students catch apples using hand tracking.

**Independent Test**: Open the app, click "Start", allow camera, and catch 5 apples to see the win state.

### Implementation for User Story 1

- [X] T008 [US1] Implement basic p5.js Sketch with apple gravity and rendering in `src/components/Game/Sketch.tsx`
- [X] T009 [US1] Integrate ml5.js HandPose for real-time hand tracking in `src/components/Game/Sketch.tsx`
- [X] T010 [US1] Implement collision detection between hand coordinates and apples in `src/components/Game/Sketch.tsx`
- [X] T011 [P] [US1] Create HUD component for score display and "Start" button in `src/components/UI/HUD.tsx`
- [X] T012 [US1] Add multi-modal feedback (Ding sound, Voice-over count, flashing number) in `src/components/Game/Sketch.tsx`
- [X] T013 [US1] Implement Win State with confetti animation and "Hooray" sound in `src/components/Game/Sketch.tsx`
- [X] T014 [US1] Implement "Play Again" logic to reset `GameState` in `src/store/useStore.ts`
- [X] T022 [US1] Show live camera video (not mirrored) in the background of the game canvas in `src/components/Game/Sketch.ts`
- [ ] T023 [US1] Implement "Invisible Calibration" (2s stable hand detection) before first apple falls in `src/components/Game/Sketch.ts`
- [ ] T024 [US1] Implement "Ghost Hand" pulse and "Where is your hand?" text after 3s of no detection in `src/components/Game/Sketch.ts`

**Checkpoint**: Core gameplay loop is functional, testable, and meets student UX requirements.

---

## Phase 4: User Story 2 - Teacher Configuration (Priority: P2)

**Goal**: Allow teachers to adjust game difficulty and sensory settings via a protected menu.

**Independent Test**: Long-press the gear icon for 3 seconds, change apple speed, and verify the game slows down.

### Implementation for User Story 2

- [X] T015 [US2] Implement "Teacher Gate" logic (3-second long-press) for the settings icon in `src/components/Settings/Gate.tsx`
- [X] T016 [P] [US2] Create Settings Overlay with sliders for Speed, Size, and Sensitivity in `src/components/Settings/Controls.tsx`
- [X] T017 [US2] Implement language switcher in Settings and connect to `react-i18next` in `src/components/Settings/Controls.tsx`
- [X] T025 [US2] Fix Settings Menu not popping up by improving event handling in `src/components/Settings/Gate.tsx`

**Checkpoint**: Teachers can now customize the experience for individual students.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories and ensure SEN standards.

- [X] T018 [P] Run Lighthouse Accessibility audit and ensure 100/100 score
- [X] T019 [P] Verify all touch targets are at least 60x60px in `src/components/UI/` and `src/components/Settings/`
- [X] T020 Implement "Dynamic Resolution" strategy to maintain 30 FPS on low-end devices in `src/components/Game/Sketch.tsx`
- [X] T021 [P] Add "Camera Denied" and "No Hand Detected" error states and guidance in `src/components/UI/Layout.tsx`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies.
- **Foundational (Phase 2)**: Depends on Phase 1.
- **User Story 1 (Phase 3)**: Depends on Phase 2.
- **User Story 2 (Phase 4)**: Depends on Phase 2 (can run in parallel with US1 if needed, but US1 is priority).
- **Polish (Phase 5)**: Depends on US1 and US2 completion.

### Parallel Opportunities

- T002, T003, T004 can run in parallel.
- T011 (HUD) can be developed in parallel with T008-T010 (Game Logic).
- T016 (Settings UI) can be developed in parallel with US1 implementation.

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 & 2.
2. Complete Phase 3 (US1).
3. **Validate**: Ensure a student can play the game from start to finish.

### Incremental Delivery

1. Add Phase 4 (Teacher Settings) to allow customization.
2. Add Phase 5 (Polish) for production readiness and accessibility compliance.
