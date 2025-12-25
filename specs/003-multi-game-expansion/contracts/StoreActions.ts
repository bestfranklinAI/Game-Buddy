/**
 * Actions available in the Zustand store for managing the multi-game platform.
 */
export interface IStoreActions {
  // Navigation
  navigateToGame: (gameId: string | null) => void;

  // Settings
  updateSettings: (settings: Partial<AppSettings>) => void;
  setROI: (high: number, low: number) => void;
  
  // Custom Objects
  uploadCustomObject: (file: File) => Promise<string>;
  deleteCustomObject: (id: string) => Promise<void>;

  // Game Lifecycle
  setGameStatus: (status: 'idle' | 'calibrating' | 'playing' | 'won') => void;
  incrementScore: (points?: number) => void;
  resetScore: () => void;
  
  // Vision Data
  updateHandData: (x: number, y: number, active: boolean) => void;
}
