# Quickstart: Cross-Platform Optimization

## 1. Responsive Canvas
To handle window resizing, add the `windowResized` function to `Sketch.ts`:

```typescript
p.windowResized = () => {
  p.resizeCanvas(p.windowWidth, p.windowHeight);
};
```

## 2. Optimized Vision Engine
Initialize `VisionEngine` with a profile based on the device:

```typescript
const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
const profile = isMobile ? MOBILE_PROFILE : DESKTOP_PROFILE;
this.handpose = ml5.handPose(profile, callback);
```

## 3. Safari Video Fix
Ensure the video element has the correct attributes:

```typescript
this.video = p.createCapture(p.VIDEO, (stream) => {
  const videoElt = this.video.elt;
  videoElt.setAttribute('playsinline', '');
  videoElt.setAttribute('muted', '');
  videoElt.muted = true;
  videoElt.play();
});
```

## 4. Loading Overlay
Wrap the `Bridge` in a component that shows a loading screen until `status === 'playing'`.
Update `VisionEngine` to call `setStatus('playing')` only after the first hand detection or after a timeout once the model is loaded.
