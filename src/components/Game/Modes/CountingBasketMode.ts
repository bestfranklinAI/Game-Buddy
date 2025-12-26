import p5 from 'p5';
import { BaseGameMode } from '../BaseGameMode';
import type { HandData } from '../types';
import { CountingObject } from '../Objects/CountingObject';
import { useStore } from '../../../store/useStore';

export class CountingBasketMode extends BaseGameMode {
  readonly id = 'counting-basket';
  private objects: CountingObject[] = [];
  private basketBounds = { x: 0, y: 0, w: 0, h: 0 };
  private completionTimer: number = 0;
  private readonly completionDelay: number = 60; // 1 second delay
  private particles: any[] = [];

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

    this.spawnObjects(p);

    // Read question aloud
    const { targetCount } = useStore.getState();
    this.speak(this.t('game.putObjectsInBasket', { count: targetCount }));
  }

  private spawnObjects(p: p5) {
    const { targetCount, appleSize } = useStore.getState();
    this.objects = [];
    
    // Spawn objects on the left side in a grid-like fashion to avoid overlap
    const cols = 3;
    const spacingX = (p.width * 0.4) / cols;
    const spacingY = (p.height * 0.8) / Math.ceil(targetCount / cols);

    for (let i = 0; i < targetCount; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = 50 + col * spacingX + p.random(-10, 10);
      const y = 100 + row * spacingY + p.random(-10, 10);
      this.objects.push(new CountingObject(x, y, appleSize, `obj-${i}`));
    }
  }

  update(p: p5, handData: HandData) {
    const { 
      status, 
      pinchThreshold, 
      grabRadius, 
      incrementCount, 
      currentCount, 
      targetCount, 
      setStatus,
      currentQuestion,
      totalQuestions,
      nextQuestion
    } = useStore.getState();

    if (status !== 'playing') return;

    const isPinching = handData.active && (handData.distance || 1000) < pinchThreshold;

    // Check if any object is being grabbed
    let grabbedAny = this.objects.some(obj => obj.isGrabbed);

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
          const padding = 40;
          const availableW = this.basketBounds.w - padding * 2;
          const availableH = this.basketBounds.h - padding * 2;
          const cols = 3;
          const col = (useStore.getState().currentCount) % cols;
          const row = Math.floor((useStore.getState().currentCount) / cols);
          
          obj.x = this.basketBounds.x + padding + (col * (availableW / (cols - 1 || 1)));
          obj.y = this.basketBounds.y + this.basketBounds.h - padding - (row * 60);
          
          incrementCount();
          this.speak(useStore.getState().currentCount.toString());
          this.playSuccessSound(p);
        } else {
          obj.reset();
        }
      }

      obj.update(handData.x, handData.y, isPinching);
    }

    // Check question completion using fresh state
    const freshState = useStore.getState();
    if (freshState.currentCount >= freshState.targetCount) {
      this.completionTimer++;
      if (this.completionTimer >= this.completionDelay) {
        if (freshState.currentQuestion >= freshState.totalQuestions) {
          setStatus('won');
          this.speak(this.t('game.wellDone'));
          this.playFeedback(880, 0.3);
          this.spawnConfetti(p);
        } else {
          nextQuestion();
          this.spawnObjects(p);
          this.completionTimer = 0;
          this.playQuestionCompleteSound();
          
          // Read next question
          const nextTarget = useStore.getState().targetCount;
          this.speak(this.t('game.putObjectsInBasket', { count: nextTarget }));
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

  private spawnConfetti(p: p5) {
    for (let i = 0; i < 100; i++) {
      this.particles.push({
        x: p.width / 2,
        y: p.height / 2,
        vx: p.random(-10, 10),
        vy: p.random(-15, 5),
        color: p.color(p.random(255), p.random(255), p.random(255)),
        size: p.random(5, 15),
        alpha: 255,
        update() {
          this.x += this.vx;
          this.y += this.vy;
          this.vy += 0.5; // gravity
          this.alpha -= 2;
        },
        draw(p: p5) {
          p.push();
          p.noStroke();
          const c = this.color;
          p.fill(p.red(c), p.green(c), p.blue(c), this.alpha);
          p.rect(this.x, this.y, this.size, this.size);
          p.pop();
        }
      });
    }
  }

  draw(p: p5) {
    const { highContrast, status, currentCount, targetCount, currentQuestion, totalQuestions, selectedObjectId } = useStore.getState();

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

    // Draw particles
    for (const particle of this.particles) {
      particle.draw(p);
    }
  }
}
