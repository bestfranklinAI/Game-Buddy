// Shape.ts - Contract for drawable shapes
export interface Point {
  x: number;
  y: number;
}

export interface Shape {
  name: string; // Display name (e.g., "Triangle")
  points: Point[]; // Array of points defining the shape path
  difficulty: 'easy' | 'medium' | 'hard'; // Difficulty level
}

// Validation functions
export const validateShape = (shape: Shape): boolean => {
  return (
    shape.name.length > 0 &&
    shape.points.length > 0 &&
    shape.points.every(p => typeof p.x === 'number' && typeof p.y === 'number')
  );
};