import * as tts from '@mintplex-labs/piper-tts-web';
import * as ort from 'onnxruntime-web';
import { useStore } from '../store/useStore';
import { isSafari } from './device';

// Configure ONNX Runtime and Piper TTS only for non-Safari browsers.
// Safari uses native TTS to avoid WASM overhead and compatibility issues.
if (typeof window !== 'undefined' && !isSafari()) {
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
  private wavCache = new Map<string, Blob>();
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
   * Preloads the voice model and common phrases to eliminate runtime lag.
   */
  async preload() {
    // Check for secure context and storage support
    if (typeof window !== 'undefined') {
      if (!window.isSecureContext) {
        console.warn('SpeechEngine: Piper TTS requires a secure context (HTTPS/localhost). Preload skipped.');
        return;
      }
      if (!navigator.storage || !navigator.storage.getDirectory) {
        console.warn('SpeechEngine: File System Access API (OPFS) not supported in this browser. Preload skipped.');
        return;
      }
    }

    const { language } = useStore.getState();
    const voiceMap: Record<string, string> = {
      'en': 'en_US-hfc_female-medium',
      'zh-CN': 'zh_CN-huayan-medium',
    };

    const voiceId = voiceMap[language];
    if (!voiceId || this.isPreloading || isSafari()) {
      if (isSafari()) {
        console.log('SpeechEngine: Safari detected, using native TTS (skipping Piper preload)');
        useStore.getState().setSpeechEngineReady(true);
      }
      return;
    }

    try {
      this.isPreloading = true;
      console.log(`SpeechEngine: Pre-caching common phrases for ${language}...`);
      
      const phrasesToCache = [
        '1', '2', '3', '4', '5', '6', '7', '8', '9', '10',
        'apple', 'star', 'dog', 'cat'
      ];

      // Sequential predict to avoid overloading WASM workers during init
      for (const phrase of phrasesToCache) {
        const cacheKey = `${voiceId}_${phrase}`;
        if (!this.wavCache.has(cacheKey)) {
          const wav = await tts.predict({ text: phrase, voiceId: voiceId as any });
          this.wavCache.set(cacheKey, wav);
        }
      }

      this.preloadedVoices.add(voiceId);
      useStore.getState().setSpeechEngineReady(true);
      console.log(`SpeechEngine: Pre-caching completed.`);
    } catch (error) {
      console.warn('SpeechEngine: Preload failed', error);
      // Fallback: still set ready so we don't block forever, but log error
      useStore.getState().setSpeechEngineReady(true);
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

    // Safari-only behavior: Use native TTS directly to avoid the "Unexpected EOF" Piper error
    // and provide immediate high-quality local (Siri/Premium) voices.
    if (isSafari()) {
      console.log(`SpeechEngine: Safari detected, using native TTS directly for reliability`);
      await this.nativeSpeak(text, lang, speakId);
      return;
    }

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

      // Check cache first to avoid blocking main thread with inference
      const cacheKey = `${voiceId}_${text}`;
      let wav = this.wavCache.get(cacheKey);

      if (!wav) {
        console.log(`SpeechEngine: Cache miss for "${text}", calling tts.predict()`);
        
        // Retry logic for Safari/Network issues (like JSON Parse error: Unexpected EOF)
        let retryCount = 0;
        const maxRetries = 2;
        
        while (retryCount <= maxRetries) {
          try {
            wav = await tts.predict({
              text: text,
              voiceId: voiceId as any,
            });
            break; // Success!
          } catch (e: any) {
            retryCount++;
            console.warn(`SpeechEngine: tts.predict retry ${retryCount}/${maxRetries} due to:`, e.message);
            if (retryCount > maxRetries) throw e;
            // Wait a bit before retry
            await new Promise(resolve => setTimeout(resolve, 500 * retryCount));
          }
        }

        if (wav) {
          this.wavCache.set(cacheKey, wav);
          console.log(`SpeechEngine: tts.predict() completed, wav blob cached (size: ${wav.size})`);
        }
      } else {
        console.log(`SpeechEngine: Cache hit for "${text}", skipping inference`);
      }

      // If a newer speak request has started, ignore this one
      if (speakId !== this.lastSpeakId) {
        console.log(`SpeechEngine: Speak request ${speakId} cancelled (newer request ${this.lastSpeakId} started)`);
        return;
      }

      if (!wav || wav.size < 100) {
        throw new Error(`SpeechEngine: Invalid or empty WAV blob (size: ${wav?.size})`);
      }

      console.log(`SpeechEngine: Creating Audio element`);
      this.audio = new Audio();
      
      // Ensure the blob is treated as audio/wav explicitly for Safari
      const blobUrl = URL.createObjectURL(new Blob([wav], { type: 'audio/wav' }));
      this.audio.src = blobUrl;
      this.audio.volume = Math.min(1, (soundVolume / 100));
      this.audio.playbackRate = voiceRate;

      // Safari specific: preservesPitch can help if sound is "bad" when rate is changed
      if ('preservesPitch' in this.audio) {
        (this.audio as any).preservesPitch = false;
      }

      console.log(`SpeechEngine: Audio created - volume: ${this.audio.volume}, playbackRate: ${this.audio.playbackRate}`);
      console.log(`SpeechEngine: Calling audio.play()`);

      try {
        await this.audio.play();
        console.log(`SpeechEngine: Audio play() completed successfully`);
        
        // Cleanup blob URL after playing starts or ends to avoid memory leaks
        this.audio.onended = () => {
          URL.revokeObjectURL(blobUrl);
          console.log(`SpeechEngine: Audio ended, revoked blob URL`);
        };
      } catch (err: any) {
        URL.revokeObjectURL(blobUrl);
        if (err.name === 'AbortError') {
          console.log('SpeechEngine: Playback aborted (expected if interrupted by newer speak request)');
        } else {
          console.error('SpeechEngine: audio.play() failed', err);
          throw err;
        }
      }
    } catch (error: any) {
      console.error('SpeechEngine: Piper TTS error', error);

      // Fallback to native TTS if Piper fails
      if (speakId === this.lastSpeakId) {
        console.log(`SpeechEngine: Falling back to native TTS for ${lang} due to Piper error: ${error.message || 'Unknown'}`);
        await this.nativeSpeak(text, lang, speakId);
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

    // Preferred qualities for Safari/macOS/iOS voices (Siri/Premium are high quality)
    const isHighQuality = (v: SpeechSynthesisVoice) => {
      const name = v.name.toLowerCase();
      return name.includes('siri') || name.includes('premium') || name.includes('enhanced') || name.includes('hi-fi');
    };

    // Prioritize brighter, female-sounding voices for Safari/macOS
    const isPreferredFemale = (v: SpeechSynthesisVoice) => {
      const name = v.name.toLowerCase();
      return name.includes('samantha') || 
             name.includes('victoria') || 
             name.includes('siri (voice 4)') || // Usually the clearest female Siri voice
             name.includes('siri (voice 2)');   // Another common female Siri voice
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
      (v) => targetLangs.some(tl => voiceMatchers.exact(v, tl)) && isHighQuality(v),
      (v) => v.lang.toLowerCase().includes('yue'),
      (v) => v.lang.toLowerCase().includes('zh-hk'),
      (v) => v.lang.toLowerCase().includes('zh_hk'),
      (v) => v.name.toLowerCase().includes('cantonese'),
      (v) => v.name.toLowerCase().includes('yue'),
      (v) => v.lang.toLowerCase().includes('zh-mo'),
      (v) => v.lang.toLowerCase().includes('zh-tw'),
      (v) => v.lang.toLowerCase().includes('hk'),
    ];

    // Better selection logic for non-Cantonese languages: Prioritize High Quality (Siri/Premium)
    const findBestVoice = () => {
      // 1. Exact language match + High Quality + Preferred Female
      let found = this.voices.find(v => targetLangs.some(tl => voiceMatchers.exact(v, tl)) && isHighQuality(v) && isPreferredFemale(v));
      if (found) return found;

      // 2. Exact language match + High Quality
      found = this.voices.find(v => targetLangs.some(tl => voiceMatchers.exact(v, tl)) && isHighQuality(v));
      if (found) return found;

      // 3. Exact language match + Preferred Female
      found = this.voices.find(v => targetLangs.some(tl => voiceMatchers.exact(v, tl)) && isPreferredFemale(v));
      if (found) return found;

      // 4. Exact language match 
      found = this.voices.find(v => targetLangs.some(tl => voiceMatchers.exact(v, tl)));
      if (found) return found;

      // 5. Prefix match + High Quality + Preferred Female
      found = this.voices.find(v => targetLangs.some(tl => voiceMatchers.startsWith(v, tl)) && isHighQuality(v) && isPreferredFemale(v));
      if (found) return found;

      // 6. Prefix match + High Quality
      found = this.voices.find(v => targetLangs.some(tl => voiceMatchers.startsWith(v, tl)) && isHighQuality(v));
      if (found) return found;

      // 7. Prefix match
      found = this.voices.find(v => targetLangs.some(tl => voiceMatchers.startsWith(v, tl)));
      if (found) return found;

      // 8. Broadest language match
      return this.voices.find(v => v.lang.startsWith(lang.split('-')[0]));
    };

    let voice = isCantonese ? findFirst(cantoneseSearchOrder) : findBestVoice();

    if (isCantonese) {
      if (voice) {
        console.log(`SpeechEngine: Found Cantonese voice: ${voice.name} (${voice.lang})`);
      } else {
        // Fallback for Cantonese if no specific Cantonese voice found
        const generalChinaVoice = this.voices.find(v => v.lang.toLowerCase().includes('zh'));
        if (generalChinaVoice) voice = generalChinaVoice;
      }
    }

    console.log(`SpeechEngine: Voice selected after search: ${voice ? `${voice.name} (${voice.lang})` : 'none'}`);

    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang; // Use the actual voice's lang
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
    
    // Adjust settings for better sound quality
    utterance.volume = Math.min(1, (soundVolume / 100));
    
    // For Siri voices, a rate of 0.95-1.0 is usually better
    utterance.rate = (voice?.name.toLowerCase().includes('siri')) ? 1.0 : 0.9;
    utterance.pitch = 1.0; 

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
