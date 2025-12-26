import { useStore } from '../store/useStore';

/**
 * SpeechEngine provides text-to-speech capabilities for the application.
 * It supports multiple languages and handles voice selection.
 */
class SpeechEngine {
  private synth: SpeechSynthesis | null = null;
  private voices: SpeechSynthesisVoice[] = [];

  constructor() {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      this.synth = window.speechSynthesis;
      // Load voices
      this.loadVoices();
      if (this.synth.onvoiceschanged !== undefined) {
        this.synth.onvoiceschanged = this.loadVoices;
      }
    }
  }

  private loadVoices = () => {
    if (!this.synth) return;
    this.voices = this.synth.getVoices();
  };

  /**
   * Speaks the given text in the current language.
   */
  speak(text: string, forceLanguage?: string) {
    if (!this.synth) return;

    // Ensure voices are loaded
    if (this.voices.length === 0) {
      this.voices = this.synth.getVoices();
    }

    const { language, soundVolume, quietMode } = useStore.getState();
    if (quietMode || soundVolume === 0) return;

    // Cancel any ongoing speech
    this.synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const lang = forceLanguage || language;

    // Map app language to BCP 47 tags
    const langMap: Record<string, string[]> = {
      'en': ['en-US', 'en-GB'],
      'zh': ['zh-HK', 'zh-TW', 'zh-MO'], // Traditional -> Cantonese (HK/MO)
      'zh-CN': ['zh-CN', 'zh-SG'],       // Simplified -> Mandarin (CN/SG)
      'zh-HK': ['zh-HK'],
      'fr': ['fr-FR'],
      'hi': ['hi-IN']
    };

    const targetLangs = langMap[lang] || [lang];
    
    // Find a suitable voice
    // Prioritize exact matches for Cantonese if lang is 'zh'
    let voice = this.voices.find(v => targetLangs.some(tl => v.lang.replace('_', '-') === tl)) ||
                this.voices.find(v => targetLangs.some(tl => v.lang.startsWith(tl))) || 
                this.voices.find(v => v.lang.startsWith(lang.split('-')[0]));

    // Special case for Cantonese on some browsers where it might be labeled as zh-HK or zh-MO
    if (lang === 'zh' || lang === 'zh-HK') {
      const cantoneseVoice = this.voices.find(v => 
        v.lang.includes('HK') || v.lang.includes('MO') || v.name.includes('Cantonese') || v.name.includes('廣東話')
      );
      if (cantoneseVoice) voice = cantoneseVoice;
    }

    if (voice) {
      utterance.voice = voice;
      console.log(`SpeechEngine: Selected voice ${voice.name} (${voice.lang}) for ${lang}`);
    }
    
    utterance.lang = targetLangs[0];
    utterance.volume = Math.min(1, (soundVolume / 100) * 1.2); // Boost volume slightly
    utterance.rate = 0.9; // Slightly slower for SEN children
    utterance.pitch = 1.1; // Slightly higher for engagement

    this.synth.speak(utterance);
  }
}

export const speechEngine = new SpeechEngine();
