import p5 from 'p5';
import { BaseGameMode } from '../BaseGameMode';
import type { HandData } from '../types';
import { FallingObject } from '../Objects/FallingObject';
import { useStore } from '../../../store/useStore';
import { CelebrationLayer } from '../CelebrationLayer';

export class ArithmeticRainMode extends BaseGameMode {
  readonly id = 'arithmetic-rain';
  private numbers: FallingObject[] = [];
  private currentProblem: { text: string; answer: number } = { text: '', answer: 0 };
  private lastSpawnTime: number = 0;
  private spawnInterval: number = 2000; // 2 seconds
  private problemScale: number = 0;
  private problemOpacity: number = 0;
  private celebration = new CelebrationLayer();

  setup(_p: p5): void {
    this.generateProblem();
    this.numbers = [];
    
    const { resetGame, setTargetCount, questionCount } = useStore.getState();
    resetGame();
    setTargetCount(questionCount);
  }

  update(p: p5, hand: HandData): void {
    const { status, objectSpeed, appleSize, incrementCount, currentCount, targetCount, setStatus } = useStore.getState();

    if (status !== 'playing') {
      if (this.numbers.length > 0) {
        this.numbers = [];
      }
      this.lastSpawnTime = p.millis() - this.spawnInterval;
      return;
    }

    // Check win condition
    if (currentCount >= targetCount && status === 'playing') {
      const message = this.celebration.trigger(p, { tone: 'full', speak: false });
      setStatus('won');
      this.speak(`${message} ${this.t('game.wellDone')}`);
      return;
    }

    // Spawn numbers
    const now = p.millis();
    if (now - this.lastSpawnTime > this.spawnInterval) {
      this.spawnNumber(p, appleSize, objectSpeed);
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
            const count = useStore.getState().currentCount;
            
            const encouragement = this.celebration.trigger(p, {
              anchor: { x: num.x, y: num.y },
              tone: 'soft',
              speak: false,
            });
            
            this.speakCount(count, encouragement);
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
    const { status, isMobilePortrait } = useStore.getState();

    // Draw Problem (positioned as a centered popup, moved down to avoid HUD)
    p.push();
    // On mobile portrait, move the problem popup higher or lower to avoid center overlap
    const problemY = isMobilePortrait ? 200 : 240;
    p.translate(p.width / 2, problemY);
    p.scale(isMobilePortrait ? this.problemScale * 0.8 : this.problemScale);
    
    // Draw background box for the "popup"
    p.rectMode(p.CENTER);
    const boxW = isMobilePortrait ? 280 : 350;
    const boxH = isMobilePortrait ? 80 : 100;
    p.fill(0, 0, 0, 150 * (this.problemOpacity / 255));
    p.stroke(255, this.problemOpacity);
    p.strokeWeight(4);
    p.rect(0, 0, boxW, boxH, 20);

    p.textAlign(p.CENTER, p.CENTER);
    p.textSize(isMobilePortrait ? 48 : 64);
    p.fill(255, this.problemOpacity);
    p.noStroke();
    p.text(this.currentProblem.text, 0, 0);
    p.pop();

    // Animate popup
    this.problemScale = p.lerp(this.problemScale, 1, 0.1);
    this.problemOpacity = p.lerp(this.problemOpacity, 255, 0.1);

    // Draw Numbers
    this.numbers.forEach(num => num.draw(p));

    if (status === 'won') {
      this.drawWinState(p);
    }

    this.celebration.draw(p);
  }

  private generateProblem(): void {
    const a = Math.floor(Math.random() * 5) + 1;
    const b = Math.floor(Math.random() * 5) + 1;
    this.currentProblem = {
      text: `${a} + ${b} = ?`,
      answer: a + b
    };
    this.problemScale = 0;
    this.problemOpacity = 0;
    this.speak(this.currentProblem.text.replace('?', ''));
  }

  private spawnNumber(p: p5, size: number, speed: number): void {
    const margin = p.width * 0.15;
    const x = p.random(margin, p.width - margin);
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
