# Research: Apple Catcher MVP

## Decision: ml5.js HandPose for Vision
- **Rationale**: Privacy is paramount for SEN students. ml5.js (built on TensorFlow.js) allows for 100% local, browser-based hand tracking. It is easier to integrate with p5.js than raw MediaPipe.
- **Alternatives considered**: 
    - MediaPipe: More performant but higher complexity for initial MVP.
    - Cloud Vision APIs: Rejected due to privacy (COPPA/GDPR) and offline requirements.

## Decision: p5.js for Game Engine
- **Rationale**: p5.js has a very low barrier to entry for creative coding and simple physics (gravity/collisions). It integrates well with ml5.js.
- **Alternatives considered**: 
    - Phaser: Overkill for a simple apple-catching game.
    - Vanilla Canvas: Requires more boilerplate for basic game loops and asset management.

## Decision: Zustand for State Management
- **Rationale**: Need a way to bridge the high-frequency p5.js loop with the React UI. Zustand's simplicity and performance make it ideal for this "bridge" pattern.
- **Alternatives considered**: 
    - Redux: Too much boilerplate for this scope.
    - React Context: Can cause performance issues with high-frequency updates (60fps).

## Decision: Vite PWA for Offline Support
- **Rationale**: Schools often have unreliable internet. PWA ensures the app works once loaded.
- **Alternatives considered**: 
    - Electron: Adds installation friction; web-first is better for "Zero Barrier".

## Decision: Dynamic Resolution Strategy
- **Rationale**: To support low-end Chromebooks/iPads, we will process the webcam at 320x240 if FPS drops below 30, while keeping the canvas full-screen.
