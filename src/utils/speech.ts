import * as tts from '@mintplex-labs/piper-tts-web';
import * as ort from 'onnxruntime-web';
import { useStore } from '../store/useStore';

// Configure ONNX Runtime and Piper TTS to use a more reliable CDN (jsDelivr)
// This avoids "Failed to fetch dynamically imported module" errors from cdnjs
if (typeof window !== 'undefined') {
  try {
    console.log('SpeechEngine: Configuring ONNX Runtime and Piper TTS...');
    // Configure global ONNX runtime environment
    ort.env.wasm.wasmPaths = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/dist/';
    console.log('SpeechEngine: Set ONNX wasm paths');

    // Disable WebGPU to avoid issues with .jsep.mjs dynamic imports which often fail in Vite/CDN setups
    // @ts-ignore
    ort.env.webgpu = { disabled: true };
    console.log('SpeechEngine: Disabled WebGPU');

    // @ts-ignore - Accessing static property to override default CDN paths in the library
    if (tts.TtsSession) {
      // @ts-ignore
      tts.TtsSession.WASM_LOCATIONS = {
        onnxWasm: 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/dist/',
        piperData: 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize/',
        piperWasm: 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize/'
      };
      console.log('SpeechEngine: Set Piper WASM locations');
    } else {
      console.warn('SpeechEngine: tts.TtsSession not available for configuration');
    }
    console.log('SpeechEngine: Piper TTS configuration completed');
  } catch (e) {
    console.warn('SpeechEngine: Failed to configure WASM locations', e);
  }
}

/**
 * SpeechEngine provides text-to-speech capabilities for the application.
 * It supports multiple languages and handles voice selection.
 */
class SpeechEngine {
  private synth: SpeechSynthesis | null = null;
  private voices: SpeechSynthesisVoice[] = [];
  private audio: HTMLAudioElement | null = null;
  private preloadedVoices = new Set<string>();
  private isPreloading = false;
  private lastSpeakId = 0;

