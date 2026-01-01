export interface Point {
  x: number;
  y: number;
}

export interface Shape {
  name: string;
  points: Point[];
  difficulty: 'easy' | 'medium' | 'hard';
}

export const defaultShapes: Shape[] = [
  {
    name: 'Triangle',
    points: [{ x: 0, y: -50 }, { x: -43, y: 25 }, { x: 43, y: 25 }],
    difficulty: 'easy'
  },
  {
    name: 'Square',
    points: [{ x: -50, y: -50 }, { x: 50, y: -50 }, { x: 50, y: 50 }, { x: -50, y: 50 }],
    difficulty: 'easy'
  },
  {
    name: 'Circle',
    points: [], // Special case: use ellipse instead of polygon
    difficulty: 'medium'
  },
  {
    name: 'Star',
    points: [
      { x: 0, y: -50 }, { x: 15, y: -15 }, { x: 50, y: -15 },
      { x: 23, y: 10 }, { x: 30, y: 45 }, { x: 0, y: 25 },
      { x: -30, y: 45 }, { x: -23, y: 10 }, { x: -50, y: -15 },
      { x: -15, y: -15 }
    ],
    difficulty: 'hard'
  },
  {
    name: 'Heart',
    points: [
      { x: 0, y: 30 }, { x: -40, y: -10 }, { x: -40, y: -40 },
      { x: -20, y: -50 }, { x: 0, y: -30 }, { x: 20, y: -50 },
      { x: 40, y: -40 }, { x: 40, y: -10 }
    ],
    difficulty: 'medium'
  },
  {
    name: 'Diamond',
    points: [{ x: 0, y: -50 }, { x: 40, y: 0 }, { x: 0, y: 50 }, { x: -40, y: 0 }],
    difficulty: 'easy'
  },
  {
    name: 'Pentagon',
    points: [
      { x: 0, y: -50 },
      { x: 48, y: -15 },
      { x: 30, y: 40 },
      { x: -30, y: 40 },
      { x: -48, y: -15 }
    ],
    difficulty: 'medium'
  },
  {
    name: 'Hexagon',
    points: [
      { x: 0, y: -50 },
      { x: 43, y: -25 },
      { x: 43, y: 25 },
      { x: 0, y: 50 },
      { x: -43, y: 25 },
      { x: -43, y: -25 }
    ],
    difficulty: 'medium'
  },
  {
    name: 'Cross',
    points: [
      { x: -15, y: -45 }, { x: 15, y: -45 }, { x: 15, y: -15 }, { x: 45, y: -15 },
      { x: 45, y: 15 }, { x: 15, y: 15 }, { x: 15, y: 45 }, { x: -15, y: 45 },
      { x: -15, y: 15 }, { x: -45, y: 15 }, { x: -45, y: -15 }, { x: -15, y: -15 }
    ],
    difficulty: 'hard'
  },
  {
    name: 'Arrow',
    points: [
      { x: 0, y: -50 }, { x: 40, y: -10 }, { x: 15, y: -10 }, { x: 15, y: 40 },
      { x: -15, y: 40 }, { x: -15, y: -10 }, { x: -40, y: -10 }
    ],
    difficulty: 'medium'
  }
];