// @ts-ignore
import ml5 from 'ml5';
import p5 from 'p5';
import type { HandData } from './types';

/**
 * VisionEngine wraps ml5.js HandPose to provide hand tracking data.
 * It handles model loading, video processing, and coordinate mapping.
 */
export class VisionEngine {
  private handpose: any;
  private video: p5.Element | null = null;
  private predictions: any[] = [];
  private isModelLoaded = false;
  private hasCameraError = false;
  private lastDetectionTime = 0;
  private ghostHandTimeout = 2000; // 2 seconds as per spec

  private p: p5;

  constructor(p: p5) {
    this.p = p;
  }

  /**
   * Initializes the webcam and HandPose model.
   */
  async init() {
    return new Promise<void>((resolve, reject) => {
      try {
        // Create webcam capture
        this.video = this.p.createCapture(this.p.VIDEO, (stream: any) => {
          if (!stream) {
            this.hasCameraError = true;
            reject(new Error('Camera access denied'));
          } else {
            if (this.video?.elt) {
              (this.video.elt as HTMLVideoElement).play().catch(e => console.error("Video play failed", e));
            }
          }
        });
        this.video.size(640, 480);
        this.video.hide();
        
        // Initialize HandPose
        // Removed explicit runtime options to avoid WASM conflicts and let ml5 use defaults
        const options = {
          maxHands: 1,
          flipped: true
        };

        this.handpose = ml5.handPose(options, () => {
          if (!this.video) return; // Cleanup check
          
          this.isModelLoaded = true;
          console.log('HandPose Model Loaded');
          
          // Start detecting hands
          if (this.video && this.video.elt) {
            const startDetection = () => {
              if (!this.video) return; // Cleanup check
              
              if ((this.video.elt as HTMLVideoElement).readyState >= 2) {
                try {
                  this.handpose.detectStart(this.video.elt, (results: any[]) => {
                    if (results && results.length > 0) {
                      if (this.predictions.length === 0) console.log('Hand tracking active');
                      this.predictions = results;
                      this.lastDetectionTime = this.p.millis();
                    } else {
                      if (this.predictions.length > 0) console.log('Hand tracking lost');
                      this.predictions = [];
                    }
                  });
                  console.log('HandPose detection started');
                } catch (err) {
                  console.error('Error starting HandPose detection:', err);
                }
              } else {
                // Wait for video to be ready
                setTimeout(startDetection, 100);
              }
            };
            startDetection();
          }
          
          resolve();
        });
      } catch (error) {
        this.hasCameraError = true;
        reject(error);
      }
    });
  }

  /**
   * Returns the video element.
   */
  getVideo(): p5.Element | null {
    return this.video;
  }

  /**
   * Returns whether there was a camera error.
   */
  hasError(): boolean {
    return this.hasCameraError;
  }

  /**
   * Returns the current hand position and activity status.
   * Maps coordinates to the specified drawing area using "cover" fit logic.
   */
  getHandData(
    drawX?: number, 
    drawY?: number, 
    drawW?: number, 
    drawH?: number
  ): HandData {
    const dX = drawX ?? 0;
    const dY = drawY ?? 0;
    const dW = drawW ?? this.p.width;
    const dH = drawH ?? this.p.height;

    if (!this.isModelLoaded || !this.predictions || this.predictions.length === 0) {
      return { x: 0, y: 0, active: false };
    }

    // Get the first hand
    const hand = this.predictions[0];
    
    // ml5 v2 structure: hand.keypoints is an array of 21 points
    // Index finger tip is at index 8
    let indexFinger = null;
    
    // Try different ways to get the index finger tip
    if (hand.keypoints && hand.keypoints[8]) {
      indexFinger = hand.keypoints[8];
    } else if (hand.index_finger_tip) {
      indexFinger = hand.index_finger_tip;
    } else if (Array.isArray(hand) && hand[8]) {
      // Some versions of ml5 return an array of keypoints directly
      indexFinger = hand[8];
    }

    if (!indexFinger) {
      console.warn('Hand detected but index finger tip not found', hand);
      return { x: 0, y: 0, active: false };
    }

    // Use actual video dimensions for mapping if available
    const vW = (this.video?.elt as HTMLVideoElement)?.videoWidth || 640;
    const vH = (this.video?.elt as HTMLVideoElement)?.videoHeight || 480;

    // Calculate the "cover" fit source region (same logic as in Sketch.ts)
    const videoAspect = vW / vH;
    const canvasAspect = dW / dH;

    let srcX = 0;
    let srcY = 0;
    let srcW = vW;
    let srcH = vH;

    if (canvasAspect > videoAspect) {
      // Canvas is wider than video -> crop top/bottom
      const newSrcH = vW / canvasAspect;
      srcY = (vH - newSrcH) / 2;
      srcH = newSrcH;
    } else {
      // Canvas is taller than video -> crop left/right
      const newSrcW = vH * canvasAspect;
      srcX = (vW - newSrcW) / 2;
      srcW = newSrcW;
    }

    // Map video coordinates (accounting for crop) to the canvas
    // With flipped: true in ml5, the x-coordinates are already mirrored
    // We need to map from the cropped source region to the full canvas
    const x = this.p.map(indexFinger.x, srcX, srcX + srcW, dX, dX + dW);
    const y = this.p.map(indexFinger.y, srcY, srcY + srcH, dY, dY + dH);

    return { x, y, active: true };
  }

