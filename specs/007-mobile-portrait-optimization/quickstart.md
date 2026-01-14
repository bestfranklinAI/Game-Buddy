# Quickstart: Testing Mobile Portrait Optimization

## Prerequisites
- A mobile device (iOS or Android).
- Local network access to the dev server (e.g., `http://192.168.x.x:5173`).

## Testing Steps

### 1. Hand Tracking Alignment
1. Open the app on your mobile device in **Portrait Mode**.
2. Select any game mode (e.g., Apple Catcher).
3. Move your index finger to the **top-left corner** of the physical screen.
4. Verify the yellow circle is centered under your finger.
5. Repeat for all 4 corners and the center.
6. **Pass Criteria**: Offset < 10px.

### 2. UI Visibility
1. Navigate to the **Onboarding** screen.
2. Ensure the "Start" button is visible without scrolling.
3. Check the HUD during gameplay; ensures the score isn't hidden by a notch or dynamic island.
4. **Pass Criteria**: No elements clipped or overlapping status bars.

### 3. Tap Fallback
1. On the Onboarding screen, try to start the game by **tapping** the button instead of hovering.
2. **Pass Criteria**: Game starts immediately.

## Troubleshooting
- If coordinates are shifted: Check if the phone was rotated *after* the model loaded. Refreshing fixes most initialization timing issues.
- If video is black: Ensure "Camera Permissions" are granted in the browser settings.
