# Implementation Plan: Apple Catcher MVP

**Branch**: `001-apple-catcher-mvp` | **Date**: 2025-12-25 | **Spec**: [specs/001-apple-catcher-mvp/spec.md](specs/001-apple-catcher-mvp/spec.md)
**Input**: Feature specification from `/specs/001-apple-catcher-mvp/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command.

## Summary

Implement a browser-based educational game for SEN students to practice counting by "catching" falling apples using hand tracking. The technical approach uses a Client-Side Monolith pattern with React for the UI, p5.js for game physics, and ml5.js for privacy-first, local hand tracking.

## Technical Context

**Language/Version**: TypeScript (Strict Mode)
**Primary Dependencies**: Vite, React (SWC), p5.js, ml5.js, Zustand, Tailwind CSS, i18next
**Storage**: LocalStorage (via Zustand Persist)
**Testing**: Physical usability testing, Lighthouse Accessibility audits
**Target Platform**: Web (Mobile/Tablet/Desktop), Offline-capable via PWA
**Project Type**: Web application
**Performance Goals**: 30+ FPS on low-end devices (iPad Gen 6+, Chromebooks)
**Constraints**: Privacy-first (no video data leaves device), High accessibility (60x60px touch targets), Zero-cost hosting (GitHub Pages)
**Scale/Scope**: MVP with core gameplay loop and teacher configuration

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Accessibility First**: Does this feature prioritize clarity and sensory regulation? (Yes, high contrast, multi-modal feedback, no fail state)
- [x] **Zero Barrier**: Does it work offline and on low-end devices? (Yes, PWA support and dynamic resolution strategy)
- [x] **Teacher Empowered**: Are there controls for difficulty and sensory inputs? (Yes, Settings Overlay with speed/size/language controls)
- [x] **Fat Finger Rule**: Are touch targets at least 60x60px? (Yes, defined in requirements)
- [x] **No Magic Numbers**: Are all parameters configurable via the settings object? (Yes, using Zustand store for all game parameters)

## Project Structure

### Documentation (this feature)

```text
specs/001-apple-catcher-mvp/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output
```

### Source Code (repository root)

```text
src/
├── assets/              # Sounds (ding, hooray, voice) and images (apple)
├── components/
│   ├── Game/
│   │   ├── Sketch.tsx   # p5.js logic and ml5.js integration
│   │   └── Bridge.tsx   # React-p5 bridge component
│   ├── Settings/
│   │   ├── Controls.tsx # Teacher panel sliders/toggles
│   │   └── Gate.tsx     # 3-second long-press logic
│   └── UI/
│       ├── HUD.tsx      # Score and status overlay
│       └── Layout.tsx   # High-contrast accessible layout
├── locales/             # en.json, fr.json, zh.json
├── store/
│   └── useStore.ts      # Zustand store for game state and settings
├── App.tsx              # Main entry point
└── main.tsx
```

**Structure Decision**: Single project structure as it's a client-side only web application.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |
