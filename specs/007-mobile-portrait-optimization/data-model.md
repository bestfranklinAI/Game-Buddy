# Data Model: Mobile Portrait Optimization

## Logical Entities

### HandCoordinateMap
Logic for transforming coordinates from a video stream (often landscape/fixed-res) to a dynamic canvas (often portrait/fluid-res).

**Properties**:
- `videoWidth`: Real width of the video stream.
- `videoHeight`: Real height of the video stream.
- `canvasWidth`: Current width of the p5 canvas.
- `canvasHeight`: Current height of the p5 canvas.
- `fit`: `cover` or `contain`.
- `isFlipped`: Whether the mapping needs to mirror the X axis.

**Calculated States**:
- `srcAspect`: `videoWidth / videoHeight`
- `destAspect`: `canvasWidth / canvasHeight`
- `scale`: The ratio used to upscale/downscale.
- `offsetX`: Cropping/Padding offset on X.
- `offsetY`: Cropping/Padding offset on Y.

## State Management Changes (Zustand)

### `useStore` Updates
- **`isMobilePortrait`**: Boolean flag set by window listener to optimize UI layouts.
- **`viewportHeight`**: Track dynamic viewport height to handle mobile browser address bars resizing the canvas.
- **`interactionSettings.enableTapFallback`**: Flag to allow standard touch start.
