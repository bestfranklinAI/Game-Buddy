import { preferences } from '../../garden/rounds';
import p5 from 'p5';
import i18n from '../../i18n';
import { useStore } from '../../store/useStore';
import { speechEngine } from '../../utils/speech';

interface CelebrationParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  spin: number;
  alpha: number;
  hue: number;
}

interface CelebrationBanner {
  text: string;
  x: number;
  y: number;
  createdAt: number;
  life: number;
}

const ENCOURAGEMENT_KEYS = [
  'celebration.keepGoing',
  'celebration.youRock',
  'celebration.sparkle',
  'celebration.proud',
  'celebration.nextUp',
  'celebration.mathMagic'
];

/**
 * CelebrationLayer handles localized encouragement text, sparkly confetti,
 * and a short chime. It is intentionally lightweight so modes can trigger it
 * after each question without extra React wiring.
 */
export class CelebrationLayer {
  private readonly calm = preferences().calm || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  private particles: CelebrationParticle[] = [];
  private banners: CelebrationBanner[] = [];

  trigger(
    p: p5,
    options: {
      anchor?: { x: number; y: number };
      messageKey?: string;
      text?: string;
      tone?: 'soft' | 'full';
      speak?: boolean;
    } = {}
  ): string {
    const key = options.messageKey || this.pickKey();
    const message = (options.text || (i18n.t(key) as string)).trim();
    const anchor = options.anchor || { x: p.width / 2, y: p.height / 2 };
    const tone = options.tone || 'full';

    if (!this.calm) this.spawnConfetti(p, anchor, tone === 'soft' ? 35 : 70);
    this.banners.push({
      text: message,
      x: anchor.x,
      y: anchor.y - 40,
      createdAt: p.millis(),
      life: tone === 'soft' ? 900 : 1500,
    });

    this.playChime(tone === 'soft');
    if (options.speak !== false) {
      speechEngine.speak(message);
    }

    return message;
  }

  draw(p: p5) {
    const now = p.millis();

    // Draw and age banners
    for (let i = this.banners.length - 1; i >= 0; i--) {
      const banner = this.banners[i];
      const elapsed = now - banner.createdAt;
      const progress = Math.min(1, elapsed / banner.life);
      const alpha = Math.max(0, 255 * (1 - progress));

      if (alpha <= 1) {
        this.banners.splice(i, 1);
        continue;
      }

      p.push();
      p.textAlign(p.CENTER, p.CENTER);
      p.textSize(48);
      p.fill(255, 255, 255, alpha);
      p.stroke(0, 0, 0, alpha);
      p.strokeWeight(6);
      p.text(banner.text, banner.x, this.calm ? banner.y : banner.y - progress * 20);
      p.pop();
    }

    // Draw and age particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += 0.2; // gentle gravity
      particle.rotation += particle.spin;
      particle.alpha -= 3;

      if (particle.alpha <= 0 || particle.y > p.height + 40) {
        this.particles.splice(i, 1);
        continue;
      }

      p.push();
      p.translate(particle.x, particle.y);
      p.rotate(particle.rotation);
      p.noStroke();
      p.colorMode(p.HSB, 360, 100, 100, 255);
      p.fill(particle.hue, 80, 95, particle.alpha);
      p.rectMode(p.CENTER);
      p.rect(0, 0, particle.size, particle.size * 0.6, 3);
      p.pop();
    }
  }

  private pickKey() {
    return ENCOURAGEMENT_KEYS[Math.floor(Math.random() * ENCOURAGEMENT_KEYS.length)];
  }

  private spawnConfetti(p: p5, anchor: { x: number; y: number }, count: number) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: anchor.x + p.random(-40, 40),
        y: anchor.y + p.random(-10, 10),
        vx: p.random(-4, 4),
        vy: p.random(-8, -2),
        size: p.random(8, 16),
        rotation: p.random(p.TWO_PI),
        spin: p.random(-0.2, 0.2),
        alpha: 255,
        hue: p.random(360),
      });
    }
  }

  private playChime(isSoft: boolean) {
    const { quietMode, soundVolume } = useStore.getState();
    if (quietMode || soundVolume === 0) return;

    try {
      const ctx = new AudioContext();
      const gain = ctx.createGain();
      gain.gain.setValueAtTime((soundVolume / 100) * 0.4, ctx.currentTime);
      gain.connect(ctx.destination);

      const notes = isSoft ? [660, 880] : [523.25, 659.25, 880, 1046.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        osc.connect(gain);
        osc.start(ctx.currentTime + i * 0.08);
        osc.stop(ctx.currentTime + i * 0.08 + 0.25);
      });

      // Fade out gently
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + notes.length * 0.12 + 0.3);
      setTimeout(() => ctx.close(), 600);
    } catch (err) {
      console.warn('Celebration chime failed', err);
    }
  }
}
