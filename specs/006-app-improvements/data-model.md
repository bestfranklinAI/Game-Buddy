# Data Model: App Improvements

**Feature**: 006-app-improvements  
**Date**: January 1, 2026  
**Purpose**: Define data entities for configurable game settings, voice configurations, and shape libraries to support the improvements.

## Entities

### GameSettings
Represents configurable parameters for game behavior, stored in localStorage via Zustand persist.

- **Fields**:
  - `bubbleSpeed`: number (pixels per second, default 100) - Controls drop speed in Arithmetic Rain; adjustable for mobile.
  - `questionCount`: number (default 10) - Number of questions in Arithmetic Rain; must be respected.
  - `motionSensitivity`: number (0-1, default 0.5) - Sensitivity for motion detection in Counting Basket; lower reduces false drops.
  - `onboardingEnabled`: boolean (default true) - Toggles countdown and instructions.
  - `voiceEnabled`: boolean (default true) - Enables/disables voice feedback.
- **Relationships**: Used by all game modes; updated via Settings UI.
- **Validation**: bubbleSpeed > 0, questionCount 1-50, motionSensitivity 0-1.
- **State Transitions**: Persisted on change; loaded on app start.

### VoiceConfiguration
Manages voice feedback settings for encouraging tone.

- **Fields**:
  - `selectedVoice`: string (e.g., "Google US English Female") - Voice identifier from Web Speech API.
  - `rate`: number (0.5-2, default 1) - Speech rate for pacing.
  - `pitch`: number (0-2, default 1) - Pitch for enthusiasm.
  - `volume`: number (0-1, default 0.8) - Volume level.
- **Relationships**: Integrated with speech utility; affects all voice outputs.
- **Validation**: rate and pitch within API limits.
- **State Transitions**: Configurable in Settings; applied to all speech synthesis.

### ShapeLibrary
Collection of shapes for Air Tracer game mode.

- **Fields**:
  - `shapes`: array of Shape objects - Available shapes for drawing.
- **Relationships**: Used by AirTracerMode; expanded with more options.
- **Validation**: At least 3 shapes; each shape has valid geometry.
- **State Transitions**: Static library; can be extended via code updates.

### Shape (Sub-entity)
Defines a drawable shape.

- **Fields**:
  - `name`: string (e.g., "Triangle", "Star") - Display name.
  - `points`: array of {x: number, y: number} - Coordinates for drawing path.
  - `difficulty`: string ("easy", "medium", "hard") - For future progression.
- **Relationships**: Belongs to ShapeLibrary.
- **Validation**: points array non-empty, coordinates within canvas bounds.
- **State Transitions**: N/A (static definitions).

## Data Flow
- Settings persisted in localStorage; loaded on mount.
- Voice config applied to Web Speech API calls.
- Shapes rendered in p5.js canvas with easing animations.