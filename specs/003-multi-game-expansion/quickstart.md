# Quickstart: Multi-Game Platform Expansion

This guide helps you get started with the new multi-game features.

## Setup

1.  **Install Dependencies**:
    ```bash
    npm install idb
    ```
2.  **Run Development Server**:
    ```bash
    npm run dev
    ```

## Testing the New Features

### 1. Game Catalog
- Open the app. You should see the **Home Page** with cards for:
    - Apple Catcher
    - Arithmetic Rain
    - Bubble Popper
    - Air Tracer
- Click a card to launch the game.

### 2. Custom Objects
- Go to **Settings** (via the Teacher Gate).
- Look for the **Object Selection** section.
- Choose a default (Pikachu, Spider) or **Upload** your own image.
- Start any game and verify the object has changed.

### 3. ROI Calibration
- In **Settings**, click **Calibrate Reach**.
- Follow the on-screen prompts to touch the **Star** (High) and **Flower** (Low).
- Verify that in-game objects now fall/rise within your specific reach.

### 4. Quiet Mode
- Toggle **Quiet Mode** in Settings.
- Play a game and notice the reduced audio volume and simplified animations.

## Troubleshooting
- **Hand Tracking Lag**: Ensure you are in a well-lit room. If FPS drops, the app will automatically scale down the vision resolution.
- **Storage Full**: If you cannot upload a custom image, try deleting old ones. The limit is 1MB per image.
