# Feature Specification: App Improvements

**Feature Branch**: `006-app-improvements`  
**Created**: January 1, 2026  
**Status**: Draft  
**Input**: User description: "Audio & Tone: The default voice is described as "not nice." It is recommended to switch to a more encouraging tone. Onboarding: The game starts too suddenly. Suggestions include adding a countdown and clear instructions before the action begins. These instruction should be easy and simple to understand, especialy with animation and graphics to direct how the motion capture works and what should they do Arithmetic Rain Difficulty: Bubbles drop a bit too fast for smaller mobile screens, leaving little time to think. UI Feedback: The transition between questions is too subtle. It is suggested to have new questions pop up in the center of the screen. Settings: The option to change the number of questions currently does not function in this game. Bubble Popper Labeling: The app reads out labels like "lion face" or "cat face" because only the heads are shown. The reviewer suggests skipping the word "face" to avoid confusing children. Air Tracer Control: It is difficult to draw straight lines (like a triangle) using the current tracer. Suggestion: Consider adding a "pen" visual to the tracer to help users guide their movements more precisely. Also add more shapes and improve the animation of this game to make it more fun Counting Basket UI Consistency: The top box is confusing because its purpose changes between games. It should consistently display the same type of data, such as the score. Motion Controls: The motion sensor is sensitive to speed. Moving too fast causes objects to drop prematurely."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Enhanced Onboarding Experience (Priority: P1)

As a child user, I want to see a countdown and clear instructions with animations and graphics before the game starts, so that I understand how motion capture works and what to do.

**Why this priority**: Prevents sudden game starts and confusion, improving initial user experience and engagement.

**Independent Test**: Can be fully tested by selecting any game and observing the onboarding flow, ensuring instructions are displayed and countdown works.

**Acceptance Scenarios**:

1. **Given** user selects a game, **When** game loads, **Then** display a countdown timer before action begins.
2. **Given** onboarding screen is shown, **When** displayed, **Then** show easy-to-understand instructions with animations and graphics directing motion capture usage.
3. **Given** countdown completes, **When** it reaches zero, **Then** game starts smoothly.

---

### User Story 2 - Encouraging Audio Feedback (Priority: P2)

As a child user, I want voice feedback to use a more encouraging and positive tone instead of sounding "not nice", so that I feel motivated and supported.

**Why this priority**: Improves emotional response and user satisfaction with audio interactions.

**Independent Test**: Can be tested by triggering voice feedback in any game and evaluating the tone.

**Acceptance Scenarios**:

1. **Given** voice feedback is triggered, **When** played, **Then** use an encouraging tone.
2. **Given** user receives feedback, **When** listening, **Then** feel motivated rather than discouraged.

---

### User Story 3 - Arithmetic Rain Gameplay Adjustments (Priority: P3)

As a user playing Arithmetic Rain, I want bubbles to drop at an appropriate speed for mobile screens, clear question transitions, and functional settings, so that I have time to think and enjoy the game.

**Why this priority**: Addresses usability issues on smaller screens and incomplete features.

**Independent Test**: Can be tested in Arithmetic Rain mode by adjusting settings and observing bubble speed and question display.

**Acceptance Scenarios**:

1. **Given** playing on mobile, **When** bubbles drop, **Then** speed is adjusted for smaller screens allowing time to think.
2. **Given** new question appears, **When** transitioning, **Then** question pops up prominently in the center of the screen.
3. **Given** settings menu, **When** changing number of questions, **Then** game respects the selected number.

---

### User Story 4 - Bubble Popper Label Improvements (Priority: P3)

As a child playing Bubble Popper, I want labels to be spoken without "face" to avoid confusion, since only heads are shown.

**Why this priority**: Reduces confusion for children with the spoken labels.

**Independent Test**: Can be tested by popping bubbles and listening to spoken labels.

**Acceptance Scenarios**:

1. **Given** bubble with label like "lion face", **When** spoken, **Then** say "lion" instead of "lion face".

---

### User Story 5 - Air Tracer Control Enhancements (Priority: P3)

As a user playing Air Tracer, I want a pen visual for the tracer, more shapes, and improved animations to make drawing easier and more fun.

**Why this priority**: Improves control and engagement in the drawing game.

**Independent Test**: Can be tested in Air Tracer mode by attempting to draw shapes and observing visuals and animations.

**Acceptance Scenarios**:

1. **Given** tracing, **When** drawing, **Then** show a pen visual to guide movements.
2. **Given** game starts, **When** selecting shapes, **Then** offer more shape options.
3. **Given** drawing, **When** in progress, **Then** animations are smooth and engaging.

---

### User Story 6 - Counting Basket UI and Controls Fixes (Priority: P3)

As a user playing Counting Basket, I want the top box to consistently show score, and motion controls to be less sensitive to speed.

**Why this priority**: Improves UI consistency and control accuracy.

**Independent Test**: Can be tested in Counting Basket by observing top box and moving at different speeds.

**Acceptance Scenarios**:

1. **Given** playing Counting Basket, **When** viewing top box, **Then** it displays the score consistently.
2. **Given** moving hand, **When** at normal speed, **Then** objects do not drop prematurely.

### Edge Cases

- What happens when device does not support voice output?
- How does system handle users with accessibility needs (e.g., visual impairments)?
- What if motion capture initialization fails during onboarding?
- How does system behave if user skips onboarding?
- What if bubble speed adjustment causes performance issues on low-end devices?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST display a countdown timer before game action begins.
- **FR-002**: System MUST show clear, simple instructions with animations and graphics explaining motion capture usage.
- **FR-003**: System MUST use an encouraging tone for all voice feedback.
- **FR-004**: For Arithmetic Rain, system MUST adjust bubble drop speed based on screen size, slower for mobile.
- **FR-005**: For Arithmetic Rain, system MUST display new questions prominently in the center of the screen.
- **FR-006**: For Arithmetic Rain, system MUST respect the number of questions setting from the menu.
- **FR-007**: For Bubble Popper, system MUST speak labels without the word "face".
- **FR-008**: For Air Tracer, system MUST add a visual pen indicator to the tracer.
- **FR-009**: For Air Tracer, system MUST provide more shape options beyond current ones.
- **FR-010**: For Air Tracer, system MUST improve animations for better fun factor.
- **FR-011**: For Counting Basket, system MUST display score consistently in the top box across games.
- **FR-012**: For Counting Basket, system MUST reduce motion sensor sensitivity to prevent premature object drops.

### Key Entities *(include if feature involves data)*

- **Game Settings**: Configuration for bubble speed, number of questions, motion sensitivity.
- **Voice Configuration**: Settings for tone and encouragement level.
- **Shape Library**: Collection of shapes available in Air Tracer.

## Success Criteria *(mandatory)*

### Accessibility & SEN Considerations

- **Visuals**: High contrast, dyslexia-friendly fonts, text paired with icons.
- **Interactions**: 60x60px touch targets, no "Game Over", positive reinforcement.
- **Teacher Controls**: Simple "gate" for settings, adjustable difficulty/sensory inputs.

### Measurable Outcomes

- **SC-001**: 95% of users complete the onboarding process without reported confusion.
- **SC-002**: Voice feedback tone satisfaction increases by 50% based on user feedback.
- **SC-003**: Arithmetic Rain completion rate on mobile devices improves by 30%.
- **SC-004**: Air Tracer shape drawing accuracy improves by 40% with pen visual.
- **SC-005**: Counting Basket motion control false positives reduce by 50%.
