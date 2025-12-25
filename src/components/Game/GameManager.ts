import p5 from 'p5';
import type { IGameMode, HandData } from './types';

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
  switchMode(newMode: IGameMode) {
    if (this.currentMode) {
      console.log(`Cleaning up mode: ${this.currentMode.id}`);
      this.currentMode.cleanup(this.p);
    }

    this.currentMode = newMode;
    console.log(`Setting up mode: ${this.currentMode.id}`);
    this.currentMode.setup(this.p);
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
