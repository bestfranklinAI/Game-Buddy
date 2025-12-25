# Feature Specification: Multi-Game Platform Expansion

**Feature Branch**: `003-multi-game-expansion`  
**Created**: 2025-12-25  
**Status**: Draft  
**Input**: User description: "Expand the current web app to include more games. Home Page with catalog, general settings for teachers (custom objects/characters, image upload), specific game settings. New game modes: Arithmetic Rain, Bubble Popper, Air Tracer. ROI calibration, Visual Trail, Quiet Mode."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Game Selection & Navigation (Priority: P1)

As a teacher or student, I want to see a clear catalog of available games so that I can easily choose which activity to start.

**Why this priority**: This is the entry point for the new multi-game structure. Without a catalog, users cannot access the new content.

**Independent Test**: Can be fully tested by navigating to the home page, seeing the list of games with thumbnails/descriptions, and clicking one to launch it.

**Acceptance Scenarios**:

1. **Given** I am on the home page, **When** I view the catalog, **Then** I see at least four games (Apple Catcher, Arithmetic Rain, Bubble Popper, Air Tracer) with unique thumbnails and descriptions.
2. **Given** I click on a game thumbnail, **When** the action is triggered, **Then** I am taken to that specific game's play screen.

---

### User Story 2 - General Teacher Settings & Customization (Priority: P1)

As a teacher, I want to set a global preference for game objects (e.g., choosing a Pikachu or uploading a custom photo) so that the games are more engaging for my specific student's interests.

**Why this priority**: Customization is a core requirement for SEN engagement.

**Independent Test**: Can be tested by changing the global object setting to a default option (e.g., "Orange") or uploading a custom image, then starting any game and verifying the object has changed.

**Acceptance Scenarios**:

1. **Given** I am in the General Settings, **When** I select "Orange" from the default objects, **Then** all games use an orange instead of an apple.
2. **Given** I am in the General Settings, **When** I drag and drop a custom image file, **Then** the system stores it locally and uses it as the primary game object across all compatible games.

---

### User Story 3 - Range of Motion (ROI) Calibration (Priority: P2)

As a teacher, I want to calibrate the game's active area to match my student's physical reach so that they can successfully interact with all game elements regardless of mobility limitations.

**Why this priority**: Essential for accessibility, especially for students in wheelchairs or with limited reach.

**Independent Test**: Can be tested by running the calibration tool, setting a narrow vertical range, and verifying that falling objects only appear and move within that specific range.

**Acceptance Scenarios**:

1. **Given** I start the ROI Calibration, **When** I record the "High" and "Low" reach points, **Then** the game maps the top and bottom of the play area to these specific coordinates.

---

### User Story 4 - Sensory Management (Quiet Mode) (Priority: P2)

As a teacher, I want to toggle a "Quiet Mode" so that students who are sensitive to sensory input can play without being overstimulated.

**Why this priority**: Critical for students with autism or sensory processing disorders.

**Independent Test**: Can be tested by toggling "Quiet Mode" on and verifying that sounds are muted/softened and high-intensity visual effects (like explosions) are disabled.

**Acceptance Scenarios**:

1. **Given** "Quiet Mode" is ON, **When** a student catches an object, **Then** the feedback is a soft visual cue and a muted sound instead of a loud "Ding" and particle explosion.

---

### User Story 5 - New Game Mode: Arithmetic Rain (Priority: P3)

As a student, I want to solve simple math problems by catching the correct falling number so that I can practice my numeracy skills in an active way.

**Why this priority**: Expands the educational value of the platform.

**Independent Test**: Can be tested by playing the game, seeing a math problem, and verifying that catching the correct number increases the score while catching the wrong one provides "bounce" feedback.

**Acceptance Scenarios**:

1. **Given** the problem "2 + 3 = ?", **When** I catch the number "5", **Then** I receive positive reinforcement and a new problem appears.
2. **Given** the problem "2 + 3 = ?", **When** I catch the number "4", **Then** the number bounces off my hand with a gentle sound and no score is added.

---

### User Story 6 - New Game Mode: Bubble Popper (Priority: P3)

As a student with limited fine motor skills, I want to pop rising bubbles by waving my hand over them so that I can practice broad arm movements and categorization.

**Why this priority**: Provides a lower-precision alternative to catching, making the platform more inclusive.

**Independent Test**: Can be tested by playing the game, seeing bubbles rise from the bottom, and verifying that waving a hand over a target bubble (e.g., a red one) pops it.

**Acceptance Scenarios**:

1. **Given** the task is "Pop all RED bubbles", **When** I wave my hand over a red bubble, **Then** it pops with a satisfying sound and visual effect.
2. **Given** the task is "Pop all RED bubbles", **When** I wave my hand over a blue bubble, **Then** nothing happens or a "miss" sound plays.

---

### User Story 7 - New Game Mode: Air Tracer (Priority: P3)

As a student, I want to trace number outlines in the air with my hand so that I can practice pre-writing skills without the frustration of holding a physical pencil.

**Why this priority**: Specifically targets dysgraphia and fine motor development.

**Independent Test**: Can be tested by playing the game, seeing a dotted number outline, and verifying that moving the hand over the outline leaves a trail that fills the shape.

**Acceptance Scenarios**:

