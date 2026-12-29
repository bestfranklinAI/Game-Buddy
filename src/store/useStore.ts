import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AppStore {
  objectSpeed: number;
  questionCount: number;
  motionSensitivity: number;
  appleSize: number;
  soundVolume: number;
  roiHigh: number;
  roiLow: number;
  selectedObjectId: string;
  customObjects: Array<{ id: string; name: string; type: 'image' }>;
  pinchThreshold: number;
  grabRadius: number;

  setObjectSpeed: (val: number) => void;
  setQuestionCount: (val: number) => void;
  setMotionSensitivity: (val: number) => void;
  setAppleSize: (val: number) => void;
  setSoundVolume: (val: number) => void;
  setROI: (high: number, low: number) => void;
  setROIHigh: (val: number) => void;
  setROILow: (val: number) => void;
  setSelectedObjectId: (id: string) => void;
  addCustomObject: (obj: { id: string; name: string; type: 'image' }) => void;
  removeCustomObject: (id: string) => void;
  setPinchThreshold: (val: number) => void;
  setGrabRadius: (val: number) => void;
}

export const useStore = create<AppStore>()(
  persist(
    (set) => ({
      // Default Settings
      objectSpeed: 3,
      questionCount: 5,
      motionSensitivity: 0.5,
      appleSize: 100,
      soundVolume: 100,
      roiHigh: 0,
      roiLow: 480,
      selectedObjectId: 'apple',
      customObjects: [],
      pinchThreshold: 40,
      grabRadius: 60,
      setObjectSpeed: (objectSpeed) => set({ objectSpeed }),
      setQuestionCount: (questionCount) => set({ questionCount }),
      setMotionSensitivity: (motionSensitivity) => set({ motionSensitivity }),
      setAppleSize: (appleSize) => set({ appleSize }),
      setSoundVolume: (soundVolume) => set({ soundVolume }),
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

    }),
    {
      name: 'sen-apple-catcher-storage',
      merge: (stored, current) => {
        const saved = stored as Partial<typeof current> | undefined;
        const id = saved?.selectedObjectId;
        const supported = typeof id === 'string' && (['apple', 'bunny', 'spider', 'star'].includes(id) || id.startsWith('custom-'));
        return { ...current, ...saved, selectedObjectId: supported ? id : current.selectedObjectId };
      },
      partialize: (state) => ({
        objectSpeed: state.objectSpeed,
        questionCount: state.questionCount,
        motionSensitivity: state.motionSensitivity,
        appleSize: state.appleSize,
        soundVolume: state.soundVolume,
        roiHigh: state.roiHigh,
        roiLow: state.roiLow,
        selectedObjectId: state.selectedObjectId,
        customObjects: state.customObjects,
        pinchThreshold: state.pinchThreshold,
        grabRadius: state.grabRadius,
      }),
    }
  )
);

// Live coordinates change many times a second. Never send them through localStorage.
export const usePointer = create(() => ({ handY: 0, handActive: false }))
