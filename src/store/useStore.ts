import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import i18n from '../i18n';

export type GameStatus = 'idle' | 'loading' | 'playing' | 'won' | 'calibrating';
export type GameModeId = 'apple-catcher' | 'arithmetic-rain' | 'bubble-popper' | 'air-tracer' | 'counting-basket';
export type LoadingStage = 'idle' | 'camera' | 'model' | 'assets' | 'ready';

export interface VisionProfile {
  modelComplexity: 0 | 1;
  minDetectionConfidence: number;
  minTrackingConfidence: number;
  maxHands: number;
  flipped: boolean;
}

export interface DisplayConfig {
  isMobile: boolean;
  orientation: 'landscape' | 'portrait';
  canvasScale: number;
  videoFit: 'cover' | 'contain';
}

export interface InteractionSettings {
  enableTapFallback: boolean;
}

interface AppSettings {
  highContrast: boolean;
  fontSizeMultiplier: number;
  objectSpeed: number;
  questionCount: number;
  motionSensitivity: number;
  onboardingEnabled: boolean;
  voiceEnabled: boolean;
  selectedVoice: string;
  voiceRate: number;
  voicePitch: number;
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
  pinchThreshold: number;
  grabRadius: number;
  interactionSettings: InteractionSettings;
}

interface GameState {
  status: GameStatus;
  activeGameId: GameModeId | null;
  currentCount: number;
  targetCount: number;
  lastCatchTime: number;
  handX: number;
  handY: number;
  thumbX?: number;
  thumbY?: number;
  handActive: boolean;
  isGrabbing: boolean;
  currentQuestion: number;
  totalQuestions: number;
  speechEngineReady: boolean;
  loadingStage: LoadingStage;
  loadingProgress: number;
  loadingError: string | null;
  displayConfig: DisplayConfig;
  isMobilePortrait: boolean;
}

interface AppStore extends AppSettings, GameState {
  // Actions for Settings
  setHighContrast: (val: boolean) => void;
  setFontSizeMultiplier: (val: number) => void;
  setObjectSpeed: (val: number) => void;
  setQuestionCount: (val: number) => void;
  setMotionSensitivity: (val: number) => void;
  setOnboardingEnabled: (val: boolean) => void;
  setVoiceEnabled: (val: boolean) => void;
  setSelectedVoice: (val: string) => void;
  setVoiceRate: (val: number) => void;
  setVoicePitch: (val: number) => void;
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
  setPinchThreshold: (val: number) => void;
  setGrabRadius: (val: number) => void;
  setInteractionSettings: (settings: Partial<InteractionSettings>) => void;

  // Actions for Game
  setActiveGameId: (id: GameModeId | null) => void;
  setStatus: (status: GameStatus) => void;
  incrementCount: () => void;
  resetCount: () => void;
  resetGame: () => void;
  setTargetCount: (count: number) => void;
  setHandData: (x: number, y: number, active: boolean, thumbX?: number, thumbY?: number) => void;
  setIsGrabbing: (val: boolean) => void;
  setCurrentQuestion: (val: number) => void;
  setTotalQuestions: (val: number) => void;
  nextQuestion: () => void;
  setSpeechEngineReady: (ready: boolean) => void;
  setLoadingStage: (stage: LoadingStage) => void;
  setLoadingProgress: (progress: number) => void;
  setLoadingError: (error: string | null) => void;
  setDisplayConfig: (config: Partial<DisplayConfig>) => void;
  setIsMobilePortrait: (val: boolean) => void;
}

