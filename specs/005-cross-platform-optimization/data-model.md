# Data Model: Cross-Platform Optimization

## 1. Vision Profile
Defines the configuration for the ML model based on hardware capabilities.

| Field | Type | Description |
| :--- | :--- | :--- |
| `modelComplexity` | `0 | 1` | 0 for Lite (mobile), 1 for Full (desktop). |
| `minDetectionConfidence` | `number` | 0.0 to 1.0. Higher = more stable but harder to find. |
| `minTrackingConfidence` | `number` | 0.0 to 1.0. Higher = more stable tracking. |
| `maxHands` | `number` | Usually 1 for our games. |

## 2. Loading State (Store Update)
Tracks the progress of the initialization sequence.

| Field | Type | Description |
| :--- | :--- | :--- |
| `stage` | `string` | 'idle' | 'camera' | 'model' | 'assets' | 'ready' |
| `progress` | `number` | 0 to 100. |
| `error` | `string | null` | Error message if initialization fails. |

## 3. Display Configuration
Calculated values for responsive rendering.

| Field | Type | Description |
| :--- | :--- | :--- |
| `isMobile` | `boolean` | Detected via UserAgent. |
| `orientation` | `'landscape' | 'portrait'` | Current screen orientation. |
| `canvasScale` | `number` | Scaling factor for game objects. |
| `videoFit` | `'cover' | 'contain'` | How the video background fits the canvas. |
