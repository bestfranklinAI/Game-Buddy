# Feature Specification: Gameplay and UI Enhancements

**Feature Branch**: `002-gameplay-ui-fixes`  
**Created**: 2025-12-25  
**Status**: Draft  
**Input**: User description: "The number to catch should not be specified in the setting, everygame should automaitcaly generate a random number to catch, range from 1 to 20. hand tracking should consider the hand as valid input, ie. i can use my hand touch and hold to click playagain button. Now i18n sucessfully change the sound for different language, but the actual text remain english, like play again is still in english for different language"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Randomized Game Challenge (Priority: P1)

As a player, I want each game session to have a different target number of apples to catch so that the game remains engaging and unpredictable.

**Why this priority**: This is a core gameplay change that removes the need for manual configuration and increases replayability.

**Independent Test**: Start multiple game sessions and verify that the target number varies between 1 and 20 each time.

**Acceptance Scenarios**:

1. **Given** the game is about to start, **When** a new session begins, **Then** the system generates a random target number between 1 and 20.
2. **Given** a random target number is generated, **When** the game starts, **Then** the target number is clearly displayed to the player.

---

### User Story 2 - Hand-Tracking UI Interaction (Priority: P1)

As a player using hand tracking, I want to be able to interact with UI elements (like the "Play Again" button) using my hand so that I don't have to switch to a mouse or touch screen between games.

**Why this priority**: Essential for a seamless "hands-free" experience, which is a key feature of the application.

**Independent Test**: Complete a game and use hand tracking to "click" the "Play Again" button by holding the hand over it.

**Acceptance Scenarios**:

1. **Given** the game over screen is visible, **When** the player positions their tracked hand over the "Play Again" button, **Then** the system recognizes the hand as a valid input source.
2. **Given** the hand is over the button, **When** the player holds their hand in position for a short duration, **Then** the "Play Again" action is triggered.

---

### User Story 3 - Multilingual UI Text (Priority: P2)

As a non-English speaking player, I want the UI text to be displayed in my selected language so that I can understand the game instructions and buttons.

**Why this priority**: Improves accessibility and consistency with the already implemented multilingual audio.

**Independent Test**: Change the language setting and verify that UI elements like "Play Again", "Score", and "Target" update to the correct translation.

**Acceptance Scenarios**:

1. **Given** the language is set to French, **When** the game over screen appears, **Then** the "Play Again" button text is displayed in French.
2. **Given** the language is changed during a session, **When** the UI updates, **Then** all text elements reflect the new language immediately.

---

### Edge Cases

- **Random Number Range**: Ensure the random number is inclusive of 1 and 20.
- **Hand Tracking Loss**: What happens if hand tracking is lost while holding over a button? (The interaction should reset).
- **Missing Translations**: If a translation is missing for a specific language, the system should fall back to English.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST generate a random integer between 1 and 20 (inclusive) at the start of each game session.
- **FR-002**: System MUST remove the manual "Target Number" setting from the user interface.
- **FR-003**: System MUST display the current session's target number prominently on the HUD.
- **FR-004**: System MUST allow hand-tracked coordinates to interact with UI button hitboxes.
- **FR-005**: System MUST implement a "dwell-time" or "hold" mechanism for hand-tracking interaction to prevent accidental clicks.
- **FR-006**: System MUST provide visual feedback (e.g., a progress indicator) when a hand is hovering/holding over a UI button.
- **FR-007**: System MUST translate all UI text strings (buttons, labels, HUD) based on the active i18n configuration.
- **FR-008**: System MUST ensure UI text updates dynamically when the language is changed in settings.

### Key Entities *(include if feature involves data)*

- **Game Session**: Represents a single play-through, containing the randomized target number and current score.
- **UI Component**: Represents interactive elements that now accept both mouse/touch and hand-tracking input.
- **Translation Dictionary**: The data structure containing localized strings for all supported languages.

## Success Criteria

- **SC-001**: 100% of game sessions start with a target number between 1 and 20 without user intervention.
- **SC-002**: Users can navigate from the game over screen back to a new game using only hand tracking in under 5 seconds.
- **SC-003**: All UI text elements are correctly translated in all supported languages (English, French, Chinese).
- **SC-004**: Hand-tracking interaction with buttons has a success rate of at least 95% for intentional clicks.

## Assumptions

- The hand tracking system provides stable enough coordinates for UI interaction.
- The existing i18n framework (likely `react-i18next` or similar) is already set up for audio and can be easily extended to text.
- A 1-2 second "dwell time" is appropriate for hand-tracking button activation.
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
