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

// Speech engines can skip operators or read a subtraction sign as punctuation.
export function spokenMath(text:string,language:Language){
  const zh=language==='zh'
  const ur=language==='ur'
  const names:Record<string,string>=ur?
    {'+':'جمع','−':'منفی','×':'ضرب','÷':'تقسیم','=':'برابر ہے','<':'سے چھوٹا','>':'سے بڑا','?':'کون سا عدد','→':'پھر'}:zh?
    {'+':'加','−':'減','×':'乘以','÷':'除以','=':'等於','<':'小於','>':'大於','?':'多少','→':'然後'}:
    {'+':'plus','−':'minus','×':'times','÷':'divided by','=':'equals','<':'is less than','>':'is greater than','?':'what number','→':'then'}
  const comparison=ur&&text.match(/^([?0-9]+) ([<>]) (\d+)$/)
  if(comparison){
    const [,n,sign,other]=comparison
    return (n==='?'?names['?']:n)+' '+other+' '+names[sign]+(n==='?'?' ہے؟':' ہے')
  }
  return text.replace(/(\d+)\s*\/\s*(\d+)/g,(_,n,d)=>ur?d+' میں سے '+n:zh?d+' 分之 '+n:n+' out of '+d)
    .replace(/(\d+)%/g,(_,n)=>ur?n+' فیصد':zh?'百分之'+n:n+' percent')
    .replace(/(\d+)x\b/g,(_,n)=>n+(ur?' ضرب ایکس':zh?' 乘以 x':' times x'))
    .replace(/−(?=\d)/g,ur?'منفی ':zh?'負 ':'negative ')
    .replace(/[+−×÷=<>?→]/g,symbol=>symbol==='?'&&!/[=<>+×÷]/.test(text)?'?':' '+names[symbol]+' ')
    .replace(/\s+/g,' ').trim()
}

// Do not let the browser substitute the system default for a missing language.
export function selectVoice<T extends {lang:string,name:string,localService?:boolean}>(voices:T[],language:Language){
  let best:T|undefined, score=0
  for(const voice of voices){
    const tag=voice.lang.toLowerCase().replaceAll('_','-')
    const base=tag.split('-')[0]
    let rank=0
    if(language==='zh'){
      if(/mandarin|putonghua|普通話|普通话|國語|国语/i.test(voice.name))continue
      if(base==='yue')rank=tag.endsWith('-hk')?4:3
      else if(/^zh-(?:hant-)?hk$/.test(tag))rank=2
      else if(base==='zh'&&/cantonese|廣東話|广东话|粵語|粤语/i.test(voice.name))rank=1
    }else if(base===language){
      rank=tag===(language==='ur'?'ur-pk':'en-us')?2:1
    }
    if(!rank)continue
    if(voice.localService)rank+=.5
    if(rank>score){score=rank;best=voice}
  }
  return best
}

export function deviceVoice(lang:Language){
  return selectVoice(window.speechSynthesis?.getVoices()??[],lang)
}

export function speechText(text:string,language:Language){
  const clean=text.replace(/[\u2066-\u2069]/g,'')
  if(language==='en')return spokenMath(clean,language)
  const zh=language==='zh'
  const prepared=clean
    .replace(/(\d+):(00|30)/g,(_,h,m)=>zh?h+'點'+(m==='30'?'半':'正'):(m==='30'?'ساڑھے ':'')+h+' بجے')
    .replace(/\$(\d+)/g,(_,n)=>zh?n+'蚊':n+' ڈالر')
    .replace(/\((\d+), (\d+)\)/g,(_,x,y)=>zh?'橫坐標 '+x+'，縱坐標 '+y:'افقی '+x+'، عمودی '+y)
  const spoken=spokenMath(prepared,language)
  if(!zh)return spoken
  return spoken.replaceAll('多少','幾多').replaceAll('甚麼','乜嘢').replaceAll('哪碗','邊碗')
    .replaceAll('你做到了','你做到喇').replaceAll('做得好！','做得好呀！').replaceAll('找出','搵出')
    .replaceAll('這','呢').replaceAll('裏有','入面有').replaceAll('再試一次','再試多次')
}

export function say(words:string, language:Language, volume=1){
  if(volume<=0)return
  const selected=deviceVoice(language)
  if(!selected)return
  window.speechSynthesis.cancel()
  const speech=new SpeechSynthesisUtterance(speechText(words,language))
  speech.voice=selected
  speech.lang=selected.lang.replaceAll('_','-')
  speech.rate=.85
  speech.volume=volume
  window.speechSynthesis.speak(speech)
}
