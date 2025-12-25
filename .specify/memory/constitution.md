<!--
Sync Impact Report:
- Version change: [CONSTITUTION_VERSION] → 1.0.0
- List of modified principles:
    - [PRINCIPLE_1_NAME] → I. Accessibility First, Fun Always
    - [PRINCIPLE_2_NAME] → II. Zero Barrier
    - [PRINCIPLE_3_NAME] → III. Teacher Empowered
    - [PRINCIPLE_4_NAME] → IV. High Contrast & Clarity
    - [PRINCIPLE_5_NAME] → V. The "Fat Finger" Rule & Forgiveness
- Added sections:
    - Technology Stack & Architecture
    - Coding & Quality Standards
- Removed sections: None
- Templates requiring updates:
    - .specify/templates/plan-template.md (✅ updated)
    - .specify/templates/spec-template.md (✅ updated)
    - .specify/templates/tasks-template.md (✅ updated)
    - README.md (✅ updated)
- Follow-up TODOs: None
-->

# SEN Apple Counting Constitution

## Core Principles

### I. Accessibility First, Fun Always
Every design decision must prioritize clarity, forgiveness, and sensory regulation. The user interface must never punish the user; it should only encourage.

### II. Zero Barrier
No login, no setup, no internet dependency after loading. It must work on an old iPad just as well as a new laptop.

### III. Teacher Empowered
Teachers are the bridge. Give them total control over the difficulty and sensory inputs to match their specific student's needs.

### IV. High Contrast & Clarity
Use a limited color palette. Primary actions (like "Start") should be Green; Stop/Cancel should be Red. Avoid subtle gradients. Always pair text with icons.

### V. The "Fat Finger" Rule & Forgiveness
All clickable buttons must have a minimum touch target of 60x60 pixels. Margins between buttons must be substantial to prevent accidental clicks. There is no "Game Over." Positive reinforcement only (sounds/visuals) when they succeed.

## Technology Stack & Architecture

- **Framework**: Vite + React (SWC).
- **Language**: TypeScript (Strict Mode enabled).
- **Game Logic**: p5.js (Canvas rendering) + ml5.js (Vision).
- **State & Persistence**: Zustand (with Persist middleware for LocalStorage).
- **Styling**: Tailwind CSS.
- **Internationalization**: i18next (react-i18next).
- **Hosting**: GitHub Pages.

## Coding & Quality Standards

- **No Magic Numbers**: Never write hardcoded values in the game code. Always use the `settings` object (e.g., `settings.appleSpeed`).
- **Component Structure**: Separate the "Game Canvas" from the "UI Overlay" and "Settings".
- **Performance**: Maintain 30+ FPS on low-end devices. Auto-reduce resolution if FPS drops.
- **Testing**: Physical usability testing for "Teacher Gate" and accessibility audits (Lighthouse 100/100).

## Governance

- **Amendments**: All changes to this constitution require a version bump and documentation in the Sync Impact Report.
- **CI/CD**: GitHub Actions for automated builds, TypeScript checks, and deployment to GitHub Pages.
- **i18n Strategy**: Use nested keys in `src/locales/`. Fallback to English. Dynamic language list generation in Settings.

**Version**: 1.0.0 | **Ratified**: 2025-12-25 | **Last Amended**: 2025-12-25
