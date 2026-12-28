import { selectVoice, speechText } from '../garden/audio'
import { useStore } from '../store/useStore'

const locales: Record<string,string> = {
  en:'en-US', ur:'ur-PK', zh:'zh-HK', 'zh-CN':'zh-CN', fr:'fr-FR', hi:'hi-IN',
}

// Use installed voices without downloading an additional speech model.
export const speechEngine = {
  speak(text:string, forceLanguage?:string) {
    const { voiceEnabled, quietMode, language, soundVolume, voicePitch, voiceRate, selectedVoice } = useStore.getState()
    const synth = window.speechSynthesis
    if (!synth || !voiceEnabled || quietMode || soundVolume <= 0) return
    const locale = forceLanguage || language
    const requested=locales[locale]??locale
    const match=requested==='zh-HK'||requested.startsWith('yue')?'zh':requested.startsWith('ur')?'ur':null
    const words = new SpeechSynthesisUtterance(match?speechText(text,match):text)
    words.lang = requested
    const voices = synth.getVoices()
    if(match){
      const voice=selectVoice(voices,match)
      if(!voice)return
      words.lang=voice.lang
      words.voice=voice
    }else words.voice = voices.find(v => v.voiceURI === selectedVoice && v.lang === words.lang)
      ?? voices.find(v => v.lang.replace('_','-') === words.lang)
      ?? null
    words.volume = Math.min(1, soundVolume/100)
    words.rate = voiceRate
    words.pitch = voicePitch
    synth.cancel()
    synth.speak(words)
  },
  stop() { window.speechSynthesis?.cancel() },
}
