import p5 from 'p5';
import { BaseGameMode } from '../BaseGameMode';
import type { HandData } from '../types';
import { useStore, usePointer } from '../../../store/useStore';
import { defaultShapes, type Point, type Shape } from '../../../assets/shapes';
import { CelebrationLayer } from '../CelebrationLayer';

export class AirTracerMode extends BaseGameMode {
  readonly id = 'air-tracer';
  private targetPoints: Point[] = [];
  private tracedPoints: Point[] = [];
  private currentTargetIndex: number = 0;
  private tolerance: number = 60;
  private shapes: Shape[] = [];
  private particles: { x: number, y: number, life: number, color: string, size?: number }[] = [];
  private smoothedHand = { x: 0, y: 0 };
  private trail: { x: number, y: number, life: number }[] = [];
  private celebration = new CelebrationLayer();

  setup(p: p5): void {
    this.initShapes(p);
    this.selectNewShape();
    
    const { resetCount, setTargetCount, questionCount } = useStore.getState();
    resetCount();
    setTargetCount(questionCount);
  }

  update(p: p5, hand: HandData): void {
    const { status, incrementCount, currentCount, targetCount, setStatus } = useStore.getState();

    if (status !== 'playing') return;

    if (currentCount >= targetCount) {
      setStatus('won');
      return;
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].life -= 5;
      if (this.particles[i].life <= 0) this.particles.splice(i, 1);
    }

    // Update trail
    for (let i = this.trail.length - 1; i >= 0; i--) {
      this.trail[i].life -= 10;
      if (this.trail[i].life <= 0) this.trail.splice(i, 1);
    }

