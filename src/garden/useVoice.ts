import { useSyncExternalStore } from 'react'
import { deviceVoice } from './audio'
import type { Language } from './rounds'

function subscribe(refresh:()=>void){
  const synth=window.speechSynthesis
  synth?.addEventListener?.('voiceschanged',refresh)
  window.addEventListener('focus',refresh)
  return ()=>{
    synth?.removeEventListener?.('voiceschanged',refresh)
    window.removeEventListener('focus',refresh)
  }
}

export function useVoice(lang:Language){
  return useSyncExternalStore(subscribe,()=>!!deviceVoice(lang))
}
