import p5 from 'p5';

export class CountingObject {
  x: number;
  y: number;
  originalX: number;
  originalY: number;
  size: number;
  isGrabbed: boolean = false;
  isPlaced: boolean = false;
  id: string;
  img: p5.Image | null = null;

  constructor(x: number, y: number, size: number, id: string, img?: p5.Image) {
    this.x = x;
    this.y = y;
    this.originalX = x;
    this.originalY = y;
    this.size = size;
    this.id = id;
    if (img) this.img = img;
  }

  update(handX: number, handY: number, isPinching: boolean, lerpFactor: number = 1) {
    if (this.isPlaced) return;

    if (this.isGrabbed) {
      if (isPinching) {
        // Apply smoothing based on lerpFactor
        this.x = handX * lerpFactor + this.x * (1 - lerpFactor);
        this.y = handY * lerpFactor + this.y * (1 - lerpFactor);
      } else {
        this.isGrabbed = false;
      }
    }
  }

  draw(p: p5, highContrast: boolean = false) {
    if (this.isPlaced) return;

    p.push();
    const displaySize = this.isGrabbed ? this.size * 1.2 : this.size;
    
    if (this.isGrabbed) {
      p.stroke(highContrast ? '#FFFF00' : '#22C55E');
      p.strokeWeight(4);
      // @ts-ignore
      if (p.drawingContext) {
        // @ts-ignore
        p.drawingContext.shadowBlur = 15;
        // @ts-ignore
        p.drawingContext.shadowColor = highContrast ? '#FFFF00' : '#22C55E';
      }
    } else {
      p.noStroke();
    }

    if (this.img) {
      p.imageMode(p.CENTER);
      p.image(this.img, this.x, this.y, displaySize, displaySize);
    } else {
      // Fallback to a simple shape if no image
      p.fill(highContrast ? '#FFFFFF' : '#EF4444');
      p.ellipse(this.x, this.y, displaySize, displaySize);
    }
    p.pop();
  }

  checkGrab(handX: number, handY: number, grabRadius: number): boolean {
    if (this.isPlaced) return false;
    const d = Math.sqrt(Math.pow(this.x - handX, 2) + Math.pow(this.y - handY, 2));
    return d < grabRadius;
  }

  reset() {
    this.x = this.originalX;
    this.y = this.originalY;
    this.isGrabbed = false;
  }
}