1. **Given** a dotted outline of the number "8", **When** I move my hand along the path, **Then** a colorful sparkle trail follows my hand and fills the outline.
2. **Given** I have filled ~80% of the number outline, **When** the threshold is reached, **Then** the number glows and transforms into the corresponding number of objects (e.g., 8 apples).

---

### Edge Cases

- **Storage Limit**: What happens when the browser's local storage is full when trying to save a custom image?
- **Calibration Reset**: How does the system handle a student moving significantly out of the calibrated ROI during gameplay?
- **Invalid Image**: How does the system handle a non-image file being dropped into the custom object slot?

## Game Mechanics *(detailed)*

### 1. Apple Catcher (Classic)
- **Objective**: Catch falling objects (apples or custom characters).
- **Movement**: Objects fall from the top at a speed determined by the difficulty setting.
- **Interaction**: Collision detection between the hand cursor and the object.
- **Feedback**: Score increases on catch; particle explosion (unless Quiet Mode is on).

### 2. Arithmetic Rain
- **Objective**: Solve a math problem by catching the correct number.
- **Flow**:
    1. A large question (e.g., "2 + 3 = ?") is displayed in the center.
    2. Multiple numbers fall from the top (one correct, others distractors).
    3. Student must catch the correct number.
- **Interaction**: 
    - Correct number: Triggers success, clears screen, spawns new problem.
    - Wrong number: Bounces off the hand with a "boing" sound; remains on screen until it falls off.
- **Difficulty Levels**:
    - Level 1: Number matching ("Find 5").
    - Level 2: Simple addition/subtraction.

### 3. Bubble Popper
- **Objective**: Pop specific bubbles rising from the bottom.
- **Movement**: Bubbles float upwards with a slight "wobble" effect.
- **Interaction**: "Swatting" motion. The hand doesn't need to "hold" the bubble; just passing through it triggers the pop.
- **Logic**:
    - Task-based: "Pop the [Color] bubbles" or "Pop numbers [Condition]".
    - Bubbles that reach the top without being popped simply disappear.

### 4. Air Tracer
- **Objective**: Trace a large number outline.
- **Flow**:
    1. A giant, dotted outline of a number appears.
    2. Hand tracking leaves a persistent "trail" (p5.js buffer).
    3. System calculates the percentage of the outline covered by the trail.
- **Success Condition**: Once ~80% of the path is covered, the number "activates" (glows, plays sound, and spawns objects).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide a Home Page acting as a game catalog with thumbnails and descriptions.
- **FR-002**: System MUST allow teachers to select from a list of default objects (Apple, Orange, Pikachu, Spider).
- **FR-003**: System MUST allow teachers to upload/drop a custom image to be used as the primary game object.
- **FR-004**: System MUST persist general settings (object choice, sensory mode, ROI) in the browser's local storage or IndexedDB.
- **FR-005**: System MUST provide an ROI Calibration tool that records Y-max and Y-min reach values.
- **FR-006**: System MUST implement "Quiet Mode" which reduces audio volume and simplifies visual animations.
- **FR-007**: System MUST implement "Arithmetic Rain" game mode with dynamic math problem generation.
- **FR-008**: System MUST implement "Bubble Popper" game mode where objects float upwards and are "popped" by hand movement.
- **FR-009**: System MUST implement "Air Tracer" game mode where students trace number outlines with their hand.
- **FR-010**: System MUST provide a "Visual Trail" toggle that adds a particle trail following the detected hand position.

### Key Entities *(include if feature involves data)*

- **Game**: Represents an activity (Title, Description, Thumbnail, Game Logic Type).
- **Settings**: Global configuration (Object Image, Sensory Mode, ROI Range, Visual Trail Toggle).
- **CustomObject**: The image data and metadata for the user-provided game object.

## Success Criteria *(mandatory)*

### Accessibility & SEN Considerations

- **Visuals**: High contrast for all new UI elements; "Quiet Mode" for sensory-sensitive users.
- **Interactions**: ROI calibration ensures all students can reach all game elements; "Visual Trail" provides continuous feedback on hand tracking.
- **Teacher Controls**: Settings are protected by the existing "Gate" mechanism to prevent accidental student changes.

### Measurable Outcomes

- **SC-001**: Users can switch between any two games in under 5 seconds.
- **SC-002**: Custom images are loaded and rendered as game objects within 1 second of game start.
- **SC-003**: ROI calibration reduces the "unreachable area" for students with limited mobility to 0%.
- **SC-004**: 100% of math problems in "Arithmetic Rain" are solvable within the student's calibrated ROI.
- **SC-005**: "Air Tracer" correctly identifies completion when ~80% of the path is covered, with a margin of error of +/- 5%.

## Assumptions

- **Arithmetic Rain**: Math problems will initially focus on addition and subtraction within the range of 0-20.
- **Bubble Popper**: Categorization tasks will include color matching and simple numerical comparisons (e.g., "greater than 5").
- **Air Tracer**: The initial set of traceable objects will be numbers 0-9.
- **Storage**: Custom images will be stored as Base64 strings in `localStorage` or as Blobs in `IndexedDB`, with a size limit of 1MB per image.
- **ROI**: The ROI calibration will be applied globally to all games that involve vertical movement (Apple Catcher, Arithmetic Rain, Bubble Popper).
