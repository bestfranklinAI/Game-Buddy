// GameSettings.ts - Contract for configurable game parameters
export interface GameSettings {
  bubbleSpeed: number; // Pixels per second for Arithmetic Rain bubbles
  questionCount: number; // Number of questions in Arithmetic Rain
  motionSensitivity: number; // 0-1 scale for Counting Basket motion detection
  onboardingEnabled: boolean; // Enable/disable countdown and instructions
  voiceEnabled: boolean; // Enable/disable voice feedback
}

// Validation functions
export const validateGameSettings = (settings: Partial<GameSettings>): boolean => {
  return (
    (settings.bubbleSpeed === undefined || settings.bubbleSpeed > 0) &&
    (settings.questionCount === undefined || (settings.questionCount >= 1 && settings.questionCount <= 50)) &&
    (settings.motionSensitivity === undefined || (settings.motionSensitivity >= 0 && settings.motionSensitivity <= 1))
  );
};