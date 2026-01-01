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
    const { resetGame, setCurrentQuestion } = useStore.getState();
    resetGame();
    setCurrentQuestion(1);
    
    this.basketBounds = {
      x: p.width * 0.65,
      y: p.height * 0.3,
      w: p.width * 0.3,
      h: p.height * 0.5
    };

    // Don't spawn yet, wait for 'playing' status
  }

  private spawnObjects(p: p5) {
    const { targetCount, appleSize } = useStore.getState();
    this.objects = [];
    
    // Spawn objects on the left side in a grid-like fashion to avoid overlap
    const cols = 3;
    const marginX = p.width * 0.1;
    const marginTop = 160; // Avoid HUD and Gate
    const spacingX = (p.width * 0.4 - marginX) / cols;
    const spacingY = (p.height * 0.7) / Math.ceil(targetCount / cols);

    for (let i = 0; i < targetCount; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = marginX + col * spacingX + p.random(-10, 10);
      const y = marginTop + row * spacingY + p.random(-10, 10);
      this.objects.push(new CountingObject(x, y, appleSize, `obj-${i}`));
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
      nextQuestion,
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
          obj.y = this.basketBounds.y + this.basketBounds.h - padding - (row * 70); // Increased row spacing
          
          incrementCount();
          const count = useStore.getState().currentCount;
          this.speak(count <= 10 ? this.t(`numbers.${count}`) : count.toString());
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
