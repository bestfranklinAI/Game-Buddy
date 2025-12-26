import p5 from 'p5';
import { BaseGameMode } from '../BaseGameMode';
import type { HandData } from '../types';
import { useStore } from '../../../store/useStore';

interface Point {
  x: number;
  y: number;
}

interface Shape {
  name: string;
  points: Point[];
}

export class AirTracerMode extends BaseGameMode {
  readonly id = 'air-tracer';
  private targetPoints: Point[] = [];
  private tracedPoints: Point[] = [];
  private currentTargetIndex: number = 0;
  private tolerance: number = 50;
  private shapes: Shape[] = [];

  setup(p: p5): void {
    this.initShapes(p);
    this.selectNewShape();
    
    const { setStatus, resetCount, setTargetCount } = useStore.getState();
    resetCount();
    setTargetCount(10); // Fixed 10 shapes for tracing mode
    setStatus('playing');
  }

  update(p: p5, hand: HandData): void {
    const { status, incrementCount, currentCount, targetCount, setStatus } = useStore.getState();

    if (status !== 'playing') return;

    if (currentCount >= targetCount) {
      setStatus('won');
      return;
    }

    if (hand.active) {
      const target = this.targetPoints[this.currentTargetIndex];
      const d = p.dist(hand.x, hand.y, target.x, target.y);

      if (d < this.tolerance) {
        this.tracedPoints.push({ ...target });
        this.currentTargetIndex++;

        if (this.currentTargetIndex >= this.targetPoints.length) {
          incrementCount();
          this.speak(this.t('game.wellDone'));
          this.playFeedback(523.25, 0.2);
          this.selectNewShape();
        }
      }
    }
  }

  draw(p: p5): void {
    const { status } = useStore.getState();

    // Draw Target Shape (Ghost)
    p.push();
    p.noFill();
    p.stroke(255, 255, 255, 50);
    p.strokeWeight(10);
    p.beginShape();
    this.targetPoints.forEach(pt => p.vertex(pt.x, pt.y));
    p.endShape();
    p.pop();

    // Draw Traced Progress
    p.push();
    p.noFill();
    p.stroke('#22C55E');
    p.strokeWeight(15);
    p.strokeCap(p.ROUND);
    p.beginShape();
    this.tracedPoints.forEach(pt => p.vertex(pt.x, pt.y));
    p.endShape();
    p.pop();

    // Draw Next Target Point
    if (this.currentTargetIndex < this.targetPoints.length) {
      const target = this.targetPoints[this.currentTargetIndex];
      p.push();
      p.fill(255, 255, 0, 150 + p.sin(p.frameCount * 0.1) * 100);
      p.noStroke();
      p.ellipse(target.x, target.y, 40, 40);
      p.pop();
    }

    if (status === 'won') {
      this.drawWinState(p);
    }
  }

  private initShapes(p: p5): void {
    const centerX = p.width / 2;
    const centerY = p.height / 2;
    const size = 200;

    // Circle
    const circlePoints: Point[] = [];
    for (let i = 0; i <= p.TWO_PI; i += 0.2) {
      circlePoints.push({
        x: centerX + p.cos(i) * size,
        y: centerY + p.sin(i) * size
      });
    }
    this.shapes.push({ name: 'shapes.circle', points: circlePoints });

    // Square
    const squarePoints: Point[] = [
      { x: centerX - size, y: centerY - size },
      { x: centerX + size, y: centerY - size },
      { x: centerX + size, y: centerY + size },
      { x: centerX - size, y: centerY + size },
      { x: centerX - size, y: centerY - size }
    ];
    this.shapes.push({ name: 'shapes.square', points: squarePoints });

    // Triangle
    const trianglePoints: Point[] = [
      { x: centerX, y: centerY - size },
      { x: centerX + size, y: centerY + size },
      { x: centerX - size, y: centerY + size },
      { x: centerX, y: centerY - size }
    ];
    this.shapes.push({ name: 'shapes.triangle', points: trianglePoints });
  }

  private selectNewShape(): void {
    const shape = this.shapes[Math.floor(Math.random() * this.shapes.length)];
    this.targetPoints = shape.points;
    this.tracedPoints = [];
    this.currentTargetIndex = 0;
    this.speak(this.t(shape.name));
  }
}
