// @ts-ignore
import ml5 from 'ml5';
import p5 from 'p5';

export interface HandData {
  x: number;
  y: number;
  active: boolean;
}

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
    // Try to force WebGL backend to avoid WebGPU errors in some browsers
    try {
      // @ts-ignore
      if (window.ml5 && typeof window.ml5.setBackend === 'function') {
        // @ts-ignore
        window.ml5.setBackend('webgl');
      }
    } catch (e) {
      console.warn('Could not set ml5 backend:', e);
    }

    return new Promise<void>((resolve, reject) => {
      try {
        // Create webcam capture
        this.video = this.p.createCapture(this.p.VIDEO, (stream: any) => {
          if (!stream) {
            this.hasCameraError = true;
            reject(new Error('Camera access denied'));
          }
        });
        this.video.size(640, 480);
        this.video.hide();
        
        // Ensure the video element is completely hidden from view
        if (this.video.elt) {
          const elt = this.video.elt as HTMLVideoElement;
          elt.style.position = 'absolute';
          elt.style.top = '-9999px';
          elt.style.left = '-9999px';
          elt.style.width = '1px';
          elt.style.height = '1px';
          elt.style.opacity = '0';
          elt.style.pointerEvents = 'none';
          elt.style.visibility = 'hidden';
        }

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
  getHandData(drawX: number, drawY: number, drawW: number, drawH: number): HandData {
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
    const canvasAspect = drawW / drawH;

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
    const x = this.p.map(indexFinger.x, srcX, srcX + srcW, drawX, drawX + drawW);
    const y = this.p.map(indexFinger.y, srcY, srcY + srcH, drawY, drawY + drawH);

    return { x, y, active: true };
  }

  /**
   * Returns whether the model is loaded.
   */
  isReady(): boolean {
    return this.isModelLoaded;
  }

  /**
   * Returns whether the "Ghost Hand" should be shown.
   */
  shouldShowGhostHand(): boolean {
    return this.isModelLoaded && (this.p.millis() - this.lastDetectionTime > this.ghostHandTimeout);
  }
}
