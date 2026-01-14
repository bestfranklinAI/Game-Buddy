# Feature Specification: Mobile Portrait Optimization

**Feature Branch**: `007-mobile-portrait-optimization`  
**Created**: 2026-01-14  
**Status**: Draft  
**Input**: User description: "Fix mobile responsiveness and hand tracking alignment in portrait mode"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Precise Hand Tracking on Mobile (Priority: P1)

A user holding their smartphone vertically (portrait) wants to play the game with the same precision they have on a laptop. They need the on-screen cursor (yellow spot) to follow their physical index finger exactly, regardless of the screen's narrow aspect ratio.

**Why this priority**: Precise interaction is the core value proposition of the app. If the cursor is offset, the game is unplayable and frustrating on the most common user device.

**Independent Test**: Can be tested by opening the app on a mobile device in portrait mode, entering any game mode, and verifying the yellow cursor tip aligns with the physical index finger tip across the entire screen area.

**Acceptance Scenarios**:

1. **Given** a mobile device in portrait orientation, **When** the index finger is at the top-left corner of the camera view, **Then** the yellow cursor appears exactly at the top-left corner of the canvas.
2. **Given** the camera view is cropped to "cover" the narrow mobile screen, **When** the finger moves across the screen, **Then** the mapping logic accounts for the invisible (cropped) areas of the video feed to maintain local alignment.

---

### User Story 2 - Visible and Accessible Start Action (Priority: P1)

A mobile user needs to clearly see the "Start" button and be able to trigger it without the UI being cut off or obscured by the screen's bottom bezel or notches.

**Why this priority**: Users cannot play the game if they cannot find or reach the start button. Currently, it is reported as missing or incorrectly positioned on mobile.

**Independent Test**: Can be tested on a mobile device by navigating to the "Gate" (pre-game screen) and ensuring the start button is fully visible and centered within the viewport.

**Acceptance Scenarios**:

1. **Given** a mobile screen with a high aspect ratio (e.g., 9:19.5), **When** the "Gate" screen loads, **Then** the "Hover over the button below to start" text and the actual button are visible in the lower half of the screen.
2. **Given** the mobile view, **When** the user positions their hand over the start button OR taps the button directly, **Then** the interaction triggers the game start.

---

### User Story 3 - Responsive HUD and Gameplay Layout (Priority: P2)

A user playing on a mobile phone should see essential game information (score, time, instructions) clearly without it crowding the central gameplay area.

**Why this priority**: Good UX requires that the interface adapts to smaller screens rather than just shrinking or overflowing.

**Independent Test**: Compare HUD layout on laptop vs mobile; mobile HUD should reposition elements (like stacking vertically or moving to corners) to maximize the "action zone".

**Acceptance Scenarios**:

1. **Given** a screen width of less than 480px, **When** in gameplay, **Then** HUD elements (Score, Timer) are positioned to avoid overlap with central interaction zones.
2. **Given** a portrait-mode smartphone, **When** game objects (apples, bubbles, etc.) fall, **Then** they appear within the visible canvas width without being clipped by the screen edges.

### Edge Cases

- **Landscape on Mobile**: If a user turns their phone sideways, the system should either adjust or prompt them to rotate back [Assumed: System will prioritize portrait and handle rotation gracefully].
- **Deep Notches/Islands**: UI elements should avoid "Safe Areas" top/bottom to prevent being obscured by system UI or camera hardware.
- **Varying Camera FOV**: Different mobile cameras have different fields of view; mapping must rely on the video stream metadata rather than hardcoded assumptions.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST dynamicially detect camera stream orientation and apply appropriate coordinate mapping for portrait canvas.
- **FR-002**: System MUST implement a "Cover" fit algorithm for mobile that maintains coordinate accuracy even when substantial portions of the video feed are cropped.
- **FR-003**: UI MUST use responsive layout techniques to ensure the Start Button and instructional text are always within the viewport's "Safe Area".
- **FR-004**: The interaction zone for the "Hover to Start" button MUST scale appropriately for mobile screen sizes to ensure it is achievable with finger movement.
- **FR-005**: All game modes MUST adjust their object spawn boundaries to match the visible canvas width on mobile portrait devices.

## Success Criteria

- **SC-001**: Hand tracking precision: The yellow cursor tip must align with the user's physical index finger tip with less than 10px perceived offset on standard smartphone screens.
- **SC-002**: UI Visibility: 100% of critical UI elements (Start Button, Score, Timer) must be visible and fully contained within the viewport on devices with aspect ratios from 9:16 to 9:21.
- **SC-003**: Reachability: Users must be able to trigger all interactive elements (including corner HUD items if applicable) using natural hand movements within the camera's field of view.
- **SC-004**: Loading Experience: The transition from onboarding to gameplay on mobile must be seamless, with no layout jumps or misaligned video overlays.

### Key Entities *(include if feature involves data)*

- **HandCoordinateMap**: A logic entity that translates raw 0.0-1.0 vision coordinates from the camera (which may be landscape) into localized 0-Width/0-Height pixels on a portrait canvas.
- **ResponsiveLayoutConfig**: A set of viewport-based rules that define UI element positions (e.g., small screen vs large screen).

## Assumptions
- The primary use case is mobile portrait mode.
- Users have standard smartphone aspect ratios (9:16 to 9:21).
- The "Hover" mechanic is part of the core "touchless" experience and should be preserved but optimized.
- **[Entity 2]**: [What it represents, relationships to other entities]

## Success Criteria *(mandatory)*

### Accessibility & SEN Considerations

- **Visuals**: High contrast, dyslexia-friendly fonts, text paired with icons.
- **Interactions**: 60x60px touch targets, no "Game Over", positive reinforcement.
- **Teacher Controls**: Simple "gate" for settings, adjustable difficulty/sensory inputs.

### Measurable Outcomes

- **SC-001**: [Measurable metric, e.g., "Users can complete account creation in under 2 minutes"]
- **SC-002**: [Measurable metric, e.g., "System handles 1000 concurrent users without degradation"]
- **SC-003**: [User satisfaction metric, e.g., "90% of users successfully complete primary task on first attempt"]
- **SC-004**: [Business metric, e.g., "Reduce support tickets related to [X] by 50%"]
