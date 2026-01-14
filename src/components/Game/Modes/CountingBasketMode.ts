import p5 from 'p5';
import { BaseGameMode } from '../BaseGameMode';
import type { HandData } from '../types';
import { CountingObject } from '../Objects/CountingObject';
import { useStore } from '../../../store/useStore';
import { CelebrationLayer } from '../CelebrationLayer';

export class CountingBasketMode extends BaseGameMode {
  readonly id = 'counting-basket';
  private objects: CountingObject[] = [];
  private basketBounds = { x: 0, y: 0, w: 0, h: 0 };
  private completionTimer: number = 0;
  private readonly completionDelay: number = 60; // 1 second delay
  private particles: any[] = [];
  private celebration = new CelebrationLayer();

  setup(p: p5) {
    this.objects = [];
    this.particles = [];
    const { resetGame, setCurrentQuestion, isMobilePortrait } = useStore.getState();
    resetGame();
    setCurrentQuestion(1);
    
    if (isMobilePortrait) {
      // Basket at the bottom for portrait
      this.basketBounds = {
        x: p.width * 0.1,
        y: p.height * 0.7,
        w: p.width * 0.8,
        h: p.height * 0.25
      };
    } else {
      // Basket on the right for landscape
      this.basketBounds = {
        x: p.width * 0.65,
        y: p.height * 0.3,
        w: p.width * 0.3,
        h: p.height * 0.5
      };
    }

    // Don't spawn yet, wait for 'playing' status
  }

  private spawnObjects(p: p5) {
    const { targetCount, appleSize, isMobilePortrait } = useStore.getState();
    this.objects = [];
    
    // Scale object size down for mobile portrait if it feels too big
    const effectiveSize = isMobilePortrait ? appleSize * 0.7 : appleSize;

    if (isMobilePortrait) {
      // Spawn objects at the top in a grid for portrait
      const cols = 4;
      const marginX = p.width * 0.1;
      const marginTop = 180; // Below Score & HUD
      const spacingX = (p.width * 0.8) / cols;
      const spacingY = (p.height * 0.4) / Math.ceil(targetCount / cols);

      for (let i = 0; i < targetCount; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = marginX + col * spacingX + p.random(-5, 5) + (spacingX / 2);
        const y = marginTop + row * spacingY + p.random(-5, 5);
        this.objects.push(new CountingObject(x, y, effectiveSize, `obj-${i}`));
      }
    } else {
      // Spawn objects on the left side in a grid-like fashion for landscape
      const cols = 3;
      const marginX = p.width * 0.1;
      const marginTop = 160; 
      const spacingX = (p.width * 0.4 - marginX) / cols;
      const spacingY = (p.height * 0.7) / Math.ceil(targetCount / cols);

      for (let i = 0; i < targetCount; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = marginX + col * spacingX + p.random(-10, 10);
        const y = marginTop + row * spacingY + p.random(-10, 10);
        this.objects.push(new CountingObject(x, y, effectiveSize, `obj-${i}`));
      }
    }

    // Read question aloud
    this.speak(this.t('game.putObjectsInBasket', { count: targetCount }));
  }

