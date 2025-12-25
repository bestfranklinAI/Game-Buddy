import p5 from 'p5';

export interface HandData {
  x: number;
  y: number;
  active: boolean;
}

/**
 * Interface for all game modes in the SEN platform.
 * Follows the Strategy Pattern to allow polymorphic game logic.
 */
export interface IGameMode {
  /** Unique identifier for the mode */
  readonly id: string;

  /** Called once when the mode is activated */
  setup(p: p5): void;

  /** Called every frame to update physics and logic */
  update(p: p5, handData: HandData): void;

  /** Called every frame to render to the canvas */
  draw(p: p5): void;

  /** Called when switching away from this mode to clean up resources */
  cleanup(p: p5): void;
}
