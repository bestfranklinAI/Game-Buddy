import type { Language } from './rounds'

let context: AudioContext | undefined
const sounds = new Set<OscillatorNode>()

// Brief, softly enveloped effects. Reuse a single audio context for the session.
export function cue(kind:'pick'|'success'|'finish'|'undo'|'open', volume=1) {
  if (volume<=0 || !window.AudioContext) return
  try {
    const ctx = context ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
    function bubble(start:number,end:number,delay:number,length:number,level:number) {
      const oscillator=ctx.createOscillator()
      const gain=ctx.createGain()
      const time=ctx.currentTime+delay
      oscillator.frequency.setValueAtTime(start,time)
      oscillator.frequency.exponentialRampToValueAtTime(end,time+length*.55)
      gain.gain.setValueAtTime(.0001,time)
      gain.gain.exponentialRampToValueAtTime(level*volume,time+.016)
      gain.gain.exponentialRampToValueAtTime(.0001,time+length)
      oscillator.connect(gain).connect(ctx.destination)
      sounds.add(oscillator)
      oscillator.onended=()=>{sounds.delete(oscillator); gain.disconnect()}
      oscillator.start(time)
      oscillator.stop(time+length)
    }
    if(kind==='finish'||kind==='success'){
      bubble(490,740,0,.28,.065)
      bubble(720,1050,.10,.32,.046)
      if(kind==='finish') bubble(930,1450,.24,.45,.03)
    } else if(kind==='undo') bubble(460,320,0,.14,.033)
    else if(kind==='open') bubble(300,425,0,.14,.034)
    else bubble(340,610,0,.18,.055)
  } catch { /* Silent play is always available. */ }
}

export function silence() {
  for(const oscillator of sounds) oscillator.stop()
  sounds.clear()
  window.speechSynthesis?.cancel()
}

export function say(words: string, language: Language, volume=1) {
  if (volume<=0 || !window.speechSynthesis) return
  window.speechSynthesis.cancel()
  const voice = new SpeechSynthesisUtterance(words)
  voice.lang = language === 'zh' ? 'zh-HK' : 'en-US'
  voice.rate = .85
  voice.volume = volume
  window.speechSynthesis.speak(voice)
}
