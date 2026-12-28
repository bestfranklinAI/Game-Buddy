import { useEffect, useLayoutEffect, useRef } from 'react'

// Keep the existing manual button as a shortcut. Never interrupt a teacher
// dialog, switch games or start another set automatically.
export function useAutoNext(enabled:boolean, voice:boolean, advance:()=>void) {
  const next=useRef(advance)
  useLayoutEffect(()=>{next.current=advance})
  useEffect(()=>{
    if(!enabled) return
    let timer:number
    function schedule(){
      clearTimeout(timer)
      if(document.hidden) return
      timer=window.setTimeout(()=>{
        if(window.speechSynthesis?.speaking){schedule();return}
        if(!document.querySelector('dialog[open]')) next.current()
      },voice?3300:2000)
    }
    schedule()
    document.addEventListener('visibilitychange',schedule)
    return ()=>{
      clearTimeout(timer)
      document.removeEventListener('visibilitychange',schedule)
    }
  },[enabled,voice])
}
