import p5 from 'p5';
import { useStore, usePointer, type GameModeId } from '../../store/useStore';
import { VisionEngine } from './VisionEngine';
import type { HandData, IGameMode } from './types';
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
  
  const modeRegistry: Record<GameModeId, new () => IGameMode> = {
    'apple-catcher': AppleCatcherMode,
    'arithmetic-rain': ArithmeticRainMode,
    'bubble-popper': BubblePopperMode,
    'air-tracer': AirTracerMode,
    'counting-basket': CountingBasketMode
  };

  let disposed = false;
  p.setup = () => {
    if (disposed) return;
    p.pixelDensity(1);
    p.createCanvas(p.windowWidth, p.windowHeight);
    p.frameRate(60);
    gameManager = new GameManager(p);
    visionEngine = new VisionEngine();
    visionEngine.start(() => {
      const id = useStore.getState().activeGameId;
      if (id && !disposed) gameManager.switchMode(new modeRegistry[id]());
    });
  };

  let noHandTimer = 0;
  const ghostHandThreshold = 180; // 3 seconds at 60fps

  p.draw = () => {
    if (!visionEngine) return;
    
    p.background(0);
    
    const rawHandData = visionEngine.draw(p, useStore.getState().activeGameId === 'counting-basket');

    // Apply ROI mapping
    const { roiHigh, roiLow } = useStore.getState();
    
    // If using default values (0, 480), adapt to current screen height
    // This prevents the cursor from being offset on screens that aren't 480px high
    const effectiveROIHigh = roiHigh;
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

    const { isGrabbing } = useStore.getState();
    if (p.frameCount % 4 === 0) {
      usePointer.setState({ handX: handData.x, handY: handData.y, handActive: handData.active });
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

  return () => {
    disposed = true;
    visionEngine?.stop();
    usePointer.setState({handActive:false});
  };
};
