import p5 from 'p5';
import { BaseGameMode } from '../BaseGameMode';
import type { HandData } from '../types';
import { FallingObject } from '../Objects/FallingObject';
import { useStore } from '../../../store/useStore';
import { CelebrationLayer } from '../CelebrationLayer';

interface Category {
  name: string;
  items: string[];
}

const CATEGORIES: Category[] = [
  { name: 'categories.fruits', items: ['🍎', '🍌', '🍇', '🍓'] },
  { name: 'categories.animals', items: ['🐶', '🐱', '🦁', '🐘'] },
  { name: 'categories.shapes', items: ['🔴', '🟦', '🔺', '⭐'] }
];

const EMOJI_TO_KEY: Record<string, string> = {
  '🍎': 'apple', '🍌': 'banana', '🍇': 'grapes', '🍓': 'strawberry',
  '🐶': 'dog', '🐱': 'cat', '🦁': 'lion', '🐘': 'elephant',
  '🔴': 'circle', '🟦': 'square', '🔺': 'triangle', '⭐': 'star'
};

export class BubblePopperMode extends BaseGameMode {
  readonly id = 'bubble-popper';
  private bubbles: FallingObject[] = [];
  private currentCategory: Category = CATEGORIES[0];
  private lastSpawnTime: number = 0;
  private spawnInterval: number = 1500;
  private poppedFeedback: { text: string; x: number; y: number; time: number } | null = null;
  private celebration = new CelebrationLayer();

  setup(_p: p5): void {
    this.selectNewCategory();
    this.bubbles = [];
    
    const { resetGame, setTargetCount } = useStore.getState();
    resetGame();
    setTargetCount(10);
  }

  update(p: p5, hand: HandData): void {
    const { status, objectSpeed, appleSize, incrementCount, currentCount, targetCount, setStatus } = useStore.getState();

    if (status !== 'playing') {
      if (this.bubbles.length > 0) {
        this.bubbles = [];
      }
      this.lastSpawnTime = p.millis() - this.spawnInterval;
      return;
    }

    if (currentCount >= targetCount && status === 'playing') {
      const message = this.celebration.trigger(p, { tone: 'full', speak: false });
      setStatus('won');
      this.speak(`${message} ${this.t('game.wellDone')}`);
      return;
    }

    const now = p.millis();
    if (now - this.lastSpawnTime > this.spawnInterval) {
      this.spawnBubble(p, appleSize, objectSpeed);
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
            const count = useStore.getState().currentCount;
            // Use translation key for the emoji to avoid "face" being spoken by TTS
            const key = EMOJI_TO_KEY[item];
            
            const encouragement = this.celebration.trigger(p, {
              anchor: { x: bubble.x, y: bubble.y },
              tone: 'soft',
              speak: false,
            });
            
            const spokenItem = key ? this.t(`bubble.${key}`) : item;
            this.speakCount(count, encouragement);
            
            // Show the translated name near the bubble
            this.poppedFeedback = {
              text: spokenItem,
              x: bubble.x,
              y: bubble.y,
              time: p.millis()
            };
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

    // Draw Category (positioned below the HUD, more prominent)
    p.push();
    p.textAlign(p.CENTER, p.TOP);
    p.textSize(60); // Increased from 42 to 60 for prominence
    p.fill(255);
    p.stroke(0);
    p.strokeWeight(6); // Increased stroke weight for bolder outline
    // Add background rectangle for better visibility
    const textWidth = p.textWidth(this.t(this.currentCategory.name));
    const textHeight = 60;
    p.fill(0, 0, 0, 150); // Semi-transparent black background
    p.noStroke();
    p.rect(p.width / 2 - textWidth / 2 - 20, 180 - 10, textWidth + 40, textHeight + 20, 15); // Rounded rectangle background
    p.fill(255);
    p.stroke(0);
    p.strokeWeight(6);
    p.text(this.t(this.currentCategory.name), p.width / 2, 180); // Moved down from 140 to 180
    p.pop();

    // Draw popped feedback if exists
    if (this.poppedFeedback && p.millis() - this.poppedFeedback.time < 2000) { // Show for 2 seconds
      p.push();
      p.textAlign(p.CENTER, p.CENTER);
      p.textSize(36);
      p.fill(255, 255, 255, 200); // Translucent white
      p.stroke(0, 0, 0, 150); // Translucent black stroke
      p.strokeWeight(3);
      p.text(this.poppedFeedback.text, this.poppedFeedback.x, this.poppedFeedback.y - 50); // Above the bubble
      p.pop();
    } else if (this.poppedFeedback && p.millis() - this.poppedFeedback.time >= 2000) {
      this.poppedFeedback = null; // Clear after 2 seconds
    }

    // Draw Bubbles
    this.bubbles.forEach(b => b.draw(p));

    if (status === 'won') {
      this.drawWinState(p);
    }

    this.celebration.draw(p);
  }

  private selectNewCategory(): void {
    this.currentCategory = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
    this.speak(this.t(this.currentCategory.name));
  }

  private spawnBubble(p: p5, size: number, speed: number): void {
    const margin = p.width * 0.15;
    const x = p.random(margin, p.width - margin);
    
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
