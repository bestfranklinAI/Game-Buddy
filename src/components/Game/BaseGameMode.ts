import p5 from 'p5';
import type { IGameMode, HandData } from './types';
import i18n from '../../i18n';
import { useStore } from '../../store/useStore';
import { getAssetUrl } from '../../utils/db';
import { speechEngine } from '../../utils/speech';
import pikachuUrl from '../../assets/images/pikachu.svg';

// Cache for loaded custom images
const customImageCache: Map<string, p5.Image | null | 'loading'> = new Map();
// Cache for loaded default images
const defaultImageCache: Map<string, p5.Image | null | 'loading'> = new Map();

// Shared AudioContext to avoid "too many instances" and handle resumption
let sharedAudioCtx: AudioContext | null = null;

/**
 * Abstract base class for all game modes.
 * Provides shared utilities and common state.
 */
export abstract class BaseGameMode implements IGameMode {
  abstract readonly id: string;

  /**
   * Called once when the mode is activated.
   */
  abstract setup(p: p5): void;

  /**
   * Called every frame to update physics and logic.
   */
  abstract update(p: p5, handData: HandData): void;

  /**
   * Called every frame to render to the canvas.
   */
  abstract draw(p: p5): void;

  /**
   * Called when switching away from this mode.
   */
  cleanup(_p: p5): void {
    // Default cleanup: clear arrays, stop sounds, etc.
  }

  /**
   * Utility to draw a high-contrast hand cursor.
   */
  protected drawHandCursor(p: p5, handData: HandData, size: number = 60) {
    if (!handData.active) return;

    p.push();
    p.noFill();
    p.stroke(250, 204, 21); // Yellow-400
    p.strokeWeight(4);
    p.ellipse(handData.x, handData.y, size, size);
    
    // Inner dot
    p.fill(250, 204, 21);
    p.noStroke();
    p.ellipse(handData.x, handData.y, 10, 10);
    p.pop();
  }

  /**
   * Utility to draw a "Win" state overlay.
   */
  protected drawWinState(p: p5) {
    p.push();
    p.fill(0, 0, 0, 180); // Darker for better contrast
    p.rect(0, 0, p.width, p.height);
    
    p.textAlign(p.CENTER, p.CENTER);
    
    // Scale text based on width
    const titleSize = Math.min(64, p.width * 0.12);
    const subSize = Math.min(32, p.width * 0.06);

    p.textSize(titleSize);
    p.fill(255);
    p.stroke(0);
    p.strokeWeight(4);
    p.text(this.t('game.wellDone'), p.width / 2, p.height / 2 - 20);
    
    p.textSize(subSize);
    p.noStroke();
    p.text(this.t('game.tapToPlayAgain'), p.width / 2, p.height / 2 + 60);
    p.pop();
  }

  /**
   * Translation helper.
   */
  protected t(key: string, options?: any): string {
    return i18n.t(key, options) as string;
  }

  /**
   * Helper to speak a success message with conditional encouragement.
   * Only includes encouragement every 4 correct catches to reduce repetitive voice overs.
   */
  /**
   * Speaks the count and optional encouragement.
   * Encouragement is only spoken every 4 correct actions to reduce repetitiveness.
   */
  protected speakCount(count: number, encouragement?: string) {
    const isEncouragementTurn = count > 0 && count % 4 === 0;
    const countWord = count <= 20 ? this.t(`numbers.${count}`) : count.toString();
    
    if (isEncouragementTurn && encouragement) {
      // Speak encouragement, then the number
      this.speak(`${encouragement} ${countWord}`);
    } else {
      // Just speak the number for rhythm
      this.speak(countWord);
    }
  }

