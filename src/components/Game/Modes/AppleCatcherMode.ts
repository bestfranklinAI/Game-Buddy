import p5 from 'p5';
import { BaseGameMode } from '../BaseGameMode';
import type { HandData } from '../types';
import { FallingObject } from '../Objects/FallingObject';
import { useStore } from '../../../store/useStore';

export class AppleCatcherMode extends BaseGameMode {
  readonly id = 'apple-catcher';
  private objects: FallingObject[] = [];
  private lastSpawnTime = 0;
  private spawnInterval = 1500;

  setup(p: p5) {
    this.objects = [];
    this.lastSpawnTime = p.millis();
    
    // Reset game state with random target for Apple Catcher
    const { setStatus, resetCount, setTargetCount } = useStore.getState();
    resetCount();
    setTargetCount(Math.floor(Math.random() * 20) + 1); // Random 1-20
    setStatus('playing');
  }

  update(p: p5, handData: HandData) {
    const { status, appleSpeed, appleSize, handSensitivity, incrementCount, currentCount, targetCount, setStatus } = useStore.getState();

    if (status !== 'playing') return;

    // Check win condition
    if (currentCount >= targetCount) {
      setStatus('won');
      this.speak(this.t('game.wellDone'));
      this.playFeedback(880, 0.3); // Success sound
      return;
    }

    // Spawn logic
    if (p.millis() - this.lastSpawnTime > this.spawnInterval) {
      const x = p.random(appleSize, p.width - appleSize);
      this.objects.push(new FallingObject(x, -appleSize, appleSize, appleSpeed));
      this.lastSpawnTime = p.millis();
    }

    // Update objects
    for (let i = this.objects.length - 1; i >= 0; i--) {
      const obj = this.objects[i];
      obj.update();

      // Collision check
      if (handData.active && obj.checkCollision(handData.x, handData.y, handSensitivity)) {
        incrementCount();
        this.speak(useStore.getState().currentCount.toString());
        this.playFeedback(440 + (currentCount * 20), 0.1); // Pitch increases with count
        this.objects.splice(i, 1);
        continue;
      }

      // Offscreen check
      if (obj.isOffScreen(p.height)) {
        this.objects.splice(i, 1);
      }
    }
  }

  draw(p: p5) {
    const { highContrast, status, selectedObjectId } = useStore.getState();
    
    for (const obj of this.objects) {
      this.drawSelectedObject(p, obj.x, obj.y, obj.size, selectedObjectId, highContrast);
    }

    if (status === 'won') {
      this.drawWinState(p);
    }
  }
}
