import p5 from 'p5';
import { useStore } from '../../store/useStore';
import { VisionEngine, type HandData } from './VisionEngine';
import i18next from 'i18next';

/**
 * The main p5.js sketch for the Apple Catcher game.
 * This function is passed to the Bridge component.
 */
export const sketch = (p: p5) => {
  let apples: Apple[] = [];
  let visionEngine: VisionEngine;
  let handData: HandData = { x: 0, y: 0, active: false };
  
  const appleSize = 80; // Default size, will be synced with store
  const gravity = 2;    // Default gravity, will be synced with store

  class Apple {
    x: number;
    y: number;
    size: number;
    speed: number;
    caught: boolean = false;

    constructor(x: number, y: number, size: number, speed: number) {
      this.x = x;
      this.y = y;
      this.size = size;
      this.speed = speed;
    }

    update() {
      this.y += this.speed;
    }

    draw() {
      p.push();
      p.noStroke();
      // Draw Apple Body (SEN-Red: #EF4444)
      p.fill('#EF4444');
      p.ellipse(this.x, this.y, this.size, this.size * 0.9);
      
      // Draw Stem
      p.fill('#78350F');
      p.rect(this.x - 2, this.y - this.size / 2 - 5, 4, 10);
      
      // Draw Leaf (SEN-Green: #22C55E)
      p.fill('#22C55E');
      p.ellipse(this.x + 5, this.y - this.size / 2 - 5, 10, 5);
      p.pop();
    }

    isOffScreen() {
      return this.y > p.height + this.size;
    }
  }

  p.setup = async () => {
    p.createCanvas(p.windowWidth, p.windowHeight);
    p.frameRate(60);

    // Initialize Vision Engine
    visionEngine = new VisionEngine(p);
    try {
      await visionEngine.init();
    } catch (error) {
      console.error('Failed to initialize Vision Engine:', error);
    }
  };

  let lastCatchTime = 0;
  const catchCooldown = 200; // 200ms cooldown for double-touches
  let flashNumber = 0;
  let flashTimer = 0;
  let confetti: Confetti[] = [];
  let calibrationTimer = 0;
  const calibrationThreshold = 120; // 2 seconds at 60fps
  let isCalibrated = false;
  let noHandTimer = 0;
  const ghostHandThreshold = 180; // 3 seconds at 60fps

  class Confetti {
    x: number;
    y: number;
    size: number;
    color: string;
    vx: number;
    vy: number;

    constructor(x: number, y: number) {
      this.x = x;
      this.y = y;
      this.size = p.random(5, 15);
      this.color = p.random(['#EF4444', '#22C55E', '#FACC15', '#3B82F6', '#FFFFFF']);
      this.vx = p.random(-5, 5);
      this.vy = p.random(-10, -2);
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.vy += 0.2; // Gravity
    }

    draw() {
      p.push();
      p.noStroke();
      p.fill(this.color);
      p.translate(this.x, this.y);
      p.rotate(p.frameCount * 0.1);
      p.rect(0, 0, this.size, this.size);
      p.pop();
    }
  }

  const playHooray = () => {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    
    notes.forEach((freq, i) => {
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(freq, audioCtx.currentTime + i * 0.1);
      
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime + i * 0.1);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + i * 0.1 + 0.5);

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.start(audioCtx.currentTime + i * 0.1);
      oscillator.stop(audioCtx.currentTime + i * 0.1 + 0.5);
    });
  };

  const playDing = () => {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
    oscillator.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.1);

    gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.1);
  };

  const speakCount = (count: number) => {
    const utterance = new SpeechSynthesisUtterance(count.toString());
    const { language } = useStore.getState();
    utterance.lang = language === 'zh' ? 'zh-HK' : language === 'fr' ? 'fr-FR' : 'en-US';
    window.speechSynthesis.speak(utterance);
  };

  let lowFpsCounter = 0;
  let isLowRes = false;

  p.draw = () => {
    // Dynamic Resolution Strategy
    if (p.frameCount % 60 === 0) {
      const fps = p.frameRate();
      if (fps < 25) {
        lowFpsCounter++;
        if (lowFpsCounter >= 3 && !isLowRes) {
          p.pixelDensity(1); // Reduce resolution
          isLowRes = true;
          console.log('Dynamic Resolution: Switched to Low Res');
        }
      } else {
        lowFpsCounter = 0;
      }
    }

    p.background('#3B82F6'); // Sky Blue background

    // Use full canvas dimensions for video - it will fill the entire screen
    let drawW = p.width;
    let drawH = p.height;
    let drawX = 0;
    let drawY = 0;

    // Draw Camera Video (Mirrored like a mirror - "cover" fit to fill entire screen)
    if (visionEngine && visionEngine.getVideo()) {
      const video = visionEngine.getVideo()!;
      const videoElt = video.elt as HTMLVideoElement;
      
      if (videoElt.readyState >= 2 && videoElt.videoWidth > 0) {
        // Calculate "cover" fit dimensions (fill entire canvas, crop excess)
        const vW = videoElt.videoWidth;
        const vH = videoElt.videoHeight;
        const videoAspect = vW / vH;
        const canvasAspect = p.width / p.height;

        // Source rectangle (what part of the video to use)
        let srcX = 0;
        let srcY = 0;
        let srcW = vW;
        let srcH = vH;

        if (canvasAspect > videoAspect) {
          // Canvas is wider than video -> crop top/bottom of video
          const newSrcH = vW / canvasAspect;
          srcY = (vH - newSrcH) / 2;
          srcH = newSrcH;
        } else {
          // Canvas is taller than video -> crop left/right of video
          const newSrcW = vH * canvasAspect;
          srcX = (vW - newSrcW) / 2;
          srcW = newSrcW;
        }

        p.push();
        p.tint(255, 150); // Make it slightly transparent so apples stand out
        
        // Mirror the video horizontally for natural mirror effect
        // Use translate + scale for mirroring, then draw normally
        p.translate(p.width, 0);
        p.scale(-1, 1);
        
        // Draw the cropped video to fill the entire canvas
        // image(img, dx, dy, dWidth, dHeight, sx, sy, sWidth, sHeight)
        p.image(video, drawX, drawY, drawW, drawH, srcX, srcY, srcW, srcH);
        p.pop();
      }
    }

    // Update hand data
    if (visionEngine && visionEngine.isReady()) {
      // Map hand data to the actual video area
      handData = visionEngine.getHandData(drawX, drawY, drawW, drawH);
    }

    // Sync with store
    const { status, incrementCount, targetCount, currentCount, setStatus, setHandData } = useStore.getState();

    // Sync hand data to store for UI interaction
    setHandData(handData.x, handData.y, handData.active);

    // Only play if game is active
    if (status === 'playing') {
      // Calibration Logic
      if (!isCalibrated) {
        if (handData.active) {
          calibrationTimer++;
          if (calibrationTimer >= calibrationThreshold) {
            isCalibrated = true;
          }
        } else {
          calibrationTimer = 0;
        }
        
        // Show calibration progress
        if (handData.active) {
          p.push();
          p.noFill();
          p.stroke('#22C55E');
          p.strokeWeight(10);
          p.arc(handData.x, handData.y, 100, 100, 0, p.map(calibrationTimer, 0, calibrationThreshold, 0, p.TWO_PI));
          p.pop();
        }
      }

      // Check for win condition
      if (currentCount >= targetCount) {
        setStatus('won');
        playHooray();
        // Initialize confetti
        for (let i = 0; i < 100; i++) {
          confetti.push(new Confetti(p.width / 2, p.height));
        }
      }

      // Spawn apples logic
      if (isCalibrated && p.frameCount % 60 === 0 && apples.length < 3 && currentCount < targetCount) {
        const x = p.random(p.width * 0.1, p.width * 0.9);
        apples.push(new Apple(x, -50, appleSize, gravity));
      }

      // Update and draw apples
      for (let i = apples.length - 1; i >= 0; i--) {
        const apple = apples[i];
        apple.update();
        apple.draw();

        // Collision detection
        if (handData.active && !apple.caught) {
          const d = p.dist(handData.x, handData.y, apple.x, apple.y);
          const now = p.millis();
          
          if (d < (apple.size / 2 + 20) && (now - lastCatchTime > catchCooldown)) {
            apple.caught = true;
            lastCatchTime = now;
            incrementCount();
            
            // Feedback
            playDing();
            speakCount(currentCount + 1);
            flashNumber = currentCount + 1;
            flashTimer = 30; // 30 frames of flash

            apples.splice(i, 1);
            continue;
          }
        }

        if (apple.isOffScreen()) {
          apples.splice(i, 1);
        }
      }
    }

    // Draw Confetti
    if (status === 'won') {
      for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i];
        c.update();
        c.draw();
        if (c.y > p.height + 50) {
          confetti.splice(i, 1);
        }
      }
      
      // Keep some confetti going
      if (confetti.length < 50 && p.frameCount % 5 === 0) {
        confetti.push(new Confetti(p.random(p.width), p.height + 10));
      }
    } else {
      // Clear confetti if not won
      if (confetti.length > 0) confetti = [];
    }

    // Draw Flash Number
    if (flashTimer > 0) {
      p.push();
      p.textAlign(p.CENTER, p.CENTER);
      p.textSize(200);
      p.fill(255, 255, 255, p.map(flashTimer, 0, 30, 0, 255));
      p.text(flashNumber, p.width / 2, p.height / 2);
      p.pop();
      flashTimer--;
    }

    // Draw Hand Cursor
    if (handData.active) {
      noHandTimer = 0;
      drawHand(handData.x, handData.y, false);
    } else {
      noHandTimer++;
      if (noHandTimer > ghostHandThreshold) {
        // Draw Ghost Hand at center if no detection for 3s
        const pulse = p.sin(p.frameCount * 0.1) * 10;
        drawHand(p.width / 2, p.height / 2, true, pulse);
        
        // Add "Where is your hand?" text
        p.push();
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(32);
        p.fill(255, 255, 255, 200);
        p.text(i18next.t('game.whereIsHand'), p.width / 2, p.height / 2 + 60);
        p.pop();
      }
    }
  };

  const drawHand = (x: number, y: number, isGhost: boolean, pulse: number = 0) => {
    p.push();
    p.noStroke();
    if (isGhost) {
      p.fill(255, 255, 255, 150 + p.sin(p.frameCount * 0.1) * 50); // Pulsing transparency
    } else {
      p.fill('#FACC15'); // SEN-Yellow: #FACC15
    }
    p.ellipse(x, y, 40 + pulse, 40 + pulse);
    p.pop();
  };

  p.windowResized = () => {
    p.resizeCanvas(p.windowWidth, p.windowHeight);
  };
};
