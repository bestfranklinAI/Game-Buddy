# Feature Specification: Apple Catcher MVP

**Feature Branch**: `001-apple-catcher-mvp`  
**Created**: 2025-12-25  
**Status**: Draft  
**Input**: User description: "Project Definition for the Apple Catcher MVP"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Student Play (Happy Path) (Priority: P1)

As a student with SEN, I want to catch falling apples with my hands so that I can learn to count in a fun and engaging way.

**Why this priority**: This is the core gameplay loop and the primary value proposition for the student.

**Independent Test**: Can be tested by opening the app, allowing camera access, and moving hands to "touch" falling apples until the target count is reached.

**Acceptance Scenarios**:

1. **Given** the app is loaded, **When** I click the large "Start" button (min 60x60px, Green #22C55E), **Then** I am prompted for camera permissions.
2. **Given** camera permission is granted, **When** the "Invisible Calibration" (2 seconds of stable hand detection) completes, **Then** the first apple falls.
3. **Given** an apple falls and my hand "touches" it (within collision radius), **Then**:
    - The apple disappears immediately.
    - A "Ding" sound plays.
    - A voice-over says the current count (e.g., "One!").
    - The current count number flashes in the center of the screen (Size: 120pt, Duration: 500ms, Color: #FACC15).
4. **Given** the target count is reached, **When** the final apple is caught, **Then**:
    - All remaining falling apples are cleared from the screen.
    - A confetti animation plays for 3 seconds.
    - A "Hooray!" sound is heard.
    - A "Play Again" button (min 60x60px, Blue #3B82F6) appears.
5. **Given** the win state is reached, **When** I click "Play Again", **Then** the game resets and starts a new session.

---

### User Story 2 - Teacher Configuration (Priority: P2)

As a teacher or therapist, I want to adjust the game difficulty and sensory settings so that I can tailor the experience to my student's specific needs.

**Why this priority**: Essential for the "Teacher Empowered" principle, allowing the game to be accessible to different ability levels.

**Independent Test**: Can be tested by long-pressing the gear icon for 3 seconds, changing a setting (like speed), and verifying the change in gameplay.

**Acceptance Scenarios**:

1. **Given** the game is running, **When** I long-press the gear icon for 3 seconds, **Then** the Settings Overlay opens.
2. **Given** the Settings Overlay is open, **When** I adjust the "Gravity" slider, **Then** the speed of falling apples changes immediately upon resuming.
3. **Given** the Settings Overlay is open, **When** I toggle the language, **Then** the voice and text feedback change to the selected language.

---

### Edge Cases

- **Camera Denied**: If the user blocks camera access, a full-screen overlay appears with a high-contrast graphic (#EF4444 Red) and text: "Camera needed to play! Please click the lock icon in your browser to allow."
- **No Hand Detected**: If no hand is detected for more than 3 seconds during gameplay, a semi-transparent "Ghost Hand" icon pulses in the center of the screen with the text: "Where is your hand?"
- **Multiple Hands**: The system must track all detected hands; if any hand's coordinates overlap with an apple's collision radius, it counts.
- **Limited Reach**: Apples must only spawn and fall within the center 80% of the canvas width and height to accommodate students with limited range of motion.
- **Orientation Change**: If the device is rotated, the canvas must re-calculate its dimensions and re-scale the webcam feed and game elements within 500ms without resetting the game state.
- **Rapid Double-Touch**: A 200ms "cooldown" is applied after an apple is caught to prevent a single hand movement from accidentally triggering multiple counts if apples are spawned too closely.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST track physical hands via webcam using ml5.js/p5.js.
- **FR-002**: System MUST render falling apples that respond to hand collisions.
- **FR-003**: System MUST provide multi-modal feedback (visual number, voice-over, sound effect) for each catch.
- **FR-004**: System MUST implement a "Teacher Gate" (3-second long-press) for settings access.
- **FR-005**: System MUST allow configuration of: Apple Speed (Gravity), Hand Sensitivity (Collision Radius), Apple Size, and Language.
- **FR-006**: System MUST persist settings locally using Zustand + LocalStorage.
- **FR-007**: System MUST be offline-capable via PWA (Vite PWA plugin).
- **FR-008**: System MUST scale the canvas to fit any screen ratio while preserving the webcam aspect ratio.
- **FR-009**: System MUST NOT send any video data to external servers (Local processing only).

### Key Entities

- **Apple**: A falling object with `x`, `y` coordinates, `speed`, and `size`.
- **Hand**: A tracked entity with `x`, `y` coordinates and a `collisionRadius`.
- **GameSession**: Tracks `currentCount`, `targetCount`, and `gameState` (Loading, Playing, Won).
- **Settings**: Persisted object containing `appleSpeed`, `handSensitivity`, `appleSize`, `soundVolume`, and `language`.

## Success Criteria *(mandatory)*

### Accessibility & SEN Considerations

- **Visuals**: High contrast colors (WCAG AAA compliant where possible). Primary palette: Green #22C55E (Start/Success), Red #EF4444 (Stop/Error), Yellow #FACC15 (Highlights).
- **Typography**: Use Nunito (Rounded Sans) as the primary font. Minimum body size 18pt, Headers 32pt+.
- **Interactions**: Minimum 60x60px touch targets for all UI buttons (Start, Settings, Play Again).
- **Forgiveness**: No "Game Over" or negative feedback. Missed apples simply fall off-screen and are replaced by new ones.

### Measurable Outcomes

- **SC-001**: Students can complete a counting session (e.g., to 5) without encountering any technical blockers or "fail" states.
- **SC-002**: Teachers can access and modify a setting (e.g., speed) in under 10 seconds.
- **SC-003**: The application maintains a minimum of 30 FPS on an iPad Gen 6 or equivalent Chromebook. If FPS drops below 25 for 3 consecutive seconds, "Dynamic Resolution" (320x240 processing) is triggered.
- **SC-004**: The app loads (including ml5.js model weights < 15s on 4G) and remains functional without an active internet connection after the first visit.
