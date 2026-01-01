import p5 from 'p5';
import { useStore, type GameModeId } from '../../store/useStore';
import { VisionEngine } from './VisionEngine';
import type { HandData } from './types';
import { GameManager } from './GameManager';
import { AppleCatcherMode } from './Modes/AppleCatcherMode';
import { ArithmeticRainMode } from './Modes/ArithmeticRainMode';
import { BubblePopperMode } from './Modes/BubblePopperMode';
import { AirTracerMode } from './Modes/AirTracerMode';
import { CountingBasketMode } from './Modes/CountingBasketMode';
import i18n from '../../i18n';

/**
 * The main p5.js sketch for the multi-game platform.
 * Orchestrates game modes and vision processing.
 */
export const sketch = (p: p5) => {
  let visionEngine: VisionEngine;
  let gameManager: GameManager;
  let handData: HandData = { x: 0, y: 0, active: false };
  
  const modeRegistry: Record<GameModeId, any> = {
    'apple-catcher': AppleCatcherMode,
    'arithmetic-rain': ArithmeticRainMode,
    'bubble-popper': BubblePopperMode,
    'air-tracer': AirTracerMode,
    'counting-basket': CountingBasketMode
  };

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

    // Initialize Game Manager
    gameManager = new GameManager(p);

    // Subscribe to store changes to switch modes
    useStore.subscribe(async (state, prevState) => {
      if (state.activeGameId !== prevState.activeGameId && state.activeGameId) {
        const ModeClass = modeRegistry[state.activeGameId];
        if (ModeClass) {
          useStore.getState().setStatus('loading');
          await gameManager.switchMode(new ModeClass());
          // Status will be set to 'playing' by the Onboarding component or Layout
        }
      }
    });

    // Initial mode setup if already set in store
    const initialModeId = useStore.getState().activeGameId;
    if (initialModeId && modeRegistry[initialModeId]) {
      await gameManager.switchMode(new modeRegistry[initialModeId]());
    }
  };

  let resizeTimeout: any;
  p.windowResized = () => {
    if (resizeTimeout) clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      p.resizeCanvas(p.windowWidth, p.windowHeight);
    }, 250);
  };

  let noHandTimer = 0;
  const ghostHandThreshold = 180; // 3 seconds at 60fps

  p.draw = () => {
    if (!visionEngine) return;
    
    p.background(0);
    
    // Draw video background
    visionEngine.drawVideo();
    
    // Update hand data from vision engine
    const activeGameId = useStore.getState().activeGameId;
    let rawHandData: HandData;
    
    if (activeGameId === 'counting-basket') {
      rawHandData = visionEngine.getPinchData(0, 0, p.width, p.height);
    } else {
      rawHandData = visionEngine.getHandData(0, 0, p.width, p.height);
    }
    
    // Apply ROI mapping
    const { roiHigh, roiLow } = useStore.getState();
    
    // If using default values (0, 480), adapt to current screen height
    // This prevents the cursor from being offset on screens that aren't 480px high
    let effectiveROIHigh = roiHigh;
    let effectiveROILow = roiLow;
    if (roiHigh === 0 && roiLow === 480) {
      effectiveROILow = p.height;
    }

    if (rawHandData.active && effectiveROIHigh !== effectiveROILow) {
      // Normalize Y based on ROI bounds
      const normalizedY = (rawHandData.y - effectiveROIHigh) / (effectiveROILow - effectiveROIHigh);
      const clampedY = Math.max(0, Math.min(1, normalizedY));
      
      let mappedThumbY = rawHandData.thumbY;
      if (rawHandData.thumbY !== undefined) {
        const normalizedThumbY = (rawHandData.thumbY - effectiveROIHigh) / (effectiveROILow - effectiveROIHigh);
        mappedThumbY = Math.max(0, Math.min(1, normalizedThumbY)) * p.height;
      }

      handData = {
        ...rawHandData,
        y: clampedY * p.height,
        thumbY: mappedThumbY
      };
    } else {
      handData = rawHandData;
    }

    // Update store with hand data for UI components (like HandButton)
    const { setHandData, isGrabbing } = useStore.getState();
    setHandData(handData.x, handData.y, handData.active, handData.thumbX, handData.thumbY);
    
    if (p.frameCount % 60 === 0 && handData.active) {
      console.log(`Sketch: Hand at (${Math.round(handData.x)}, ${Math.round(handData.y)})`);
    }

    // Update and draw active game mode
    gameManager.update(handData);
    gameManager.draw();

    // Draw visual trail if enabled
    const { visualTrail, handSensitivity } = useStore.getState();
    if (visualTrail && handData.active) {
      drawVisualTrail(p, handData, handSensitivity);
    }

    // Draw Hand Cursor or Ghost Hand
    if (handData.active) {
      noHandTimer = 0;
      drawHand(p, handData, false, isGrabbing);
    } else {
      noHandTimer++;
      if (noHandTimer > ghostHandThreshold) {
        const pulse = p.sin(p.frameCount * 0.1) * 10;
        drawHand(p, { x: p.width / 2, y: p.height / 2, active: false }, true, false, pulse);
        
        p.push();
        p.textAlign(p.CENTER, p.CENTER);
        p.textSize(32);
        p.fill(255, 255, 255, 200);
        p.text(i18n.t('game.whereIsHand'), p.width / 2, p.height / 2 + 60);
        p.pop();
      }
    }
  };

  p.windowResized = () => {
    p.resizeCanvas(p.windowWidth, p.windowHeight);
  };

  function drawVisualTrail(p: p5, hand: HandData, size: number) {
    p.push();
    p.noFill();
    p.stroke(250, 204, 21, 150); // Yellow with alpha
    p.strokeWeight(4);
    p.ellipse(hand.x, hand.y, size, size);
    p.pop();
  }

  function drawHand(p: p5, hand: HandData, isGhost: boolean, isGrabbing: boolean, pulse: number = 0) {
    p.push();
    p.noStroke();
    
    const mainColor = isGrabbing ? '#22C55E' : '#FACC15'; // Green if grabbing, Yellow otherwise
    const alpha = Math.floor(isGhost ? 150 + p.sin(p.frameCount * 0.1) * 50 : 255);
    
    // Draw Index Finger Spot
    p.fill(mainColor + alpha.toString(16).padStart(2, '0'));
    const size = (isGrabbing ? 50 : 40) + pulse;
    p.ellipse(hand.x, hand.y, size, size);
    
    // Draw Thumb Spot if available
    if (hand.thumbX !== undefined && hand.thumbY !== undefined) {
      p.ellipse(hand.thumbX, hand.thumbY, size * 0.8, size * 0.8);
      
      // Draw connection line if grabbing
      if (isGrabbing) {
        p.stroke(mainColor);
        p.strokeWeight(5);
        p.line(hand.x, hand.y, hand.thumbX, hand.thumbY);
      }
    }
    
    p.pop();
  }
};
