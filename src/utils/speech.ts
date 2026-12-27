import { useStore } from '../store/useStore'

const locales: Record<string,string> = {
  en:'en-US', zh:'zh-HK', 'zh-CN':'zh-CN', fr:'fr-FR', hi:'hi-IN',
}

// Use installed voices without downloading an additional speech model.
export const speechEngine = {
  speak(text:string, forceLanguage?:string) {
    const { voiceEnabled, quietMode, language, soundVolume, voicePitch, voiceRate, selectedVoice } = useStore.getState()
    const synth = window.speechSynthesis
    if (!synth || !voiceEnabled || quietMode || soundVolume <= 0) return
    const locale = forceLanguage || language
    const words = new SpeechSynthesisUtterance(text)
    words.lang = locales[locale] ?? locale
    const voices = synth.getVoices()
    words.voice = voices.find(v => v.voiceURI === selectedVoice && v.lang === words.lang)
      ?? voices.find(v => v.lang.replace('_','-') === words.lang)
      ?? (words.lang === 'zh-HK' ? voices.find(v => /yue|cantonese/i.test(v.lang+' '+v.name)) : null)
      ?? null
    words.volume = Math.min(1, soundVolume/100)
    words.rate = voiceRate
    words.pitch = voicePitch
    synth.cancel()
    synth.speak(words)
  },
  stop() { window.speechSynthesis?.cancel() },
}
