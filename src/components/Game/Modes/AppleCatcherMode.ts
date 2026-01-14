import p5 from 'p5';
import { BaseGameMode } from '../BaseGameMode';
import type { HandData } from '../types';
import { FallingObject } from '../Objects/FallingObject';
import { useStore } from '../../../store/useStore';
import { CelebrationLayer } from '../CelebrationLayer';

export class AppleCatcherMode extends BaseGameMode {
  readonly id = 'apple-catcher';
  private objects: FallingObject[] = [];
  private lastSpawnTime = 0;
  private spawnInterval = 1500;
  private celebration = new CelebrationLayer();

  setup(p: p5) {
    this.objects = [];
    this.lastSpawnTime = p.millis();
    
    // Reset game state with random target for Apple Catcher
    const { resetGame } = useStore.getState();
    resetGame();
  }

  update(p: p5, handData: HandData) {
    const { status, objectSpeed, appleSize, handSensitivity, incrementCount, currentCount, targetCount, setStatus } = useStore.getState();

    // Reset logic when not in playing state
    if (status !== 'playing') {
      if (this.objects.length > 0) {
        this.objects = [];
      }
      // Seeding lastSpawnTime so that objects fall immediately when status changes to 'playing'
      // By setting it to now - interval, the first frame of 'playing' will trigger a spawn.
      this.lastSpawnTime = p.millis() - this.spawnInterval;
      return;
    }

    // Safety: ensure we have a valid target
    if (targetCount === 0) {
      console.warn('AppleCatcher: targetCount is 0, resetting target');
      useStore.getState().setTargetCount(10);
      return;
    }

    // Check win condition
    if (currentCount >= targetCount && status === 'playing') {
      console.log(`AppleCatcher: Game Won! Count: ${currentCount}/${targetCount}`);
      const message = this.celebration.trigger(p, { tone: 'full', speak: false });
      setStatus('won');
      this.speak(`${message} ${this.t('game.wellDone')}`);
      this.playFeedback(880, 0.3); // Success sound
      return;
    }

    // Spawn logic
    const now = p.millis();
    if (now - this.lastSpawnTime > this.spawnInterval) {
      const { isMobilePortrait } = useStore.getState();
      const margin = isMobilePortrait ? p.width * 0.1 : p.width * 0.15;
      const x = p.random(margin, p.width - margin);
      
      console.log(`AppleCatcher: Spawning object at ${Math.round(x)}. status: ${status}`);
      this.objects.push(new FallingObject(x, -appleSize, appleSize, objectSpeed));
      this.lastSpawnTime = now;
    }

    // Update objects
    for (let i = this.objects.length - 1; i >= 0; i--) {
      const obj = this.objects[i];
      obj.update();

      // Collision check
      if (handData.active && obj.checkCollision(handData.x, handData.y, handSensitivity)) {
        incrementCount();
        const count = useStore.getState().currentCount;
        
        const encouragement = this.celebration.trigger(p, {
          anchor: { x: obj.x, y: obj.y },
          tone: 'soft',
          speak: false,
        });
        
        this.speakCount(count, encouragement);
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

    this.celebration.draw(p);
  }
}