  /**
   * Returns pinch data including mapped midpoint and raw distance between thumb and index finger.
   */
  getPinchData(
    drawX?: number, 
    drawY?: number, 
    drawW?: number, 
    drawH?: number
  ): { x: number, y: number, active: boolean, distance: number } {
    const dX = drawX ?? 0;
    const dY = drawY ?? 0;
    const dW = drawW ?? this.p.width;
    const dH = drawH ?? this.p.height;

    if (!this.isModelLoaded || !this.predictions || this.predictions.length === 0) {
      return { x: 0, y: 0, active: false, distance: 1000 };
    }

    const hand = this.predictions[0];
    let thumbTip = null;
    let indexTip = null;

    if (hand.keypoints) {
      thumbTip = hand.keypoints[4];
      indexTip = hand.keypoints[8];
    }

    if (!thumbTip || !indexTip) {
      return { x: 0, y: 0, active: false, distance: 1000 };
    }

    // Raw distance in video coordinates
    const distance = this.p.dist(thumbTip.x, thumbTip.y, indexTip.x, indexTip.y);
    
    // Midpoint in video coordinates
    const midX_video = (thumbTip.x + indexTip.x) / 2;
    const midY_video = (thumbTip.y + indexTip.y) / 2;

    const vW = (this.video?.elt as HTMLVideoElement)?.videoWidth || 640;
    const vH = (this.video?.elt as HTMLVideoElement)?.videoHeight || 480;

    const videoAspect = vW / vH;
    const canvasAspect = dW / dH;

    let srcX = 0, srcY = 0, srcW = vW, srcH = vH;
    if (canvasAspect > videoAspect) {
      const newSrcH = vW / canvasAspect;
      srcY = (vH - newSrcH) / 2;
      srcH = newSrcH;
    } else {
      const newSrcW = vH * canvasAspect;
      srcX = (vW - newSrcW) / 2;
      srcW = newSrcW;
    }

    const x = this.p.map(midX_video, srcX, srcX + srcW, dX, dX + dW);
    const y = this.p.map(midY_video, srcY, srcY + srcH, dY, dY + dH);

    return { x, y, active: true, distance };
  }

  /**
   * Returns whether the model is loaded.
   */
  isReady(): boolean {
    return this.isModelLoaded;
  }

  /**
   * Draws the video feed to the canvas using "cover" fit logic.
   */
  drawVideo() {
    if (!this.video || !this.video.elt) return;
    
    const videoElt = this.video.elt as HTMLVideoElement;
    const vW = videoElt.videoWidth;
    const vH = videoElt.videoHeight;
    
    // If video isn't ready yet, don't draw anything
    if (vW === 0 || vH === 0) return;

    const dW = this.p.width;
    const dH = this.p.height;
    if (dW === 0 || dH === 0) return;

    const videoAspect = vW / vH;
    const canvasAspect = dW / dH;

    let srcX = 0;
    let srcY = 0;
    let srcW = vW;
    let srcH = vH;

    if (canvasAspect > videoAspect) {
      const newSrcH = vW / canvasAspect;
      srcY = (vH - newSrcH) / 2;
      srcH = newSrcH;
    } else {
      const newSrcW = vH * canvasAspect;
      srcX = (vW - newSrcW) / 2;
      srcW = newSrcW;
    }

    this.p.push();
    // Mirror the video feed
    this.p.translate(dW, 0);
    this.p.scale(-1, 1);
    this.p.image(this.video, 0, 0, dW, dH, srcX, srcY, srcW, srcH);
    this.p.pop();
  }

  /**
   * Returns whether the "Ghost Hand" should be shown.
   */
  shouldShowGhostHand(): boolean {
    return this.isModelLoaded && (this.p.millis() - this.lastDetectionTime > this.ghostHandTimeout);
  }
}