    if (hand.active) {
      // Initialize smoothed hand if it's at 0,0
      if (this.smoothedHand.x === 0 && this.smoothedHand.y === 0) {
        this.smoothedHand.x = hand.x;
        this.smoothedHand.y = hand.y;
      }
      
      // Smooth hand movement
      this.smoothedHand.x = p.lerp(this.smoothedHand.x, hand.x, 0.2);
      this.smoothedHand.y = p.lerp(this.smoothedHand.y, hand.y, 0.2);

      // Add trail
      if (p.frameCount % 2 === 0) {
        this.trail.push({ x: this.smoothedHand.x, y: this.smoothedHand.y, life: 255 });
      }

      const target = this.targetPoints[this.currentTargetIndex];
      const d = p.dist(this.smoothedHand.x, this.smoothedHand.y, target.x, target.y);

      if (d < this.tolerance) {
        this.tracedPoints.push({ ...target });
        this.currentTargetIndex++;

        // Add success particles
        for (let i = 0; i < 8; i++) {
          this.particles.push({
            x: target.x,
            y: target.y,
            life: 255,
            color: '#22C55E',
            size: p.random(10, 25)
          });
        }

        if (this.currentTargetIndex >= this.targetPoints.length) {
          incrementCount();
          const anchor = this.tracedPoints[this.tracedPoints.length - 1] || target;
          const encouragement = this.celebration.trigger(p, {
            anchor,
            tone: 'soft',
            speak: false,
          });
          this.speak(`${encouragement} ${this.t('game.wellDone')}`);
          this.playFeedback(523.25, 0.2);
          this.selectNewShape();
        }
      }
    }
  }

  draw(p: p5): void {
    const { status } = useStore.getState();
    const { handActive } = usePointer.getState();

    // Draw Trail
    p.push();
    this.trail.forEach(t => {
      p.noStroke();
      p.fill(59, 130, 246, t.life * 0.5);
      p.ellipse(t.x, t.y, 10 * (t.life / 255));
    });
    p.pop();

    // Draw Particles
    p.push();
    this.particles.forEach(part => {
      p.fill(part.color + Math.floor(part.life).toString(16).padStart(2, '0'));
      p.noStroke();
      p.ellipse(part.x, part.y, part.size || 15, part.size || 15);
    });
    p.pop();

    // Draw Target Shape (Ghost)
    p.push();
    p.noFill();
    p.stroke(255, 255, 255, 30);
    p.strokeWeight(12);
    p.beginShape();
    this.targetPoints.forEach(pt => p.vertex(pt.x, pt.y));
    if (this.targetPoints.length > 2) p.endShape(p.CLOSE);
    else p.endShape();
    p.pop();

    // Draw Guide Line (Dashed line to next point)
    if (this.currentTargetIndex < this.targetPoints.length) {
      const lastPt = this.tracedPoints.length > 0 
        ? this.tracedPoints[this.tracedPoints.length - 1] 
        : this.targetPoints[0];
      const nextPt = this.targetPoints[this.currentTargetIndex];
      
      p.push();
      p.stroke(255, 255, 0, 100);
      p.strokeWeight(4);
      // Simple dashed line simulation
      const d = p.dist(lastPt.x, lastPt.y, nextPt.x, nextPt.y);
      for (let i = 0; i < d; i += 20) {
        const x1 = p.lerp(lastPt.x, nextPt.x, i / d);
        const y1 = p.lerp(lastPt.y, nextPt.y, i / d);
        const x2 = p.lerp(lastPt.x, nextPt.x, Math.min(i + 10, d) / d);
        const y2 = p.lerp(lastPt.y, nextPt.y, Math.min(i + 10, d) / d);
        p.line(x1, y1, x2, y2);
      }
      p.pop();
    }

    // Draw Traced Progress
    p.push();
    p.noFill();
    p.stroke('#22C55E');
    p.strokeWeight(18);
    p.strokeCap(p.ROUND);
    p.strokeJoin(p.ROUND);
    p.beginShape();
    this.tracedPoints.forEach(pt => p.vertex(pt.x, pt.y));
    // If we have at least one point, draw a line to the current hand position if it's close to the path
    // For simplicity, we'll just draw the reached points
    p.endShape();
    p.pop();

    // Draw Next Target Point
    if (this.currentTargetIndex < this.targetPoints.length) {
      const target = this.targetPoints[this.currentTargetIndex];
      p.push();
      // Pulsing outer ring
      p.noFill();
      p.stroke(255, 255, 0, 150);
      p.strokeWeight(3);
      const ringSize = 40 + p.sin(p.frameCount * 0.1) * 20;
      p.ellipse(target.x, target.y, ringSize, ringSize);
      
      // Solid center
      p.fill(255, 255, 0, 200);
      p.noStroke();
      p.ellipse(target.x, target.y, 30, 30);
      p.pop();
    }

    // Draw Pen Visual at hand position
    if (handActive) {
      p.push();
      p.translate(this.smoothedHand.x, this.smoothedHand.y);
      p.rotate(-p.QUARTER_PI);
      
      // Pen shadow
      p.fill(0, 50);
      p.noStroke();
      p.ellipse(5, 5, 20, 10);

      // Pen tip
      p.fill(200);
      p.noStroke();
      p.triangle(0, 0, -10, -20, 10, -20);
      
      // Pen body
      p.fill('#3B82F6');
      p.rect(-10, -80, 20, 60, 2);
      
      // Pen cap/top
      p.fill('#1D4ED8');
      p.rect(-10, -90, 20, 10, 2);
      
      p.pop();
    }

    if (status === 'won') {
      this.drawWinState(p);
    }

    this.celebration.draw(p);
  }

  private initShapes(p: p5): void {
    const centerX = p.width / 2;
    const centerY = p.height / 2;
    const scale = 2.5;

    this.shapes = defaultShapes.map(s => {
      let points: Point[] = [];
      
      if (s.name === 'Circle') {
        // Generate circle points
        for (let i = 0; i <= p.TWO_PI; i += 0.15) {
          points.push({
            x: centerX + p.cos(i) * 150,
            y: centerY + p.sin(i) * 150
          });
        }
      } else {
        points = s.points.map(pt => ({
          x: centerX + pt.x * scale,
          y: centerY + pt.y * scale
        }));
        // Close the shape if it's not a circle
        if (points.length > 0) {
          points.push({ ...points[0] });
        }
      }

      return {
        ...s,
        points
      };
    });
  }

  private selectNewShape(): void {
    const shape = this.shapes[Math.floor(Math.random() * this.shapes.length)];
    this.targetPoints = shape.points;
    this.tracedPoints = [];
    this.currentTargetIndex = 0;
    this.speak(this.t(`shapes.${shape.name.toLowerCase()}`));
  }
}
