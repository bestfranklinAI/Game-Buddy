import p5 from 'p5';
import { BaseGameMode } from '../BaseGameMode';
import type { HandData } from '../types';
import { FallingObject } from '../Objects/FallingObject';
import { useStore } from '../../../store/useStore';

interface Category {
  name: string;
  items: string[];
}

const CATEGORIES: Category[] = [
  { name: 'categories.fruits', items: ['🍎', '🍌', '🍇', '🍓'] },
  { name: 'categories.animals', items: ['🐶', '🐱', '🦁', '🐘'] },
  { name: 'categories.shapes', items: ['🔴', '🟦', '🔺', '⭐'] }
];

export class BubblePopperMode extends BaseGameMode {
  readonly id = 'bubble-popper';
  private bubbles: FallingObject[] = [];
  private currentCategory: Category = CATEGORIES[0];
  private lastSpawnTime: number = 0;
  private spawnInterval: number = 1500;

  setup(_p: p5): void {
    this.selectNewCategory();
    this.bubbles = [];
    
    const { setStatus, resetCount, setTargetCount } = useStore.getState();
    resetCount();
    setTargetCount(10); // Fixed 10 questions for bubble mode
    setStatus('playing');
  }

  update(p: p5, hand: HandData): void {
    const { status, appleSpeed, appleSize, incrementCount, currentCount, targetCount, setStatus } = useStore.getState();

    if (status !== 'playing') return;

    if (currentCount >= targetCount) {
      setStatus('won');
      this.speak(this.t('game.wellDone'));
      return;
    }

    const now = p.millis();
    if (now - this.lastSpawnTime > this.spawnInterval) {
      this.spawnBubble(p, appleSize, appleSpeed);
      this.lastSpawnTime = now;
    }

    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const bubble = this.bubbles[i];
      bubble.update();

      if (hand.active && !bubble.isCaught()) {
        const d = p.dist(hand.x, hand.y, bubble.x, bubble.y);
        if (d < (bubble.size / 2 + 20)) {
          bubble.catch();
          
          const item = bubble.getLabel();
          if (this.currentCategory.items.includes(item)) {
            incrementCount();
            this.speak(item); // Speak the emoji/item
            this.playFeedback(1200, 0.05);
          } else {
            this.playFeedback(300, 0.05);
          }
          
          this.bubbles.splice(i, 1);
          continue;
        }
      }

      if (bubble.isOffScreen(p.height)) {
        this.bubbles.splice(i, 1);
      }
    }
  }

  draw(p: p5): void {
    const { status } = useStore.getState();

    // Draw Category (positioned below the HUD)
    p.push();
    p.textAlign(p.CENTER, p.TOP);
    p.textSize(42);
    p.fill(255);
    p.stroke(0);
    p.strokeWeight(4);
    p.text(this.t(this.currentCategory.name), p.width / 2, 140);
    p.pop();

    // Draw Bubbles
    this.bubbles.forEach(b => b.draw(p));

    if (status === 'won') {
      this.drawWinState(p);
    }
  }

  private selectNewCategory(): void {
    this.currentCategory = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
    this.speak(this.t(this.currentCategory.name));
  }

  private spawnBubble(p: p5, size: number, speed: number): void {
    const x = p.random(p.width * 0.1, p.width * 0.9);
    
    // 40% chance to spawn correct item
    const isCorrect = Math.random() > 0.6;
    let item: string;
    
    if (isCorrect) {
      item = this.currentCategory.items[Math.floor(Math.random() * this.currentCategory.items.length)];
    } else {
      const otherCategories = CATEGORIES.filter(c => c !== this.currentCategory);
      const randomCat = otherCategories[Math.floor(Math.random() * otherCategories.length)];
      item = randomCat.items[Math.floor(Math.random() * randomCat.items.length)];
    }
    
    const bubble = new FallingObject(x, -50, size, speed * 0.7); // Bubbles are slower
    bubble.setLabel(item);
    bubble.setColor('rgba(173, 216, 230, 0.5)'); // Light blue transparent
    this.bubbles.push(bubble);
  }
}
