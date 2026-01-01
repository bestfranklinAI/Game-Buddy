import p5 from 'p5';

export interface HandData {
  x: number;
  y: number;
  thumbX?: number;
  thumbY?: number;
  active: boolean;
  distance?: number;
}

export interface IGameMode {
  readonly id: string;
  setup(p: p5): void;
  update(p: p5, handData: HandData): void;
  draw(p: p5): void;
  cleanup(p: p5): void;
}
