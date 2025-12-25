# Implementation Plan: Multi-Game Platform Expansion

**Branch**: `003-multi-game-expansion` | **Date**: 2025-12-25 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/003-multi-game-expansion/spec.md`

## Summary

This feature expands the SEN Apple Catcher into a multi-game platform. It introduces a home page catalog, global teacher settings for custom objects (including image uploads), and three new game modes: Arithmetic Rain (math), Bubble Popper (categorization), and Air Tracer (pre-writing). Key technical improvements include ROI calibration for accessibility, a "Quiet Mode" for sensory regulation, and a refactored polymorphic game engine to support diverse mechanics while reusing the core vision and physics logic.

## Technical Context

**Language/Version**: TypeScript (Strict Mode)  
**Primary Dependencies**: Vite, React 18, p5.js, ml5.js, Zustand, Tailwind CSS, i18next  
**Storage**: LocalStorage (Base64 for small images) or IndexedDB (for larger custom objects)  
**Testing**: Physical usability testing, Lighthouse accessibility audits  
**Target Platform**: Web (Browsers, optimized for low-end iPads/Chromebooks)
**Project Type**: Web application (Client-side monolith)  
**Performance Goals**: 60 fps target, 30+ fps minimum with auto-resolution scaling  
**Constraints**: Offline-capable (PWA), 0% latency (local processing), 100% privacy (no cloud images)  
**Scale/Scope**: 4 game modes, global settings, ROI calibration, custom object system

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Accessibility First**: "Quiet Mode" and ROI calibration prioritize sensory regulation and physical reach.
- [x] **Zero Barrier**: Entirely client-side, works offline via PWA.
- [x] **Teacher Empowered**: Global settings for objects, sensory inputs, and ROI.
- [x] **Fat Finger Rule**: All UI elements follow the 60x60px touch target rule.
- [x] **No Magic Numbers**: All game parameters (speed, size, gravity, ROI) are driven by the Zustand store.

## Project Structure

### Documentation (this feature)

```text
specs/003-multi-game-expansion/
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
├── components/
│   ├── Game/
│   │   ├── Modes/       # New: Game-specific logic (Arithmetic, Bubble, Tracer)
│   │   ├── Objects/     # New: Reusable game objects (FallingObject, Bubble, etc.)
│   │   ├── Sketch.ts    # Refactored: Polymorphic game loop
│   │   └── VisionEngine.ts
│   ├── UI/
│   │   ├── Catalog/     # New: Home page game cards
│   │   └── Settings/    # Updated: Global & Game-specific settings
├── store/
│   └── useStore.ts      # Updated: Multi-game state & custom objects
├── assets/
│   └── images/          # New: Default object options (Pikachu, Spider, etc.)
```

**Structure Decision**: Single project structure. We will introduce a `Modes/` directory within `components/Game/` to encapsulate game-specific logic while keeping the core `Sketch.ts` as the orchestrator.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |
