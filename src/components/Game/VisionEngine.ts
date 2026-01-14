// @ts-ignore
import ml5 from 'ml5';
import p5 from 'p5';
import type { HandData } from './types';
import { isMobile, isIPad } from '../../utils/device';
import { useStore, type VisionProfile } from '../../store/useStore';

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
  private profile: VisionProfile;
  
  private smoothedX = 0;
  private smoothedY = 0;
  private lerpFactor = 0.3; // Smoothing factor (0 to 1)

  private p: p5;

  constructor(p: p5) {
    this.p = p;

    const mobile = isMobile() || isIPad();
    this.profile = {
      modelComplexity: mobile ? 0 : 1,
      minDetectionConfidence: mobile ? 0.7 : 0.5,
      minTrackingConfidence: mobile ? 0.7 : 0.5,
      maxHands: 1,
      flipped: true
    };
  }

  /**
   * Initializes the webcam and HandPose model.
   */
  async init() {
    const { setLoadingStage, setLoadingProgress, setLoadingError } = useStore.getState();
    
    return new Promise<void>((resolve, reject) => {
      try {
        setLoadingStage('camera');
        setLoadingProgress(10);

        // Security context check
        if (typeof window !== 'undefined' && window.location.protocol !== 'https:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
          const errorMsg = 'Camera requires a secure HTTPS connection (SSL) on mobile. Please check your URL.';
          setLoadingError(errorMsg);
          reject(new Error(errorMsg));
          return;
        }

        // Check for getUserMedia support
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          const errorMsg = 'Camera (getUserMedia) is not supported in this browser or over this connection.';
          setLoadingError(errorMsg);
          reject(new Error(errorMsg));
          return;
        }

        // Check for portrait orientation
        const isActuallyPortrait = window.innerHeight > window.innerWidth;
        const mobile = isMobile() || isIPad();
        
        const constraints = {
          video: {
            facingMode: 'user',
            width: { ideal: mobile && isActuallyPortrait ? 480 : 640 },
            height: { ideal: mobile && isActuallyPortrait ? 640 : 480 }
          },
          audio: false
        };

        this.video = this.p.createCapture(constraints as any, (stream: any) => {
          if (!stream) {
            this.hasCameraError = true;
            setLoadingError('Camera access denied');
            reject(new Error('Camera access denied'));
          } else {
            console.log("Camera stream started");
            setLoadingProgress(40);
            if (this.video?.elt) {
              const videoElt = this.video.elt as HTMLVideoElement;
              videoElt.setAttribute('playsinline', '');
              videoElt.setAttribute('muted', '');
              videoElt.setAttribute('autoplay', '');
              videoElt.muted = true;
              
              // Ensure video plays
              videoElt.play().then(() => {
                console.log("Video playing successfully");
              }).catch(e => {
                console.warn("Video play failed, will retry on interaction", e);
              });
              
              // Safari fix: sometimes play() needs to be called again on loadedmetadata
              videoElt.addEventListener('loadedmetadata', () => {
                videoElt.play().catch(e => console.error("Video play failed on loadedmetadata", e));
              });
            }
          }
        });
        
        // Hide using CSS instead of .hide() which uses display:none
        if (this.video.elt) {
          const videoElt = this.video.elt as HTMLVideoElement;
          videoElt.style.position = 'fixed';
          videoElt.style.top = '0';
          videoElt.style.left = '0';
          videoElt.style.width = '1px';
          videoElt.style.height = '1px';
          videoElt.style.opacity = '0.01';
          videoElt.style.pointerEvents = 'none';
          videoElt.style.zIndex = '-1';
          
          // Force play on any interaction as a fallback
          const forcePlay = () => {
            videoElt.play().catch(() => {});
            // Also try to resume audio context if needed
            const AudioContextClass = (window as any).AudioContext || (window as any).webkitAudioContext;
            if (AudioContextClass) {
              // We don't have a global instance here, but we can try to find any suspended ones
              // or just rely on the fact that the next new AudioContext() will be allowed.
              // For now, let's just ensure the video plays.
            }
          };
          window.addEventListener('touchstart', forcePlay, { once: true });
          window.addEventListener('mousedown', forcePlay, { once: true });
        }
        
        // Initialize HandPose
        setLoadingStage('model');
        setLoadingProgress(50);

        // Suppress WebGPU fallback warnings (expected on most browsers)
        const originalWarn = console.warn;
        console.warn = (...args: any[]) => {
          const msg = args[0]?.toString() || '';
          if (msg.includes('webgpu') || msg.includes('WebGPU') || msg.includes('requestAdapterInfo')) {
            return; // Suppress WebGPU fallback messages
          }
          originalWarn.apply(console, args);
        };

        this.handpose = ml5.handPose(this.profile, () => {
          // Restore console.warn
          console.warn = originalWarn;
          
          if (!this.video) return; // Cleanup check
          
          this.isModelLoaded = true;
          setLoadingProgress(90);
          console.log('HandPose Model Loaded');
          
          // Start detecting hands
          if (this.video && this.video.elt) {
            const startDetection = () => {
              if (!this.video || !this.video.elt) return; // Cleanup check
              
              const videoElt = this.video.elt as HTMLVideoElement;
              // Ensure video is ready AND has non-zero dimensions to avoid WebGL texture errors
              if (videoElt.readyState >= 3 && videoElt.videoWidth > 0) {
                try {
                  this.handpose.detectStart(videoElt, (results: any[]) => {
                    if (results && results.length > 0) {
                      if (this.predictions.length === 0) console.log('Hand tracking active');
                      this.predictions = results;
                      this.lastDetectionTime = this.p.millis();
                    } else {
                      if (this.predictions.length > 0) {
                        console.log('Hand tracking lost');
                        this.smoothedX = 0;
                        this.smoothedY = 0;
                      }
                      this.predictions = [];
                    }
                  });
                  console.log('HandPose detection started');
                  setLoadingProgress(100);
                  // We don't set stage to 'ready' yet, GameManager might still be loading assets
                } catch (err) {
                  console.error('Error starting HandPose detection:', err);
                  setLoadingError('Failed to start hand detection');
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
        setLoadingError(error instanceof Error ? error.message : 'Unknown error');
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
   * Stops the camera and tracking. 
   * CRITICAL: Use this to free resources and respect privacy.
   */
  stop() {
    console.log('VisionEngine: Stopping resources...');
    
    // Stop ML5 detection first
    if (this.handpose) {
      if (typeof this.handpose.detectStop === 'function') {
        try {
          this.handpose.detectStop();
          console.log('VisionEngine: Detection stopped');
        } catch (e) {
          console.warn('VisionEngine: detectStop failed', e);
        }
      } else if (this.handpose.model && typeof this.handpose.model.stop === 'function') {
        // Fallback for some ml5 versions
        this.handpose.model.stop();
      }
    }

    // Stop and remove video capture
    if (this.video && this.video.elt) {
      const videoElt = this.video.elt as HTMLVideoElement;
      if (videoElt.srcObject instanceof MediaStream) {
        videoElt.srcObject.getTracks().forEach(track => {
          track.stop();
          console.log(`VisionEngine: Stopped track ${track.label}`);
        });
        videoElt.srcObject = null;
      }
      
      // Stop the capture element
      this.video.remove();
      this.video = null;
    }

    this.isModelLoaded = false;
    this.predictions = [];
    this.smoothedX = 0;
    this.smoothedY = 0;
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

    if (this.p.frameCount % 600 === 0) {
      console.log('VisionEngine: Raw Index Finger:', { x: indexFinger.x, y: indexFinger.y, flipped: this.profile.flipped });
    }

    // Use actual video dimensions for mapping if available
    const vW = (this.video?.elt as HTMLVideoElement)?.videoWidth || 640;
    const vH = (this.video?.elt as HTMLVideoElement)?.videoHeight || 480;

    // Log dimensions if they differ from what m5 expects
    if (this.p.frameCount % 300 === 0) {
      console.log(`VisionEngine: Video ${vW}x${vH}, Canvas ${dW}x${dH}`);
    }

    const { x: targetX, y: targetY } = this.mapVideoToCanvas(
      indexFinger.x, 
      indexFinger.y, 
      vW, 
      vH, 
      dX, 
      dY, 
      dW, 
      dH
    );

    // Apply smoothing
    if (this.smoothedX === 0 && this.smoothedY === 0) {
      this.smoothedX = targetX;
      this.smoothedY = targetY;
    } else {
      this.smoothedX = this.p.lerp(this.smoothedX, targetX, this.lerpFactor);
      this.smoothedY = this.p.lerp(this.smoothedY, targetY, this.lerpFactor);
    }

    return { x: this.smoothedX, y: this.smoothedY, active: true };
  }

  /**
   * Maps video coordinates to canvas coordinates based on fit logic.
   */
  private mapVideoToCanvas(
    vX: number, 
    vY: number, 
    vW: number, 
    vH: number, 
    dX: number, 
    dY: number, 
    dW: number, 
    dH: number
  ): { x: number, y: number } {
    const { displayConfig, isMobilePortrait } = useStore.getState();
    const fit = displayConfig.videoFit;

    const videoAspect = vW / vH;
    const canvasAspect = dW / dH;

    if (isMobilePortrait) {
      // Logic must match exactly with drawVideo()
      const targetAspect = 9 / 16;
      
      let srcX = 0, srcY = 0, srcW = vW, srcH = vH;
      if (targetAspect < videoAspect) {
        const newSrcW = vH * targetAspect;
        srcX = (vW - newSrcW) / 2;
        srcW = newSrcW;
      } else {
        const newSrcH = vW / targetAspect;
        srcY = (vH - newSrcH) / 2;
        srcH = newSrcH;
      }

      return {
        // Map to the full canvas width and height on mobile portrait
        // to ensure the user can reach all parts of the screen
        x: this.p.map(vX, srcX, srcX + srcW, dX, dX + dW),
        y: this.p.map(vY, srcY, srcY + srcH, dY, dY + dH)
      };
    } else if (fit === 'cover') {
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
      return {
        x: this.p.map(vX, srcX, srcX + srcW, dX, dX + dW),
        y: this.p.map(vY, srcY, srcY + srcH, dY, dY + dH)
      };
    } else {
      let destX = 0;
      let destY = 0;
      let destW = dW;
      let destH = dH;

      if (canvasAspect > videoAspect) {
        destW = dH * videoAspect;
        destX = (dW - destW) / 2;
      } else {
        destH = dW / videoAspect;
        destY = (dH - destH) / 2;
      }
      return {
        x: this.p.map(vX, 0, vW, dX + destX, dX + destX + destW),
        y: this.p.map(vY, 0, vH, dY + destY, dY + destY + destH)
      };
    }
  }

  /**
   * Returns pinch data including mapped midpoint and raw distance between thumb and index finger.
   */
  getPinchData(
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
    
    const vW = (this.video?.elt as HTMLVideoElement)?.videoWidth || 640;
    const vH = (this.video?.elt as HTMLVideoElement)?.videoHeight || 480;

    // Map index finger
    const { x: targetX, y: targetY } = this.mapVideoToCanvas(
      indexTip.x, 
      indexTip.y, 
      vW, 
      vH, 
      dX, 
      dY, 
      dW, 
      dH
    );

    // Map thumb
    const { x: thumbX, y: thumbY } = this.mapVideoToCanvas(
      thumbTip.x, 
      thumbTip.y, 
      vW, 
      vH, 
      dX, 
      dY, 
      dW, 
      dH
    );

    // Apply smoothing to index finger
    if (this.smoothedX === 0 && this.smoothedY === 0) {
      this.smoothedX = targetX;
      this.smoothedY = targetY;
    } else {
      this.smoothedX = this.p.lerp(this.smoothedX, targetX, this.lerpFactor);
      this.smoothedY = this.p.lerp(this.smoothedY, targetY, this.lerpFactor);
    }

    return { 
      x: this.smoothedX, 
      y: this.smoothedY, 
      thumbX, 
      thumbY, 
      active: true, 
      distance 
    };
  }

  /**
   * Returns whether the model is loaded.
   */
  isReady(): boolean {
    return this.isModelLoaded;
  }

  /**
   * Draws the video feed to the canvas using "cover" or "contain" fit logic.
   */
  private hasLoggedDimensions = false;

  drawVideo() {
    if (!this.video || !this.video.elt) return;
    
    const videoElt = this.video.elt as HTMLVideoElement;
    const vW = videoElt.videoWidth;
    const vH = videoElt.videoHeight;
    
    // If video isn't ready yet, don't draw anything
    if (vW === 0 || vH === 0) return;

    if (!this.hasLoggedDimensions) {
      console.log(`Video dimensions received: ${vW}x${vH}`);
      this.hasLoggedDimensions = true;
    }

    const dW = this.p.width;
    const dH = this.p.height;
    if (dW === 0 || dH === 0) return;

    const { displayConfig, isMobilePortrait } = useStore.getState();
    const fit = displayConfig.videoFit;

    const videoAspect = vW / vH;
    const canvasAspect = dW / dH;

    let srcX = 0;
    let srcY = 0;
    let srcW = vW;
    let srcH = vH;
    
    let destX = 0;
    let destY = 0;
    let destW = dW;
    let destH = dH;

    if (isMobilePortrait) {
      // FOR MOBILE PORTRAIT:
      // We ignore the global cover/contain toggle and use a specific 9:16 optimized fit
      // This centers the video, makes the head smaller, and lets the gradient background show.
      const targetAspect = 9 / 16; 
      
      if (canvasAspect < targetAspect) {
        // Narrow screen (normal phone)
        destW = dW;
        destH = dW / targetAspect;
        destY = (dH - destH) / 2;
      } else {
        destH = dH * 0.8; // Use 80% screen height to avoid being too big
        destW = destH * targetAspect;
        destX = (dW - destW) / 2;
        destY = (dH - destH) / 2;
      }
      
      // Calculate source crop for the 9:16 window from the portrait video (3:4)
      if (targetAspect < videoAspect) {
        const newSrcW = vH * targetAspect;
        srcX = (vW - newSrcW) / 2;
        srcW = newSrcW;
      } else {
        const newSrcH = vW / targetAspect;
        srcY = (vH - newSrcH) / 2;
        srcH = newSrcH;
      }
    } else if (fit === 'cover') {
      if (canvasAspect > videoAspect) {
        const newSrcH = vW / canvasAspect;
        srcY = (vH - newSrcH) / 2;
        srcH = newSrcH;
      } else {
        const newSrcW = vH * canvasAspect;
        srcX = (vW - newSrcW) / 2;
        srcW = newSrcW;
      }
    } else {
      // contain
      if (canvasAspect > videoAspect) {
        destW = dH * videoAspect;
        destX = (dW - destW) / 2;
      } else {
        destH = dW / videoAspect;
        destY = (dH - destH) / 2;
      }
    }

    this.p.push();
    // Mirror the video feed
    this.p.translate(dW, 0);
    this.p.scale(-1, 1);
    
    // Adjust destX for mirrored coordinate system
    const mirroredDestX = dW - (destX + destW);
    
    // Draw with rounded corners for a "fun" feel on mobile
    if (isMobilePortrait) {
      // We can't easily use p5 image rounded corners, but we can clip or just draw.
      // Since it's a game, a clean floating rectangle looks good.
      this.p.stroke(255, 255, 255, 100);
      this.p.strokeWeight(4);
      this.p.image(this.video, mirroredDestX, destY, destW, destH, srcX, srcY, srcW, srcH);
      this.p.noFill();
      this.p.rect(mirroredDestX, destY, destW, destH, 20); // Border with rounded corners
    } else {
      this.p.image(this.video, mirroredDestX, destY, destW, destH, srcX, srcY, srcW, srcH);
    }
    this.p.pop();
  }

  /**
   * Returns whether the "Ghost Hand" should be shown.
   */
  shouldShowGhostHand(): boolean {
    return this.isModelLoaded && (this.p.millis() - this.lastDetectionTime > this.ghostHandTimeout);
  }
}
