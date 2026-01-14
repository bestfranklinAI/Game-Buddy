import p5 from 'p5';
import type { IGameMode, HandData } from './types';
import { useStore } from '../../store/useStore';

/**
 * Orchestrates the active game mode and delegates p5.js lifecycle calls.
 */
export class GameManager {
  private currentMode: IGameMode | null = null;
  private p: p5;

  constructor(p: p5) {
    this.p = p;
  }

  /**
   * Switches the active game mode.
   * Handles cleanup of the previous mode and setup of the new one.
   */
  async switchMode(newMode: IGameMode) {
    const { setLoadingStage, setLoadingProgress } = useStore.getState();
    
    if (this.currentMode) {
      console.log(`Cleaning up mode: ${this.currentMode.id}`);
      this.currentMode.cleanup(this.p);
    }

    this.currentMode = newMode;
    console.log(`Setting up mode: ${this.currentMode.id}`);
    
    setLoadingStage('assets');
    setLoadingProgress(0);
    
    // Simulate asset loading or actually preload if modes support it
    // For now, we just give it a small delay to show the loading state
    for (let i = 0; i <= 100; i += 20) {
      setLoadingProgress(i);
      await new Promise(resolve => setTimeout(resolve, 50));
    }

    this.currentMode.setup(this.p);
    
    // Wait for speech engine to be ready if it's not already
    const checkSpeechReady = async () => {
      const state = useStore.getState();
      if (!state.speechEngineReady && state.voiceEnabled && !state.quietMode) {
        console.log('GameManager: Waiting for SpeechEngine readiness...');
        // Wait up to 5 seconds
        for (let i = 0; i < 50; i++) {
          if (useStore.getState().speechEngineReady) break;
          await new Promise(r => setTimeout(r, 100));
        }
      }
    };
    
    await checkSpeechReady();
    setLoadingStage('ready');
  }

  /**
   * Delegates update call to the active mode.
   */
  update(handData: HandData) {
    this.currentMode?.update(this.p, handData);
  }

  /**
   * Delegates draw call to the active mode.
   */
  draw() {
    this.currentMode?.draw(this.p);
  }

  /**
   * Returns the ID of the current mode.
   */
  getCurrentModeId(): string | undefined {
    return this.currentMode?.id;
  }
}