export const useStore = create<AppStore>()(
  persist(
    (set) => ({
      // Default Settings
      highContrast: true,
      fontSizeMultiplier: 1.0,
      objectSpeed: 3,
      questionCount: 10,
      motionSensitivity: 0.5,
      onboardingEnabled: true,
      voiceEnabled: true,
      selectedVoice: '',
      voiceRate: 0.9,
      voicePitch: 1.1,
      handSensitivity: 50,
      appleSize: 100,
      soundVolume: 100,
      language: 'en',
      quietMode: false,
      visualTrail: true,
      roiHigh: 0,
      roiLow: 480,
      selectedObjectId: 'pikachu',
      customObjects: [],
      pinchThreshold: 40,
      grabRadius: 60,
      interactionSettings: {
        enableTapFallback: true,
      },

      // Default Game State
      status: 'idle',
      activeGameId: null,
      currentCount: 0,
      targetCount: 5,
      lastCatchTime: 0,
      handX: 0,
      handY: 0,
      handActive: false,
      isGrabbing: false,
      currentQuestion: 1,
      totalQuestions: 5,
      speechEngineReady: false,
      loadingStage: 'idle',
      loadingProgress: 0,
      loadingError: null,
      displayConfig: {
        isMobile: false,
        orientation: 'landscape',
        canvasScale: 1,
        videoFit: 'cover' // Restored to cover for iPad/Laptop
      },
      isMobilePortrait: false,

      // Settings Actions
      setHighContrast: (highContrast) => set({ highContrast }),
      setFontSizeMultiplier: (fontSizeMultiplier) => set({ fontSizeMultiplier }),
      setObjectSpeed: (objectSpeed) => set({ objectSpeed }),
      setQuestionCount: (questionCount) => set({ questionCount }),
      setMotionSensitivity: (motionSensitivity) => set({ motionSensitivity }),
      setOnboardingEnabled: (onboardingEnabled) => set({ onboardingEnabled }),
      setVoiceEnabled: (voiceEnabled) => set({ voiceEnabled }),
      setSelectedVoice: (selectedVoice) => set({ selectedVoice }),
      setVoiceRate: (voiceRate) => set({ voiceRate }),
      setVoicePitch: (voicePitch) => set({ voicePitch }),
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
      setPinchThreshold: (pinchThreshold) => set({ pinchThreshold }),
      setGrabRadius: (grabRadius) => set({ grabRadius }),
      setInteractionSettings: (interactionSettings) => set((state) => ({
        interactionSettings: { ...state.interactionSettings, ...interactionSettings }
      })),

      // Game Actions
      setActiveGameId: (activeGameId) => set({ activeGameId }),
      setStatus: (status) => set((state) => {
        console.log(`Store: Status changing from ${state.status} to ${status}`);
        const newState: Partial<AppStore> = { status };
        if (state.status !== 'playing' && status === 'playing') {
          const isCounting = state.activeGameId === 'counting-basket';
          newState.targetCount = isCounting 
            ? Math.floor(Math.random() * (15 - 5 + 1)) + 5
            : Math.floor(Math.random() * (20 - 5 + 1)) + 5;
          newState.currentCount = 0; // Ensure count is reset when starting
          if (isCounting) newState.currentQuestion = 1;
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
      resetCount: () => set({ currentCount: 0, isGrabbing: false }),
      resetGame: () => set(() => {
        return { 
          currentCount: 0, 
          status: 'idle',
          lastCatchTime: 0,
          isGrabbing: false,
          targetCount: Math.floor(Math.random() * (20 - 5 + 1)) + 5,
          currentQuestion: 1
        };
      }),
      setTargetCount: (targetCount) => set({ targetCount }),
      setHandData: (handX, handY, handActive, thumbX, thumbY) => set({ handX, handY, handActive, thumbX, thumbY }),
      setIsGrabbing: (isGrabbing) => set({ isGrabbing }),
      setCurrentQuestion: (currentQuestion) => set({ currentQuestion }),
      setTotalQuestions: (totalQuestions) => set({ totalQuestions }),
      nextQuestion: () => set((state) => ({
        currentQuestion: state.currentQuestion + 1,
        currentCount: 0,
        targetCount: Math.floor(Math.random() * (15 - 5 + 1)) + 5
      })),
      setSpeechEngineReady: (speechEngineReady) => set({ speechEngineReady }),
      setLoadingStage: (loadingStage) => set({ loadingStage }),
      setLoadingProgress: (loadingProgress) => set({ loadingProgress }),
      setLoadingError: (loadingError) => set({ loadingError }),
      setDisplayConfig: (config) => set((state) => ({
        displayConfig: { ...state.displayConfig, ...config }
      })),
      setIsMobilePortrait: (isMobilePortrait) => set({ isMobilePortrait }),
    }),
    {
      name: 'sen-apple-catcher-storage',
      partialize: (state) => ({
        highContrast: state.highContrast,
        fontSizeMultiplier: state.fontSizeMultiplier,
        objectSpeed: state.objectSpeed,
        questionCount: state.questionCount,
        motionSensitivity: state.motionSensitivity,
        onboardingEnabled: state.onboardingEnabled,
        voiceEnabled: state.voiceEnabled,
        selectedVoice: state.selectedVoice,
        voiceRate: state.voiceRate,
        voicePitch: state.voicePitch,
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
        pinchThreshold: state.pinchThreshold,
        grabRadius: state.grabRadius,
        interactionSettings: state.interactionSettings,
      }),
    }
  )
);
