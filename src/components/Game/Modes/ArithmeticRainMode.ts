import p5 from 'p5';
import { BaseGameMode } from '../BaseGameMode';
import type { HandData } from '../types';
import { FallingObject } from '../Objects/FallingObject';
import { useStore } from '../../../store/useStore';

export class ArithmeticRainMode extends BaseGameMode {
  readonly id = 'arithmetic-rain';
  private numbers: FallingObject[] = [];
  private currentProblem: { text: string; answer: number } = { text: '', answer: 0 };
  private lastSpawnTime: number = 0;
  private spawnInterval: number = 2000; // 2 seconds

  setup(_p: p5): void {
    this.generateProblem();
    this.numbers = [];
    
    const { setStatus, resetCount, setTargetCount } = useStore.getState();
    resetCount();
    setTargetCount(10); // Fixed 10 questions for math mode
    setStatus('playing');
  }

  update(p: p5, hand: HandData): void {
    const { status, appleSpeed, appleSize, incrementCount, currentCount, targetCount, setStatus } = useStore.getState();

    if (status !== 'playing') return;

    // Check win condition
    if (currentCount >= targetCount) {
      setStatus('won');
      this.speak(this.t('game.wellDone'));
      return;
    }

    // Spawn numbers
    const now = p.millis();
    if (now - this.lastSpawnTime > this.spawnInterval) {
      this.spawnNumber(p, appleSize, appleSpeed);
      this.lastSpawnTime = now;
    }

    // Update numbers
    for (let i = this.numbers.length - 1; i >= 0; i--) {
      const num = this.numbers[i];
      num.update();

      // Collision detection
      if (hand.active && !num.isCaught()) {
        const d = p.dist(hand.x, hand.y, num.x, num.y);
        if (d < (num.size / 2 + 20)) {
          num.catch();
          
          const caughtValue = parseInt(num.getLabel());
          if (caughtValue === this.currentProblem.answer) {
            incrementCount();
            this.speak(this.t('game.correct'));
            this.playFeedback(880, 0.2); // High pitch for correct
            this.generateProblem();
            // Clear other numbers to avoid confusion
            this.numbers = [];
            break; // Exit loop since we cleared the array
          } else {
            this.speak(this.t('game.tryAgain'));
            this.playFeedback(220, 0.1); // Low pitch for wrong
            this.numbers.splice(i, 1);
          }
          continue;
        }
      }

      if (num.isOffScreen(p.height)) {
        this.numbers.splice(i, 1);
      }
    }
  }

  draw(p: p5): void {
    const { status } = useStore.getState();

    // Draw Problem (positioned below the HUD)
    p.push();
    p.textAlign(p.CENTER, p.TOP);
    p.textSize(56);
    p.fill(255);
    p.stroke(0);
    p.strokeWeight(4);
    p.text(this.currentProblem.text, p.width / 2, 140);
    p.pop();

    // Draw Numbers
    this.numbers.forEach(num => num.draw(p));

    if (status === 'won') {
      this.drawWinState(p);
    }
  }

  private generateProblem(): void {
    const a = Math.floor(Math.random() * 5) + 1;
    const b = Math.floor(Math.random() * 5) + 1;
    this.currentProblem = {
      text: `${a} + ${b} = ?`,
      answer: a + b
    };
    this.speak(this.currentProblem.text.replace('?', ''));
  }

  private spawnNumber(p: p5, size: number, speed: number): void {
    const x = p.random(p.width * 0.1, p.width * 0.9);
    // 50% chance to spawn the correct answer
    const isCorrect = Math.random() > 0.5;
    const value = isCorrect 
      ? this.currentProblem.answer 
      : Math.floor(Math.random() * 10) + 1;
    
    const num = new FallingObject(x, -50, size, speed);
    num.setLabel(value.toString());
    num.setColor('#3B82F6'); // Blue for numbers
    this.numbers.push(num);
  }
}
