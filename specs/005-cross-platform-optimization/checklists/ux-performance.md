# UX & Performance Checklist: Cross-Platform Optimization

## iPad & Safari Reliability
- [x] Video plays automatically on Safari (playsinline, muted)
- [x] Canvas resizes correctly on orientation change
- [x] Video fit modes (Cover/Contain) are implemented
- [x] No "dark screen" on startup

## Tracking Accuracy
- [x] Coordinate smoothing (Lerp) implemented
- [x] Mobile-optimized model profile (Lite) used on tablets
- [x] Coordinate mapping handles different aspect ratios correctly

## Loading Experience
- [x] Branded loading overlay with pulsing apple
- [x] Stage-based progress reporting (Camera -> Model -> Assets)
- [x] Error handling for camera access
- [x] Smooth transition to gameplay

## Polish
- [x] Debounced window resizing
- [x] i18n support for loading messages
