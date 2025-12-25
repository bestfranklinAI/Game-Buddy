# Tasks: Gameplay and UI Enhancements

**Feature**: [spec.md](spec.md)
**Plan**: [plan.md](plan.md)

## Phase 1: Setup & Infrastructure

- [x] T001 [P] Add `handX`, `handY`, and `handActive` to `AppStore` interface and state in `src/store/useStore.ts`
- [x] T002 [P] Implement `setHandData` action in `src/store/useStore.ts` to update hand coordinates
- [x] T003 [P] Update `p.draw` in `src/components/Game/Sketch.ts` to call `setHandData` with current `handData` values

## Phase 2: Foundational Logic

- [x] T004 [P] Create `src/components/UI/HandButton.tsx` wrapper component that detects hand-tracking "dwell" over its children
- [x] T005 [P] Implement dwell-time logic (1.5s hold) and progress ring visualization in `HandButton.tsx`

## Phase 3: Randomized Game Challenge (US1)

- [x] T006 [US1] Update `resetGame` in `src/store/useStore.ts` to set `targetCount` to `Math.floor(Math.random() * 20) + 1`
- [x] T007 [US1] Remove the "Target Count" slider and label from `src/components/Settings/Controls.tsx`
- [x] T008 [US1] Verify `HUD.tsx` correctly displays the randomized `targetCount` at the start of each game

## Phase 4: Hand-Tracking UI Interaction (US2)

- [x] T009 [US2] Wrap the "Start" button in `src/components/UI/HUD.tsx` with the `HandButton` component
- [x] T010 [US2] Wrap the "Play Again" button in `src/components/UI/HUD.tsx` with the `HandButton` component
- [x] T011 [US2] Ensure `HandButton` triggers the `onClick` event of its child when the dwell-time threshold is met

## Phase 5: Multilingual UI Text (US3)

- [x] T012 [US3] Harmonize translation keys in `src/locales/en.json`, `fr.json`, and `zh.json` to match `HUD.tsx` and `Controls.tsx`
- [x] T013 [US3] Update `src/components/UI/HUD.tsx` to use namespaced keys (e.g., `common.start`, `common.playAgain`)
- [x] T014 [US3] Update `src/components/Settings/Controls.tsx` to use namespaced keys (e.g., `settings.title`, `settings.appleSpeed`)
- [x] T015 [US3] Add missing translations for `target_count` and `close_settings` to all locale files

## Phase 6: Polish & Validation

- [x] T016 [P] Add a "Hand Tracking Active" indicator to the HUD when `handActive` is true
- [x] T017 [P] Verify that hand-tracking interaction works even when the mouse is not moving
- [x] T018 [P] Perform a full end-to-end test of the game loop in all three languages

## Dependency Graph

```mermaid
graph TD
    T001 --> T002
    T002 --> T003
    T003 --> T004
    T004 --> T005
    T005 --> T009
    T005 --> T010
    T006 --> T008
    T007 --> T008
    T009 --> T011
    T010 --> T011
    T012 --> T013
    T012 --> T014
    T012 --> T015
```

## Parallel Execution Examples

- **Setup**: T001, T002, T003 can be done sequentially but are independent of UI changes.
- **US1 vs US3**: T006-T008 (Randomization) and T012-T015 (i18n) can be worked on in parallel as they touch different files.
- **US2**: T004-T005 (HandButton) can be developed while others work on i18n.

## Implementation Strategy

1. **Infrastructure First**: Get the hand coordinates into the store so the UI can "see" the hand.
2. **MVP (US1)**: Implement randomization first as it's a simple logic change.
3. **UI Interaction (US2)**: Build the `HandButton` component and integrate it.
4. **Consistency (US3)**: Fix the i18n keys to ensure the UI is fully localized.
