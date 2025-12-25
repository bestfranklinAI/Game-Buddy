# Data Model: Multi-Game Platform Expansion

This document defines the entities and state structure for the multi-game expansion.

## Entities

### 1. Game
Represents an available activity in the catalog.
- `id`: `string` (Unique identifier, e.g., 'apple-catcher')
- `title`: `string` (Display name)
- `description`: `string` (Short summary for teachers)
- `thumbnail`: `string` (Path to image or icon)
- `mode`: `GameModeId` (Enum: 'apple-catcher', 'arithmetic-rain', 'bubble-popper', 'air-tracer')

### 2. AppSettings (Global)
Persisted configuration that applies across all games.
- `language`: `string` (e.g., 'en', 'fr')
- `soundVolume`: `number` (0.0 to 1.0)
- `highContrast`: `boolean`
- `visualTrail`: `boolean` (Toggle for hand particle trail)
- `quietMode`: `boolean` (Reduces sensory input)
- `roiHigh`: `number` (Calibrated Y-coordinate for high reach, 0-480)
- `roiLow`: `number` (Calibrated Y-coordinate for low reach, 0-480)
- `selectedObjectId`: `string` (ID of the character/object to use, e.g., 'apple', 'pikachu', 'custom-1')

### 3. CustomObject
User-uploaded assets stored in IndexedDB.
- `id`: `string` (Unique identifier)
- `name`: `string` (User-provided name)
- `blob`: `Blob` (The image data)
- `type`: `string` (MIME type)

## State Structure (Zustand)

```typescript
interface AppStore {
  // Navigation
  activeGameId: string | null; // null means Home Page
  
  // Settings
  settings: AppSettings;
  
  // Game State (Shared)
  status: 'idle' | 'calibrating' | 'playing' | 'won';
  score: number;
  handData: {
    x: number;
    y: number;
    active: boolean;
  };
  
  // Game-Specific State (Transient)
  modeState: {
    arithmetic?: {
      question: string;
      answer: number;
      options: number[];
    };
    bubble?: {
      targetColor: string;
    };
    tracer?: {
      targetNumber: number;
      coverage: number;
    };
  };
}
```

## Relationships
- **Settings** references **CustomObject** via `selectedObjectId`.
- **AppStore** manages the lifecycle of the active **Game**.