  constructor() {
    console.log(`SpeechEngine: Constructor called`);
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      this.synth = window.speechSynthesis;
      console.log(`SpeechEngine: SpeechSynthesis available`);
      // Load voices
      this.loadVoices();
      if (this.synth.onvoiceschanged !== undefined) {
        this.synth.onvoiceschanged = this.loadVoices;
        console.log(`SpeechEngine: Set up onvoiceschanged listener`);
      }
    } else {
      console.error(`SpeechEngine: SpeechSynthesis not available in window`);
    }
  }

  private loadVoices = () => {
    if (!this.synth) {
      console.error(`SpeechEngine: Cannot load voices - synth is null`);
      return;
    }
    this.voices = this.synth.getVoices();
    console.log(`SpeechEngine: Loaded ${this.voices.length} voices:`, this.voices.map(v => `${v.name} (${v.lang})`));
  };

  /**
   * Ensures voices are available; retries because browsers load them asynchronously.
   */
  private async ensureVoicesReady(retries: number = 5, delayMs: number = 200): Promise<SpeechSynthesisVoice[]> {
    if (!this.synth) return [];

    for (let i = 0; i <= retries; i++) {
      const voices = this.synth.getVoices();
      if (voices && voices.length) {
        this.voices = voices;
        console.log(`SpeechEngine: ensureVoicesReady resolved with ${voices.length} voices`);
        return voices;
      }
      if (i < retries) {
        console.log(`SpeechEngine: Voices empty, retrying (${i + 1}/${retries}) after ${delayMs}ms`);
        await new Promise(res => setTimeout(res, delayMs));
      }
    }

    console.warn(`SpeechEngine: ensureVoicesReady exhausted retries, voices length: ${this.voices.length}`);
    return this.voices;
  }

  /**
   * Preloads the voice model for the current language to reduce latency.
   */
  async preload() {
    const { language } = useStore.getState();
    console.log(`SpeechEngine: preload() called for language: ${language}`);

    // Only preload if Piper supports this language (English or Mandarin)
    const voiceMap: Record<string, string> = {
      'en': 'en_US-hfc_female-medium',
      'zh-CN': 'zh_CN-huayan-medium',
    };

    const voiceId = voiceMap[language];
    console.log(`SpeechEngine: voiceId for ${language}: ${voiceId}`);

    if (!voiceId || this.preloadedVoices.has(voiceId) || this.isPreloading) {
      console.log(`SpeechEngine: Skipping preload - voiceId: ${voiceId}, already preloaded: ${this.preloadedVoices.has(voiceId)}, isPreloading: ${this.isPreloading}`);
      return;
    }

    try {
      this.isPreloading = true;
      console.log(`SpeechEngine: Preloading voice ${voiceId}...`);
      // Calling predict with an empty string or a space can trigger model download/caching
      await tts.predict({
        text: ' ',
        voiceId: voiceId as any,
      });
      this.preloadedVoices.add(voiceId);
      console.log(`SpeechEngine: Voice ${voiceId} preloaded successfully.`);
    } catch (error) {
      console.warn('SpeechEngine: Preload failed', error);
    } finally {
      this.isPreloading = false;
    }
  }

  /**
   * Speaks the given text in the current language.
   */
  async speak(text: string, forceLanguage?: string) {
    const {
      language,
      soundVolume,
      quietMode,
      voiceEnabled,
      voiceRate,
    } = useStore.getState();

    console.log(`SpeechEngine: speak() called with text="${text}", forceLanguage=${forceLanguage}`);
    console.log(`SpeechEngine: Store state - language:${language}, soundVolume:${soundVolume}, quietMode:${quietMode}, voiceEnabled:${voiceEnabled}, voiceRate:${voiceRate}`);

    if (quietMode || soundVolume === 0 || !voiceEnabled) {
      console.log(`SpeechEngine: Speech disabled - quietMode:${quietMode}, soundVolume:${soundVolume}, voiceEnabled:${voiceEnabled}`);
      return;
    }

    const lang = forceLanguage || language;
    const speakId = ++this.lastSpeakId;

    console.log(`SpeechEngine: Using language: ${lang}, speakId: ${speakId}`);

    // Ensure voices are loaded (async-safe)
    await this.ensureVoicesReady();

    // For Cantonese and Hindi, use native TTS directly
    if (lang === 'zh' || lang === 'zh-HK' || lang === 'hi') {
      console.log(`SpeechEngine: Using native TTS for ${lang}`);
      await this.nativeSpeak(text, lang, speakId);
      return;
    }

    // For English and Mandarin, use Piper TTS with fallback to English
    console.log(`SpeechEngine: Using Piper TTS for ${lang}`);
    await this.piperSpeak(text, lang, speakId);
  }

  /**
   * Use Piper TTS for English and Mandarin, with fallback to English.
   */
  private async piperSpeak(text: string, lang: string, speakId: number) {
    const { soundVolume, voiceRate } = useStore.getState();

    console.log(`SpeechEngine: piperSpeak() called for lang=${lang}, speakId=${speakId}, soundVolume=${soundVolume}, voiceRate=${voiceRate}`);

    // Map app language to Piper voice IDs - only for supported languages
    const voiceMap: Record<string, string> = {
      'en': 'en_US-hfc_female-medium',
      'zh-CN': 'zh_CN-huayan-medium',
    };

    let voiceId = voiceMap[lang];

    console.log(`SpeechEngine: Initial voiceId for ${lang}: ${voiceId}`);

    try {
      // Cancel any ongoing audio playback immediately
      this.stop();
      console.log(`SpeechEngine: Stopped any ongoing audio`);

      // If Piper doesn't support this language, fallback to English
      if (!voiceId) {
        console.log(`SpeechEngine: Piper doesn't support ${lang}, falling back to English.`);
        voiceId = voiceMap['en'];
      }

      console.log(`SpeechEngine: speak("${text}") | lang: ${lang} | voice: ${voiceId} | ID: ${speakId}`);

      // Generate WAV blob locally using Piper WASM
      console.log(`SpeechEngine: Calling tts.predict() with voiceId: ${voiceId}`);
      const wav = await tts.predict({
        text: text,
        voiceId: voiceId as any,
      });
      console.log(`SpeechEngine: tts.predict() completed, wav blob created`);

      // If a newer speak request has started, ignore this one
      if (speakId !== this.lastSpeakId) {
        console.log(`SpeechEngine: Speak request ${speakId} cancelled (newer request ${this.lastSpeakId} started)`);
        return;
      }

      console.log(`SpeechEngine: Creating Audio element`);
      this.audio = new Audio();
      this.audio.src = URL.createObjectURL(wav);
      this.audio.volume = Math.min(1, (soundVolume / 100));
      this.audio.playbackRate = voiceRate;

      console.log(`SpeechEngine: Audio created - volume: ${this.audio.volume}, playbackRate: ${this.audio.playbackRate}`);
      console.log(`SpeechEngine: Calling audio.play()`);

      await this.audio.play();
      console.log(`SpeechEngine: Audio play() completed successfully`);
    } catch (error) {
      console.error('SpeechEngine: Piper TTS error', error);

      // Fallback to English native TTS if Piper fails
      if (speakId === this.lastSpeakId) {
        console.log(`SpeechEngine: Falling back to native TTS for English`);
        await this.nativeSpeak(text, 'en', speakId);
      }
    }
  }

  /**
   * Use native browser TTS for Cantonese and Hindi.
   */
  private async nativeSpeak(text: string, lang: string, speakId: number) {
    console.log(`SpeechEngine: nativeSpeak() called for lang=${lang}, speakId=${speakId}, text="${text}"`);

    if (!this.synth) {
      console.error(`SpeechEngine: SpeechSynthesis not available`);
      return;
    }
    await this.ensureVoicesReady();

    const { soundVolume } = useStore.getState();
    console.log(`SpeechEngine: soundVolume from store: ${soundVolume}`);

    // Cancel any ongoing speech
    this.synth.cancel();
    console.log(`SpeechEngine: Cancelled any ongoing speech synthesis`);

    const utterance = new SpeechSynthesisUtterance(text);
    console.log(`SpeechEngine: Created SpeechSynthesisUtterance`);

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
    console.log(`SpeechEngine: Target languages for ${lang}: ${targetLangs.join(', ')}`);

    const isCantonese = lang === 'zh' || lang === 'zh-HK';
    const voiceMatchers = {
      exact: (candidate: SpeechSynthesisVoice, target: string) => candidate.lang.replace('_', '-').toLowerCase() === target.toLowerCase(),
      startsWith: (candidate: SpeechSynthesisVoice, target: string) => candidate.lang.toLowerCase().startsWith(target.toLowerCase()),
    };

    const findFirst = (predicates: Array<(voice: SpeechSynthesisVoice) => boolean>) => {
      for (const predicate of predicates) {
        const found = this.voices.find(predicate);
        if (found) return found;
      }
      return undefined;
    };

    // Browser-provided Cantonese voices are inconsistent across engines; explicitly search for common tags and names.
    const cantoneseSearchOrder: Array<(voice: SpeechSynthesisVoice) => boolean> = [
      (v) => v.lang.toLowerCase().includes('yue'),
      (v) => v.lang.toLowerCase().includes('zh-hk'),
      (v) => v.lang.toLowerCase().includes('zh_hk'),
      (v) => v.name.toLowerCase().includes('cantonese'),
      (v) => v.name.toLowerCase().includes('yue'),
      (v) => v.lang.toLowerCase().includes('zh-mo'),
      (v) => v.lang.toLowerCase().includes('zh-tw'),
      (v) => v.lang.toLowerCase().includes('hk'),
    ];

    // General selection for non-Cantonese languages
    const generalVoice = this.voices.find(v => targetLangs.some(tl => voiceMatchers.exact(v, tl))) ||
                         this.voices.find(v => targetLangs.some(tl => voiceMatchers.startsWith(v, tl))) ||
                         this.voices.find(v => v.lang.startsWith(lang.split('-')[0]));

    let voice = generalVoice;

    if (isCantonese) {
      const cantoneseVoice = findFirst(cantoneseSearchOrder);
      if (cantoneseVoice) {
        voice = cantoneseVoice;
        console.log(`SpeechEngine: Found Cantonese voice by explicit search: ${voice.name} (${voice.lang})`);
      } else if (voice && voice.lang.toLowerCase().includes('zh-cn')) {
        // Avoid accidental Mandarin picks when Cantonese was requested.
        console.log(`SpeechEngine: Ignoring Mandarin voice ${voice.name} (${voice.lang}) for Cantonese request`);
        voice = undefined;
      }
    }

    console.log(`SpeechEngine: Voice selected after search: ${voice ? `${voice.name} (${voice.lang})` : 'none'}`);

    if (voice) {
      utterance.voice = voice;
      console.log(`SpeechEngine: Selected voice ${voice.name} (${voice.lang}) for ${lang}`);
    } else {
      console.warn(`SpeechEngine: No suitable voice found for ${lang}. Available voices:`, this.voices.map(v => `${v.name} (${v.lang})`));
      // Fallback to English voice if available
      const englishVoice = this.voices.find(v => v.lang.startsWith('en'));
      if (englishVoice) {
        voice = englishVoice;
        utterance.voice = englishVoice;
        utterance.lang = englishVoice.lang;
        console.log(`SpeechEngine: Falling back to English voice ${englishVoice.name} (${englishVoice.lang})`);
      }
    }

    if (!utterance.lang) {
      utterance.lang = targetLangs[0];
    }
    utterance.volume = Math.min(1, (soundVolume / 100) * 1.2); // Boost volume slightly
    utterance.rate = 0.9; // Slightly slower for SEN children
    utterance.pitch = 1.1; // Slightly higher for engagement

    console.log(`SpeechEngine: Utterance settings - lang: ${utterance.lang}, volume: ${utterance.volume}, rate: ${utterance.rate}, pitch: ${utterance.pitch}`);

    console.log(`SpeechEngine: Calling synth.speak()`);
    this.synth.speak(utterance);
    console.log(`SpeechEngine: synth.speak() called successfully`);
  }

  /**
   * Stops any ongoing speech.
   */
  stop() {
    console.log(`SpeechEngine: stop() called`);
    if (this.audio) {
      console.log(`SpeechEngine: Stopping audio playback`);
      this.audio.pause();
      const oldSrc = this.audio.src;
      this.audio = null;
      // Revoke the old URL to free memory
      setTimeout(() => {
        try {
          URL.revokeObjectURL(oldSrc);
          console.log(`SpeechEngine: Revoked audio URL`);
        } catch (e) {
          console.error(`SpeechEngine: Failed to revoke URL`, e);
        }
      }, 100);
    } else {
      console.log(`SpeechEngine: No audio to stop`);
    }

    if (this.synth) {
      console.log(`SpeechEngine: Cancelling speech synthesis`);
      this.synth.cancel();
    } else {
      console.log(`SpeechEngine: No synth to cancel`);
    }
  }
}

export const speechEngine = new SpeechEngine();
