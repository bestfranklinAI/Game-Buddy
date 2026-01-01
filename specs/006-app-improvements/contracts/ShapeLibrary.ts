// ShapeLibrary.ts - Contract for shape collection
import { Shape } from './Shape';

export interface ShapeLibrary {
  shapes: Shape[]; // Array of available shapes
}

// Validation functions
export const validateShapeLibrary = (library: ShapeLibrary): boolean => {
  return library.shapes.length >= 3 && library.shapes.every(shape => {
    // Import validateShape if needed, but for contract, basic check
    return shape.name && shape.points && shape.points.length > 0;
  });
};

// Default shapes for Air Tracer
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
  }
];