import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import i18n from '../i18n';

export type GameStatus = 'idle' | 'loading' | 'playing' | 'won' | 'calibrating';
export type GameModeId = 'apple-catcher' | 'arithmetic-rain' | 'bubble-popper' | 'air-tracer';

interface AppSettings {
  highContrast: boolean;
  fontSizeMultiplier: number;
  appleSpeed: number;
  handSensitivity: number;
  appleSize: number;
  soundVolume: number;
  language: string;
  quietMode: boolean;
  visualTrail: boolean;
  roiHigh: number;
  roiLow: number;
  selectedObjectId: string;
  customObjects: Array<{ id: string; name: string; type: 'image' }>;
}

interface GameState {
  status: GameStatus;
  activeGameId: GameModeId | null;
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
  setQuietMode: (val: boolean) => void;
  setVisualTrail: (val: boolean) => void;
  setROI: (high: number, low: number) => void;
  setROIHigh: (val: number) => void;
  setROILow: (val: number) => void;
  setSelectedObjectId: (id: string) => void;
  addCustomObject: (obj: { id: string; name: string; type: 'image' }) => void;
  removeCustomObject: (id: string) => void;

  // Actions for Game
  setActiveGameId: (id: GameModeId | null) => void;
  setStatus: (status: GameStatus) => void;
  incrementCount: () => void;
  resetCount: () => void;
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
      appleSize: 100,
      soundVolume: 0.8,
      language: 'en',
      quietMode: false,
      visualTrail: true,
      roiHigh: 0,
      roiLow: 480,
      selectedObjectId: 'apple',
      customObjects: [],

      // Default Game State
      status: 'idle',
      activeGameId: null,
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
      setLanguage: (language) => {
        i18n.changeLanguage(language);
        set({ language });
      },
      setQuietMode: (quietMode) => set({ quietMode }),
      setVisualTrail: (visualTrail) => set({ visualTrail }),
      setROI: (roiHigh, roiLow) => set({ roiHigh, roiLow }),
      setROIHigh: (roiHigh) => set({ roiHigh }),
      setROILow: (roiLow) => set({ roiLow }),
      setSelectedObjectId: (selectedObjectId) => set({ selectedObjectId }),
      addCustomObject: (obj) => set((state) => ({ 
        customObjects: [...state.customObjects, obj] 
      })),
      removeCustomObject: (id) => set((state) => ({ 
        customObjects: state.customObjects.filter(o => o.id !== id) 
      })),

      // Game Actions
      setActiveGameId: (activeGameId) => set({ activeGameId }),
      setStatus: (status) => set((state) => {
        console.log(`Store: Status changing from ${state.status} to ${status}`);
        const newState: Partial<AppStore> = { status };
        if (state.status !== 'playing' && status === 'playing') {
          newState.targetCount = Math.floor(Math.random() * 20) + 1;
          newState.currentCount = 0; // Ensure count is reset when starting
          console.log(`Store: Reset game state for new session. targetCount: ${newState.targetCount}`);
        }
        return newState;
      }),
      incrementCount: () => set((state) => {
        const newCount = state.currentCount + 1;
        console.log(`Store: Incrementing count to ${newCount}/${state.targetCount}`);
        return { 
          currentCount: newCount,
          lastCatchTime: Date.now()
        };
      }),
      resetCount: () => set({ currentCount: 0 }),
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
        quietMode: state.quietMode,
        visualTrail: state.visualTrail,
        roiHigh: state.roiHigh,
        roiLow: state.roiLow,
        selectedObjectId: state.selectedObjectId,
        customObjects: state.customObjects,
        targetCount: state.targetCount,
      }),
    }
  )
);
