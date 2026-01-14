# Implementation Plan: Mobile Portrait Optimization

**Branch**: `007-mobile-portrait-optimization` | **Date**: 2026-01-14 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `specs/007-mobile-portrait-optimization/spec.md`

## Summary

Optimize the application for mobile portrait use by fixing coordinate mapping offsets between the camera and canvas, improving UI responsiveness on tall/narrow screens, and implementing a "Tap" fallback for the start button. The technical approach involves dynamic orientation detection in `VisionEngine.ts`, responsive Tailwind refinements in `Onboarding.tsx`, and explicit "Safe Area" padding.

## Technical Context

**Language/Version**: TypeScript 5.x / React 18 / p5.js 1.9  
**Primary Dependencies**: ml5.js (HandPose), Tailwind CSS, Zustand  
**Storage**: N/A (Client-side localized)  
**Testing**: Manual usability testing on iOS Safari (iPhone 13+) and Android Chrome.  
**Target Platform**: Mobile Web (Portrait)  
**Project Type**: React Web App (p5.js overlay)  
**Performance Goals**: 30+ FPS tracking on mobile; zero perceived lag in coordinate mapping.  
**Constraints**: Must work with diverse mobile aspect ratios (9:16 to 9:21).  
**Scale/Scope**: Impacts all 5 game modes and the core vision engine.

## Constitution Check

- [x] **Accessibility First**: Ensures precision for motor-impaired users on mobile.
- [x] **Zero Barrier**: Works on any mobile browser without app store installation.
- [x] **Teacher Empowered**: Settings gate remains accessible but doesn't overlap gameplay.
- [x] **Fat Finger Rule**: Start button scaled for mobile; tap fallback added.
- [x] **No Magic Numbers**: ROI calculation made relative to screen height.

## Project Structure

### Documentation (this feature)

```text
specs/007-mobile-portrait-optimization/
├── plan.md              # This file
├── research.md          # Orientation & mapping analysis
├── data-model.md        # Mapping entity update
├── quickstart.md        # Testing on mobile guide
├── contracts/           # N/A (Internal logic)
└── tasks.md             # Implementation tasks
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── Game/
│   │   ├── VisionEngine.ts  # COORDINATE MAPPING FIX
│   │   └── Sketch.ts        # CANVAS RESIZING & HUD LAYOUT
│   └── UI/
│       ├── Onboarding.tsx   # RESPONSIVE LAYOUT
│       ├── HUD.tsx          # MOBILE POSITIONING
│       └── HandButton.tsx   # TAP FALLBACK
├── store/
│   └── useStore.ts          # PERSISTENT MOBILE PREFERENCES
└── utils/
    └── device.ts            # IMPROVED MOBILE DETECTION
```

**Structure Decision**: Single project structure using standard React/TypeScript patterns. Focus is on `src/components/Game/` for logic and `src/components/UI/` for layout.

## Phase 0: Outline & Research

1. **Extract unknowns from Technical Context**:
   - NEEDS CLARIFICATION: Does mobile Safari report `videoWidth/Height` before or after rotation?
   - NEEDS CLARIFICATION: Is `ml5.handPose` `flipped: true` parameter sufficient on mobile or do we need manual mirroring?

2. **Generate and dispatch research agents**:
   - Task: "Research coordinate mapping for landscape video to portrait canvas with 'cover' fit."
   - Task: "Test mobile Safari camera orientation behavior with p5.js createCapture."

3. **Consolidate findings** in `research.md` (Already draft in Phase 0).

## Phase 1: Design & Contracts

1. **Update `data-model.md`**: Define `HandCoordinateMap` helper class logic.
2. **UI Layout Contract**: Define responsive breakpoints for `min-h` and `safe-area`.
3. **Agent Context**: Run `.specify/scripts/bash/update-agent-context.sh copilot`.

## Phase 2: Implementation Strategy

- **Step 1**: Fix `VisionEngine.mapVideoToCanvas` to handle inverse aspect ratios.
- **Step 2**: Update `Sketch.ts` to reposition HUD elements based on `p.width < 500`.
- **Step 3**: Refactor `Onboarding.tsx` to use more flexible `flex` spacing and `max-h` on graphics.
- **Step 4**: Inject `onClick` handler in `HandButton.tsx` to complement logic.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |
