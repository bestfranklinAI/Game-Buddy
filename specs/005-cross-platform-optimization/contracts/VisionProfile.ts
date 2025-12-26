export interface VisionProfile {
  modelComplexity: 0 | 1;
  minDetectionConfidence: number;
  minTrackingConfidence: number;
  maxHands: number;
  flipped: boolean;
}

export const DESKTOP_PROFILE: VisionProfile = {
  modelComplexity: 1,
  minDetectionConfidence: 0.5,
  minTrackingConfidence: 0.5,
  maxHands: 1,
  flipped: true
};

export const MOBILE_PROFILE: VisionProfile = {
  modelComplexity: 0,
  minDetectionConfidence: 0.7,
  minTrackingConfidence: 0.7,
  maxHands: 1,
  flipped: true
};
