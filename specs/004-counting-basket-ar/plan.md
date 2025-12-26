# Implementation Plan: Counting Basket AR Game

**Branch**: `004-counting-basket-ar` | **Date**: 2025-12-26 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/004-counting-basket-ar/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Implement an AR counting game where users grab objects with finger gestures (pinch) and move them to a basket. The game will use `ml5.js` for hand landmark detection (thumb and index finger) to determine grab/release actions. It will feature 10 questions per session, with each question requiring counting a random number of objects between 5 and 15. The visual style and technology will align with the existing "Apple Catcher" game, using a live video feed as the background.

## Technical Context

**Language/Version**: TypeScript (Strict Mode)  
**Primary Dependencies**: React, Vite, p5.js, ml5.js, Zustand, Tailwind CSS, i18next  
**Storage**: Zustand (LocalStorage persistence)  
**Testing**: Manual usability testing, Lighthouse accessibility audits  
**Target Platform**: Web (Mobile/Desktop)
**Project Type**: Single project (React + p5.js)  
**Performance Goals**: 30+ FPS on low-end devices  
**Constraints**: Offline-capable, <200ms latency for hand tracking  
**Scale/Scope**: 1 new game mode, 10 questions per session, 5-15 objects per question

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Accessibility First**: Does this feature prioritize clarity and sensory regulation?
- [x] **Zero Barrier**: Does it work offline and on low-end devices?
- [x] **Teacher Empowered**: Are there controls for difficulty and sensory inputs?
- [x] **Fat Finger Rule**: Are touch targets at least 60x60px?
- [x] **No Magic Numbers**: Are all parameters configurable via the settings object?

## Project Structure

### Documentation (this feature)

```text
specs/004-counting-basket-ar/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── Game/
│   │   ├── Modes/
│   │   │   └── CountingBasketMode.ts  # New game mode logic
│   │   ├── Objects/
│   │   │   └── CountingObject.ts      # Interactive object class
│   │   └── VisionEngine.ts            # Updated for pinch detection
│   └── Settings/
│       └── Controls.tsx               # Updated for counting game settings
├── store/
│   └── useStore.ts                    # Updated state for counting game
└── locales/
    └── [lang].json                    # New strings for counting game
```

**Structure Decision**: Single project structure following the existing pattern in `src/components/Game/Modes/`.