  update(p: p5, handData: HandData) {
    const { 
      status, 
      pinchThreshold, 
      grabRadius, 
      incrementCount, 
      setStatus,
      motionSensitivity
    } = useStore.getState();

    if (status !== 'playing') return;

    // Initial spawn when game starts
    if (this.objects.length === 0) {
      this.spawnObjects(p);
    }

    // motionSensitivity 1-10. 1 = very sensitive (lerp 1), 10 = very smooth (lerp 0.1)
    const lerpFactor = Math.max(0.1, 1.1 - (motionSensitivity / 10));

    const isPinching = handData.active && (handData.distance || 1000) < pinchThreshold;

    // Check if any object is being grabbed
    let grabbedAny = this.objects.some(obj => obj.isGrabbed);
    useStore.getState().setIsGrabbing(grabbedAny);

    for (const obj of this.objects) {
      if (obj.isPlaced) continue;

      // Only allow grabbing if not already grabbing something else
      if (!grabbedAny && isPinching && obj.checkGrab(handData.x, handData.y, grabRadius)) {
        obj.isGrabbed = true;
        grabbedAny = true;
        this.playFeedback(440, 0.05);
      }

      // Check if released in basket
      if (obj.isGrabbed && !isPinching) {
        if (
          obj.x > this.basketBounds.x && 
          obj.x < this.basketBounds.x + this.basketBounds.w &&
          obj.y > this.basketBounds.y &&
          obj.y < this.basketBounds.y + this.basketBounds.h
        ) {
          obj.isPlaced = true;
          obj.isGrabbed = false;
          
          // Align nicely in the basket (grid-like layout)
          const padding = 60; // Increased padding for better margin
          const availableW = this.basketBounds.w - padding * 2;
          const cols = 3;
          const col = (useStore.getState().currentCount) % cols;
          const row = Math.floor((useStore.getState().currentCount) / cols);
          
          // Calculate position with margin
          obj.x = this.basketBounds.x + padding + (col * (availableW / (cols - 1 || 1)));
          const rowYOffset = row * 70;
          obj.y = this.basketBounds.y + this.basketBounds.h - padding - rowYOffset; // Increased row spacing
          
          // Dynamic Basket Expansion
          const contentTop = padding + rowYOffset + 40; // 40 for object radius
          if (contentTop > this.basketBounds.h) {
            const diff = contentTop - this.basketBounds.h;
            this.basketBounds.h = contentTop;
            const isPortrait = useStore.getState().isMobilePortrait;
            if (isPortrait) {
              // Expand upwards in portrait to avoid going off-screen bottom
              this.basketBounds.y -= diff;
              // Recalculate obj.y as basketBounds.y changed
              obj.y = this.basketBounds.y + this.basketBounds.h - padding - rowYOffset;
              
              // Ensure we don't cover the top HUD
              if (this.basketBounds.y < 120) {
                this.basketBounds.y = 120;
                // If it still doesn't fit, we might have to overlap or scale, 
                // but for now let's just cap it.
              }
            }
          }
          
          incrementCount();
          const count = useStore.getState().currentCount;

          this.celebration.trigger(p, {
            anchor: obj,
            tone: 'soft',
            speak: false,
          });

          this.speak(count <= 20 ? this.t(`numbers.${count}`) : count.toString());
          this.playSuccessSound(p);
        } else {
          obj.reset();
        }
      }

      obj.update(handData.x, handData.y, isPinching, lerpFactor);
    }

    // Check question completion using fresh state
    const freshState = useStore.getState();
    if (freshState.currentCount >= freshState.targetCount) {
      this.completionTimer++;
      if (this.completionTimer >= this.completionDelay) {
        const anchor = {
          x: this.basketBounds.x + this.basketBounds.w / 2,
          y: this.basketBounds.y,
        };
        const encouragement = this.celebration.trigger(p, {
          anchor,
          tone: 'full',
          speak: false,
        });

        if (freshState.currentQuestion >= freshState.totalQuestions) {
          setStatus('won');
          this.speak(`${encouragement} ${this.t('game.wellDone')}`);
          this.playFeedback(880, 0.3);
        } else {
          const { nextQuestion } = useStore.getState();
          nextQuestion();
          this.spawnObjects(p);
          this.completionTimer = 0;
          this.playQuestionCompleteSound();
          
          // Read next question with encouragement
          const nextTarget = useStore.getState().targetCount;
          this.speak(`${encouragement} ${this.t('game.putObjectsInBasket', { count: nextTarget })}`);
        }
      }
    } else {
      this.completionTimer = 0;
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].update();
      if (this.particles[i].alpha <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  private playSuccessSound(_p: p5) {
    // Arpeggio for success
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    notes.forEach((freq, i) => {
      setTimeout(() => this.playFeedback(freq, 0.1), i * 100);
    });
  }

  private playQuestionCompleteSound() {
    // Higher arpeggio for question complete
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, i) => {
      setTimeout(() => this.playFeedback(freq, 0.15), i * 80);
    });
  }

  draw(p: p5) {
    const { highContrast, status, selectedObjectId } = useStore.getState();

    // Draw Basket
    p.push();
    p.noFill();
    p.stroke(highContrast ? '#FFFF00' : '#22C55E');
    p.strokeWeight(8);
    p.rect(this.basketBounds.x, this.basketBounds.y, this.basketBounds.w, this.basketBounds.h, 20);
    
    // Basket Label
    p.textAlign(p.CENTER, p.TOP);
    p.textSize(32);
    p.fill(255);
    p.stroke(0);
    p.strokeWeight(4);
    p.text(this.t('objects.basket') || 'Basket', this.basketBounds.x + this.basketBounds.w / 2, this.basketBounds.y - 40);
    p.pop();

    // Draw Objects
    for (const obj of this.objects) {
      p.push();
      if (obj.isGrabbed) {
        p.stroke(highContrast ? '#FFFF00' : '#22C55E');
        p.strokeWeight(4);
        // @ts-ignore
        if (p.drawingContext) {
          // @ts-ignore
          p.drawingContext.shadowBlur = 15;
          // @ts-ignore
          p.drawingContext.shadowColor = highContrast ? '#FFFF00' : '#22C55E';
        }
      } else if (obj.isPlaced) {
        if (p.drawingContext) (p.drawingContext as any).globalAlpha = 0.8;
      }
      
      this.drawSelectedObject(p, obj.x, obj.y, obj.isGrabbed ? obj.size * 1.2 : obj.size, selectedObjectId, highContrast);
      
      if (p.drawingContext) (p.drawingContext as any).globalAlpha = 1.0;
      p.pop();
    }

    if (status === 'won') {
      this.drawWinState(p);
    }

    this.celebration.draw(p);

    // Draw particles
    for (const particle of this.particles) {
      particle.draw(p);
    }
  }
}
