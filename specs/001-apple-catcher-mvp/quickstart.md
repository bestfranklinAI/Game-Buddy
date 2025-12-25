# Quickstart: Apple Catcher MVP

## Development Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run Development Server**:
   ```bash
   npm run dev
   ```

3. **Build for Production**:
   ```bash
   npm run build
   ```

## Key Components

- **`src/store/useStore.ts`**: The central source of truth for settings and game state.
- **`src/components/Game/Sketch.tsx`**: Contains the p5.js `setup()` and `draw()` loops.
- **`src/components/Settings/Gate.tsx`**: Implements the 3-second long-press for teacher access.

## Testing

- **Accessibility**: Run `npm run lint` and check Chrome Lighthouse (Accessibility tab).
- **Hand Tracking**: Ensure you are in a well-lit room for ml5.js to detect hands accurately.
