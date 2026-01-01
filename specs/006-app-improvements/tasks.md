# Tasks: App Improvements

**Input**: Design documents from `/specs/006-app-improvements/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: The examples below include test tasks. Tests are OPTIONAL - only include them if explicitly requested in the feature specification.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/`, `tests/` at repository root
- **Web app**: `backend/src/`, `frontend/src/`
- **Mobile**: `api/src/`, `ios/src/` or `android/src/`
- Paths shown below assume single project - adjust based on plan.md structure

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 Create any missing directories for new components
- [X] T002 Verify p5.js and Web Speech API compatibility

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T003 [P] Extend Zustand store with GameSettings entity in src/store/useStore.ts
- [X] T004 [P] Update speech utility with VoiceConfiguration in src/utils/speech.ts
- [X] T005 [P] Add ShapeLibrary to game assets in src/assets/
- [X] T006 [P] Update Settings UI components for new controls in src/components/Settings/

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Enhanced Onboarding Experience (Priority: P1) 🎯 MVP

**Goal**: Add countdown and animated instructions before games start

**Independent Test**: Start any game and verify countdown appears with instructions, game begins after countdown

- [X] T007 [US1] Create Onboarding component with countdown timer in src/components/UI/Onboarding.tsx
- [X] T008 [US1] Add animated graphics for motion capture instructions in src/components/UI/Onboarding.tsx
- [X] T009 [US1] Integrate onboarding into App.tsx before game launch
- [X] T010 [US1] Add onboarding toggle to settings

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Encouraging Audio Feedback (Priority: P2)

**Goal**: Switch to encouraging voice tone for all feedback

**Independent Test**: Trigger voice feedback in any game and confirm positive, motivating tone

- [X] T011 [US2] Select and configure encouraging voices in speech utility
- [X] T012 [US2] Update voice scripts to positive phrases in game modes
- [X] T013 [US2] Test voice output across different browsers

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Arithmetic Rain Gameplay Adjustments (Priority: P3)

**Goal**: Adjust bubble speed, improve question display, respect settings

**Independent Test**: Play Arithmetic Rain, change settings, verify bubbles slower on mobile, questions pop up centrally, correct number of questions

- [X] T014 [US3] Make bubble speed configurable in ArithmeticRainMode.ts
- [X] T015 [US3] Update question display to center popup in ArithmeticRainMode.ts
- [X] T016 [US3] Implement question count setting enforcement

**Checkpoint**: All user stories should now be independently functional

---

## Phase 6: User Story 4 - Bubble Popper Label Improvements (Priority: P3)

**Goal**: Remove "face" from spoken labels

**Independent Test**: Pop bubbles and listen to labels without "face"

- [X] T017 [US4] Modify label speech in BubblePopperMode.ts to skip "face"

---

## Phase 7: User Story 5 - Air Tracer Control Enhancements (Priority: P3)

**Goal**: Add pen visual, more shapes, improved animations

**Independent Test**: Draw shapes in Air Tracer, see pen indicator, more shapes available, smoother animations

- [X] T018 [US5] Add pen visual indicator in AirTracerMode.ts
- [X] T019 [US5] Expand shape library with more options
- [X] T020 [US5] Implement easing animations for drawing feedback

---

## Phase 8: User Story 6 - Counting Basket UI and Controls Fixes (Priority: P3)

**Goal**: Consistent score display, reduced motion sensitivity

**Independent Test**: Play Counting Basket, verify score in top box, objects don't drop prematurely with normal movement

- [X] T021 [US6] Update top box to show score consistently in CountingBasketMode.ts
- [X] T022 [US6] Adjust motion sensor sensitivity based on settings

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T023 [P] Run Lighthouse Accessibility audit (Target: 100/100)
- [ ] T024 [P] Verify "Fat Finger" touch targets (60x60px)
- [ ] T025 [P] Test "Teacher Gate" interaction physically
- [ ] T026 [P] Documentation updates in README.md
- [X] T027 Code cleanup and refactoring
- [X] T028 Performance optimization across all stories
- [ ] T029 Security hardening
- [X] T030 Run quickstart.md validation

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - May integrate with US1 but should be independently testable
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - May integrate with US1/US2 but should be independently testable
- **User Story 4 (P3)**: Can start after Foundational (Phase 2) - May integrate with US1/US2 but should be independently testable
- **User Story 5 (P3)**: Can start after Foundational (Phase 2) - May integrate with US1/US2 but should be independently testable
- **User Story 6 (P3)**: Can start after Foundational (Phase 2) - May integrate with US1/US2 but should be independently testable

### Within Each User Story

- Models before services
- Services before endpoints
- Core implementation before integration
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, all user stories can start in parallel (if team capacity allows)
- Different user stories can be worked on in parallel by different team members

---

## Parallel Example: User Story 1

```bash
# Launch all tasks for User Story 1 together:
Task: "Create Onboarding component with countdown timer in src/components/UI/Onboarding.tsx"
Task: "Add animated graphics for motion capture instructions in src/components/UI/Onboarding.tsx"
Task: "Integrate onboarding into App.tsx before game launch"
Task: "Add onboarding toggle to settings"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP!)
3. Add User Story 2 → Test independently → Deploy/Demo
4. Add remaining User Stories → Test independently → Deploy/Demo
5. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1
   - Developer B: User Stories 2-6
3. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence