# Feature Specification: Counting Basket AR Game

**Feature Branch**: `004-counting-basket-ar`  
**Created**: 2025-12-26  
**Status**: Draft  
**Input**: User description: "This game will allows user to count number of object and then put the object one by one from the left to the right in a basket. It works by detecting the thumb and index finger until reaching a pariticular distance that signal are grab action, then it hold and steadily move to the right, and release them. It also neet to show the video directly like an AR game like what the catcher does. This game aims at teaching student how to count"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Basic Counting and Moving (Priority: P1)

A student sees a set of objects (e.g., blocks) on the left side of the screen and an empty basket on the right. They use their hand to "pinch" an object by bringing their thumb and index finger together, drag it across the screen to the basket, and release it by opening their fingers. The game increments a counter for each object successfully placed in the basket.

**Why this priority**: This is the core gameplay loop that delivers the primary educational value of teaching counting through physical interaction.

**Independent Test**: Can be tested by spawning 3 objects, moving them one by one to the basket, and verifying the counter reaches 3.

**Acceptance Scenarios**:

1. **Given** the game has started with 5 objects on the left, **When** the user pinches an object and moves it into the basket, **Then** the object disappears from the hand and the basket count increases to 1.
2. **Given** an object is being held, **When** the user releases their fingers outside the basket area, **Then** the object returns to its starting position on the left.

---

### User Story 2 - AR Visual Feedback (Priority: P2)

The student sees their own video feed as the background, making the objects appear as if they are in the room with them. When an object is "grabbed", it provides visual feedback (e.g., a glow or slight scale change) and follows the hand's movement precisely.

**Why this priority**: Enhances engagement and provides the "AR" experience requested, making the interaction more intuitive.

**Independent Test**: Can be tested by moving the hand around the screen without grabbing and then with grabbing, ensuring the object follows the hand only when the pinch gesture is active.

**Acceptance Scenarios**:

1. **Given** the camera is active, **When** the user moves their hand, **Then** the video feed remains smooth and the hand position is tracked in real-time.
2. **Given** the user's fingers are close to an object, **When** the pinch distance threshold is met, **Then** the object visually attaches to the hand.

---

### User Story 3 - Session Completion (Priority: P3)

Once all objects have been moved to the basket, the student is presented with a clear visual and/or auditory celebration (e.g., "Great job! You counted 5 objects!") and an option to play again.

**Why this priority**: Provides closure to the learning activity and reinforces the counting goal.

**Independent Test**: Can be tested by completing a full set of objects and verifying the success message appears.

**Acceptance Scenarios**:

1. **Given** only one object remains on the left, **When** that object is placed in the basket, **Then** a "Success" screen or animation is triggered.

---

### Edge Cases

- **What happens when the hand leaves the camera view while holding an object?** The object should return to its last known valid position or its starting position to avoid being "lost".
- **How does the system handle multiple hands?** The system should prioritize the first detected hand or the one closest to an object to avoid conflicting inputs.
- **What if the pinch gesture is detected but no object is nearby?** No action should be taken; the "grab" should only trigger if the hand is within a certain proximity to an object.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display a live video feed as the background of the game.
- **FR-002**: System MUST spawn a configurable number of interactive objects (default: 5) on the left side of the screen.
- **FR-003**: System MUST use the object types/images specified in the application's general settings (supporting both pre-selected preferences and user-uploaded assets).
- **FR-004**: System MUST detect the 3D or 2D coordinates of the thumb tip and index finger tip.
- **FR-004**: System MUST calculate the Euclidean distance between the thumb and index finger tips.
- **FR-005**: System MUST trigger a "grab" state when the finger distance is below a defined threshold (e.g., 30 pixels) AND the hand is within the collision bounds of an object.
- **FR-006**: System MUST update the object's position to match the hand's midpoint while in the "grab" state.
- **FR-007**: System MUST trigger a "release" state when the finger distance exceeds the threshold.
- **FR-008**: System MUST increment the session counter and remove the object from play if it is released within the basket's target area.
- **FR-009**: System MUST display a real-time counter showing "[Current] / [Total]" objects collected.

### Success Criteria

- **SC-001**: Users can complete a 5-object counting task in under 60 seconds.
- **SC-002**: The pinch gesture is recognized with at least 90% accuracy when the hand is fully visible within the camera frame.
- **SC-003**: The game maintains a minimum of 24 frames per second (FPS) on standard hardware to ensure a smooth AR experience.
- **SC-004**: 100% of objects return to their starting position if dropped outside the basket, preventing "stuck" states.

### Key Entities *(include if feature involves data)*

- **GameSession**: Tracks the current state of a counting task, including total objects, collected objects, and time elapsed.
- **InteractiveObject**: Represents the item being counted (e.g., a block or fruit), with properties for position, grab state, and original position.
- **Basket**: Defines the target area on the right side of the screen where objects must be placed.

## Assumptions

- The user has a working webcam.
- The lighting conditions are sufficient for hand tracking.
- The "objects" are generic 2D or 3D assets (e.g., colored blocks) unless specified otherwise.
- The "basket" is a static visual element on the right side of the screen.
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
