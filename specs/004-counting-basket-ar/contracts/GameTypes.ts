export interface CountingGameSettings {
  questionCount: number; // Default 10
  minObjects: number;    // Default 5
  maxObjects: number;    // Default 15
  pinchThreshold: number; // Pixels between thumb and index
  grabRadius: number;    // Proximity to object for grab
}

export interface CountingGameState {
  currentQuestion: number;
  totalQuestions: number;
  targetCount: number;
  currentCount: number;
  isSessionComplete: boolean;
}

export type GameAction = 
  | { type: 'START_SESSION' }
  | { type: 'NEXT_QUESTION' }
  | { type: 'OBJECT_PLACED' }
  | { type: 'RESET_SESSION' };
