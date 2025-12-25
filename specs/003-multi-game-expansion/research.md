# Research: Multi-Game Platform Expansion

This document tracks the research and technical decisions for the multi-game expansion.

## Research Tasks

### 1. Custom Image Upload & Storage
- **Goal**: Determine the best way to store user-uploaded images (up to 1MB) in a client-side only app.
- **Status**: COMPLETED
- **Decision**: Use **IndexedDB with Blobs**.
- **Rationale**: 
    - **Performance**: Asynchronous I/O prevents frame drops in the game loop.
    - **Efficiency**: Storing Blobs directly avoids the 33% size penalty of Base64 encoding.
    - **Scalability**: IndexedDB has much higher storage limits than localStorage (5MB).
    - **Implementation**: Use the `idb` library for a cleaner promise-based API.

### 2. ROI Calibration Implementation
- **Goal**: Define the mathematical mapping for ROI calibration.
- **Status**: COMPLETED
- **Decision**: Use a **Clamped Linear Mapping** formula with a guided UI flow.
- **Formula**: $y_{norm} = \text{clamp}(\frac{y_{raw} - y_{high}}{y_{low} - y_{high}}, 0, 1)$ and $y_{game} = y_{norm} \times H_{game}$.
- **UI Flow**: 
    - A guided "Warm-up" phase.
    - **High Reach**: Student touches a glowing "Star" at the top.
    - **Low Reach**: Student touches a "Flower" at the bottom.
    - **Dwell Timer**: 2-second hold required to confirm each point.
- **Rationale**: This allows teachers to customize the active play area to match the specific physical reach of each student, ensuring accessibility for those with limited mobility.

### 3. Polymorphic Game Engine
- **Goal**: Design a pattern for switching game modes in p5.js.
- **Status**: COMPLETED
- **Decision**: Use the **Strategy Pattern** with a `GameMode` interface and a `GameManager` orchestrator.
- **Structure**:
    - `GameMode` (Interface): Defines lifecycle methods (`setup`, `update`, `draw`, `cleanup`).
    - `BaseGameMode` (Abstract Class): Provides shared utilities (e.g., score management, common visual effects).
    - `GameManager` (Class): Holds the current `GameMode` instance and delegates p5.js lifecycle calls to it.
- **Rationale**: This decouples the game logic from the p5.js boilerplate and the `VisionEngine`. It allows for easy addition of new games (Arithmetic Rain, Bubble Popper, etc.) without modifying the core `Sketch.ts` or `Bridge.tsx`. State transitions are handled by the `GameManager` which ensures proper cleanup of the previous mode before initializing the new one.

### 4. Air Tracer Logic
- **Goal**: Algorithm for path coverage calculation.
- **Status**: COMPLETED
- **Decision**: Use a **Point-Based Proximity Algorithm**.
- **Algorithm Details**:
    1. **Representation**: Convert numbers (0-9) into an array of points using p5.js `textToPoints()`. Each point has an `isCovered` boolean.
    2. **Detection**: On each frame, check the distance between the hand's index finger tip and all *uncovered* points. To handle fast movement, interpolate a line segment between the previous and current hand positions and check the distance from each point to this segment.
    3. **Coverage**: If `dist(hand_segment, point) < threshold`, mark the point as covered.
    4. **Percentage**: `(coveredPoints / totalPoints) * 100`.
- **Performance Optimization**:
    - Use an offscreen `p5.Graphics` buffer to "bake" the covered path, reducing the number of active draw calls.
    - Limit point density to ~100-200 points per number.
    - Use a simple distance check (squared distance `dx*dx + dy*dy < r*r`) to avoid `sqrt` calculations if performance is critical.
- **Rationale**: Point-based detection is significantly more performant than pixel-masking on low-end devices (Chromebooks/Tablets) as it avoids heavy CPU-bound pixel array iterations. It also allows for easy implementation of "guided" tracing (enforcing order).
