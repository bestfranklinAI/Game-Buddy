# Implementation Plan: Gameplay and UI Enhancements

**Branch**: `002-gameplay-ui-fixes` | **Date**: 2025-12-25 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/002-gameplay-ui-fixes/spec.md`

## Summary

This feature improves the gameplay loop by randomizing the target number of apples (1-20) at the start of each game, enabling hand-tracking interaction for UI buttons (dwell-time based), and ensuring all UI text is correctly translated via i18next.

## Technical Context

**Language/Version**: TypeScript 5.9, React 19  
**Primary Dependencies**: p5.js, ml5.js, Zustand, react-i18next  
**Storage**: N/A (Local state via Zustand)  
**Testing**: Manual verification (as per spec)  
**Target Platform**: Web (Vite)
**Project Type**: Single project (React + p5.js)  
**Performance Goals**: 60 fps for game loop, <100ms latency for hand tracking  
**Constraints**: Must work with ml5.js hand tracking coordinates  
**Scale/Scope**: Minor gameplay and UI fixes

## Constitution Check

- [x] **Accessibility First**: i18n fixes improve clarity for non-English speakers.
- [x] **Zero Barrier**: Works in-browser with standard webcam.
- [x] **Teacher Empowered**: Randomization removes manual setup burden.
- [x] **Fat Finger Rule**: Hand-tracking interaction will use generous hitboxes.
- [x] **No Magic Numbers**: Random range (1-20) and dwell time will be constants.

## Project Structure

### Documentation (this feature)

```text
specs/002-gameplay-ui-fixes/
├── plan.md              # This file
├── spec.md              # Feature specification
└── tasks.md             # Task list (to be generated)
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── Game/
│   │   ├── Sketch.ts        # Game logic & p5.js loop
│   │   ├── VisionEngine.ts  # Hand tracking logic
│   │   └── Bridge.tsx       # React-p5 bridge
│   ├── UI/
│   │   └── HUD.tsx          # Game UI & buttons
│   └── Settings/
│       └── Controls.tsx     # Settings UI (to be updated)
├── store/
│   └── useStore.ts          # Global state (target number, score)
└── locales/
    ├── en.json
    ├── fr.json
    └── zh.json              # Translation files
```

**Structure Decision**: Single project structure. Changes will be focused on the Game components, UI components, and the Zustand store.
