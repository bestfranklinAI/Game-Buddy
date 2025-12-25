import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type GameStatus = 'idle' | 'loading' | 'playing' | 'won';

interface AppSettings {
  highContrast: boolean;
  fontSizeMultiplier: number;
  appleSpeed: number;
  handSensitivity: number;
  appleSize: number;
  soundVolume: number;
  language: string;
}

interface GameState {
  status: GameStatus;
  currentCount: number;
  targetCount: number;
  lastCatchTime: number;
  handX: number;
  handY: number;
  handActive: boolean;
}

interface AppStore extends AppSettings, GameState {
  // Actions for Settings
  setHighContrast: (val: boolean) => void;
  setFontSizeMultiplier: (val: number) => void;
  setAppleSpeed: (val: number) => void;
  setHandSensitivity: (val: number) => void;
  setAppleSize: (val: number) => void;
  setSoundVolume: (val: number) => void;
  setLanguage: (val: string) => void;

  // Actions for Game
  setStatus: (status: GameStatus) => void;
  incrementCount: () => void;
  resetGame: () => void;
  setTargetCount: (count: number) => void;
  setHandData: (x: number, y: number, active: boolean) => void;
}

export const useStore = create<AppStore>()(
  persist(
    (set) => ({
      // Default Settings
      highContrast: true,
      fontSizeMultiplier: 1.0,
      appleSpeed: 5,
      handSensitivity: 50,
      appleSize: 60,
      soundVolume: 0.8,
      language: 'en',

      // Default Game State
      status: 'idle',
      currentCount: 0,
      targetCount: 5,
      lastCatchTime: 0,
      handX: 0,
      handY: 0,
      handActive: false,

      // Settings Actions
      setHighContrast: (highContrast) => set({ highContrast }),
      setFontSizeMultiplier: (fontSizeMultiplier) => set({ fontSizeMultiplier }),
      setAppleSpeed: (appleSpeed) => set({ appleSpeed }),
      setHandSensitivity: (handSensitivity) => set({ handSensitivity }),
      setAppleSize: (appleSize) => set({ appleSize }),
      setSoundVolume: (soundVolume) => set({ soundVolume }),
      setLanguage: (language) => set({ language }),

      // Game Actions
      setStatus: (status) => set((state) => {
        const newState: Partial<AppStore> = { status };
        if (state.status === 'idle' && status === 'playing') {
          newState.targetCount = Math.floor(Math.random() * 20) + 1;
        }
        return newState;
      }),
      incrementCount: () => set((state) => ({ 
        currentCount: state.currentCount + 1,
        lastCatchTime: Date.now()
      })),
      resetGame: () => set({ 
        currentCount: 0, 
        status: 'playing',
        lastCatchTime: 0,
        targetCount: Math.floor(Math.random() * 20) + 1
      }),
      setTargetCount: (targetCount) => set({ targetCount }),
      setHandData: (handX, handY, handActive) => set({ handX, handY, handActive }),
    }),
    {
      name: 'sen-apple-catcher-storage',
      partialize: (state) => ({
        highContrast: state.highContrast,
        fontSizeMultiplier: state.fontSizeMultiplier,
        appleSpeed: state.appleSpeed,
        handSensitivity: state.handSensitivity,
        appleSize: state.appleSize,
        soundVolume: state.soundVolume,
        language: state.language,
        targetCount: state.targetCount,
      }),
    }
  )
);
