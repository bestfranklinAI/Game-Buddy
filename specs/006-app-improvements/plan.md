# Implementation Plan: App Improvements

**Branch**: `006-app-improvements` | **Date**: January 1, 2026 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/006-app-improvements/spec.md`

## Summary

Implement a series of minor improvements to enhance the user experience, including a new onboarding flow with a countdown and animated instructions, encouraging voice feedback using the Web Speech API, and various gameplay fixes for Arithmetic Rain, Bubble Popper, Air Tracer, and Counting Basket. The technical approach focuses on using p5.js for smooth animations with easing and the Web Speech API for natural, positive voiceovers.

## Technical Context

**Language/Version**: TypeScript, React (Vite)
**Primary Dependencies**: p5.js, ml5.js, Zustand, Tailwind CSS, i18next
**Storage**: LocalStorage (via Zustand persist)
**Testing**: Manual usability testing, Lighthouse accessibility audits
**Target Platform**: Web (Mobile/Tablet/Desktop)
**Project Type**: Single project (React + p5.js)
**Performance Goals**: 60 FPS on modern devices, 30+ FPS on low-end devices
**Constraints**: Offline-capable, zero-barrier (no login)
**Scale/Scope**: Minor improvements across multiple game modes

## Constitution Check

- [X] **Accessibility First**: Does this feature prioritize clarity and sensory regulation? (Yes, encouraging voice and clear onboarding)
- [X] **Zero Barrier**: Does it work offline and on low-end devices? (Yes, uses Web Speech API and optimized p5.js)
- [X] **Teacher Empowered**: Are there controls for difficulty and sensory inputs? (Yes, new settings for speed and sensitivity)
- [X] **Fat Finger Rule**: Are touch targets at least 60x60px? (Yes, maintained)
- [X] **No Magic Numbers**: Are all parameters configurable via the settings object? (Yes, bubble speed and sensitivity added to settings)

## Project Structure

### Documentation (this feature)

```text
specs/006-app-improvements/
├── plan.md              # This file
├── research.md          # Voiceover and animation research
├── data-model.md        # Settings and shape entities
├── quickstart.md        # Implementation steps
├── contracts/           # Interfaces for settings and shapes
└── tasks.md             # Task list
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── Game/
│   │   ├── Modes/       # Game mode logic (fixes here)
│   │   └── Sketch.ts    # Main p5.js sketch (animations)
│   ├── Settings/        # Settings UI (new controls)
│   └── UI/              # UI components (Onboarding)
├── store/
│   └── useStore.ts      # Global state (GameSettings)
├── utils/
│   └── speech.ts        # Voice feedback logic
└── assets/              # Shapes and sounds
```

**Structure Decision**: Single project structure as it's a React application with p5.js integrated.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| None | N/A | N/A |
