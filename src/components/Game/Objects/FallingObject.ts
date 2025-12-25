import p5 from 'p5';

export class FallingObject {
  x: number;
  y: number;
  size: number;
  speed: number;
  caught: boolean = false;
  value: any;

  constructor(x: number, y: number, size: number, speed: number, value?: any) {
    this.x = x;
    this.y = y;
    this.size = size;
    this.speed = speed;
    this.value = value;
  }

  update() {
    this.y += this.speed;
  }

  draw(p: p5, color: string = '#EF4444') {
    p.push();
    p.noStroke();
    // Draw Body
    p.fill(this.color || color);
    p.ellipse(this.x, this.y, this.size, this.size * 0.9);
    
    // Draw Label if exists
    if (this.label) {
      p.fill(255);
      p.textAlign(p.CENTER, p.CENTER);
      p.textSize(this.size * 0.5);
      p.text(this.label, this.x, this.y);
    } else {
      // Draw Stem
      p.fill('#78350F');
      p.rect(this.x - 2, this.y - this.size / 2 - 5, 4, 10);
      
      // Draw Leaf
      p.fill('#22C55E');
      p.ellipse(this.x + 5, this.y - this.size / 2 - 5, 10, 5);
    }
    p.pop();
  }

  isOffScreen(height: number) {
    return this.y > height + this.size;
  }

  isCaught(): boolean {
    return this.caught;
  }

  catch(): void {
    this.caught = true;
  }

  setLabel(label: string): void {
    this.label = label;
  }

  getLabel(): string {
    return this.label || '';
  }

  setColor(color: string): void {
    this.color = color;
  }

  private label?: string;
  private color?: string;

  checkCollision(handX: number, handY: number, handSize: number): boolean {
    const d = Math.sqrt(Math.pow(this.x - handX, 2) + Math.pow(this.y - handY, 2));
    return d < (this.size / 2 + handSize / 2);
  }
}