  /**
   * Play a simple feedback sound.
   */
  protected playFeedback(frequency: number = 440, duration: number = 0.1) {
    const { quietMode, soundVolume } = useStore.getState();
    if (quietMode || soundVolume === 0) return;

    try {
      if (!sharedAudioCtx) {
        sharedAudioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      }

      if (sharedAudioCtx.state === 'suspended') {
        sharedAudioCtx.resume();
      }

      const oscillator = sharedAudioCtx.createOscillator();
      const gainNode = sharedAudioCtx.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, sharedAudioCtx.currentTime);
      
      // Scale volume: soundVolume is 0-100, multiply by 0.5 for max gain of 0.5
      const volume = (soundVolume / 100) * 0.5;
      gainNode.gain.setValueAtTime(volume, sharedAudioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, sharedAudioCtx.currentTime + duration);

      oscillator.connect(gainNode);
      gainNode.connect(sharedAudioCtx.destination);

      oscillator.start();
      oscillator.stop(sharedAudioCtx.currentTime + duration);
    } catch (e) {
      console.warn('Audio feedback failed', e);
    }
  }

  /**
   * Draw a falling object based on the selected object type.
   */
  protected drawSelectedObject(p: p5, x: number, y: number, size: number, objectId: string, highContrast: boolean = false) {
    p.push();
    p.textAlign(p.CENTER, p.CENTER);
    p.textSize(size * 0.8);

    // Check if it's a custom object
    if (objectId.startsWith('custom-')) {
      const cached = customImageCache.get(objectId);
      
      if (cached === 'loading') {
        // Still loading, draw placeholder
        this.drawDefaultApple(p, x, y, size, highContrast);
      } else if (cached instanceof p5.Image) {
        // Draw the custom image
        p.imageMode(p.CENTER);
        p.image(cached, x, y, size, size);
      } else if (cached === null) {
        // Failed to load, draw default
        this.drawDefaultApple(p, x, y, size, highContrast);
      } else {
        // Not loaded yet, start loading
        customImageCache.set(objectId, 'loading');
        this.loadCustomImage(p, objectId);
        this.drawDefaultApple(p, x, y, size, highContrast);
      }
    } else {
      // Default objects
      switch (objectId) {
        case 'apple':
          p.text('🍎', x, y);
          break;
        case 'pikachu':
          const pikachuImg = defaultImageCache.get('pikachu');
          if (pikachuImg instanceof p5.Image) {
            p.imageMode(p.CENTER);
            p.image(pikachuImg, x, y, size, size);
          } else if (pikachuImg === 'loading') {
            p.text('⚡', x, y);
          } else if (pikachuImg === null) {
            p.text('⚡', x, y);
          } else {
            defaultImageCache.set('pikachu', 'loading');
            
            // Convert SVG to PNG via canvas for p5.js compatibility
            const img = new Image();
            img.onload = () => {
              const canvas = document.createElement('canvas');
              canvas.width = 256;
              canvas.height = 256;
              const ctx = canvas.getContext('2d');
              if (ctx) {
                ctx.drawImage(img, 0, 0, 256, 256);
                canvas.toBlob((blob) => {
                  if (blob) {
                    const pngUrl = URL.createObjectURL(blob);
                    p.loadImage(pngUrl, (loadedImg) => {
                      if (loadedImg && loadedImg.width > 0 && loadedImg.height > 0) {
                        console.log('Pikachu loaded successfully as PNG');
                        defaultImageCache.set('pikachu', loadedImg);
                      } else {
                        console.error('Loaded Pikachu image is invalid');
                        defaultImageCache.set('pikachu', null);
                      }
                      URL.revokeObjectURL(pngUrl);
                    }, () => {
                      console.error('Failed to load pikachu PNG into p5.Image');
                      defaultImageCache.set('pikachu', null);
                      URL.revokeObjectURL(pngUrl);
                    });
                  } else {
                    defaultImageCache.set('pikachu', null);
                  }
                }, 'image/png');
              } else {
                defaultImageCache.set('pikachu', null);
              }
            };
            img.onerror = () => {
              console.error('Failed to load pikachu SVG into Image element');
              defaultImageCache.set('pikachu', null);
            };
            img.src = pikachuUrl;
            
            p.text('⚡', x, y);
          }
          break;
        case 'spider':
          p.text('🕷️', x, y);
          break;
        case 'star':
          p.text('⭐', x, y);
          break;
        default:
          this.drawDefaultApple(p, x, y, size, highContrast);
          break;
      }
    }
    p.pop();
  }

  /**
   * Draw the default apple shape.
   */
  private drawDefaultApple(p: p5, x: number, y: number, size: number, highContrast: boolean) {
    p.noStroke();
    p.fill(highContrast ? '#EF4444' : '#F87171');
    p.ellipse(x, y, size, size * 0.9);
    // Draw stem
    p.fill('#78350F');
    p.rect(x - 2, y - size / 2 - 5, 4, 10);
    // Draw leaf
    p.fill('#22C55E');
    p.ellipse(x + 5, y - size / 2 - 5, 10, 5);
  }

  /**
   * Load a custom image from IndexedDB.
   */
  private async loadCustomImage(p: p5, objectId: string) {
    try {
      const url = await getAssetUrl(objectId);
      if (url) {
        p.loadImage(url, (img) => {
          if (img && img.width > 0 && img.height > 0) {
            customImageCache.set(objectId, img);
          } else {
            console.warn('Loaded custom image is invalid:', objectId);
            customImageCache.set(objectId, null);
          }
        }, () => {
          console.warn('Failed to load custom image:', objectId);
          customImageCache.set(objectId, null);
        });
      } else {
        customImageCache.set(objectId, null);
      }
    } catch (e) {
      console.warn('Error loading custom image:', e);
      customImageCache.set(objectId, null);
    }
  }

  /**
   * Speaks the given text using the SpeechEngine.
   */
  protected speak(text: string, forceLanguage?: string) {
    speechEngine.speak(text, forceLanguage);
  }
}
