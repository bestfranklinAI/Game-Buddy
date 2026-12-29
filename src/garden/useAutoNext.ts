import { useLayoutEffect, useRef } from 'react'

const countdownMs=2000

// One clock drives both the visible bar and the change of question.
// Updating only the fill keeps the board and camera out of the render loop.
export function useAutoNext(enabled:boolean, calm:boolean, advance:()=>void) {
  const fill=useRef<HTMLSpanElement>(null)
  const next=useRef(advance)
  useLayoutEffect(()=>{next.current=advance})
  useLayoutEffect(()=>{
    const bar=fill.current
    if(!enabled||!bar)return
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame=0, elapsed=0, previous=0, shown=-1
    function paint(amount:number){
      if(amount===shown)return
      shown=amount
      bar!.style.transform='scaleX('+amount+')'
    }
    function tick(now:number){
      const speech=window.speechSynthesis
      if(speech?.speaking||speech?.pending){
        elapsed=0
      }else if(previous){
        // Don't skip the visual cue after a slow frame or device suspension.
        elapsed+=Math.min(now-previous,100)
      }
      previous=now
      const fraction=Math.min(1,elapsed/countdownMs)
      paint(calm||reduced.matches?Math.floor(fraction*4)/4:fraction)
      if(fraction===1){
        next.current()
        return
      }
      frame=requestAnimationFrame(tick)
    }
    function restart(){
      cancelAnimationFrame(frame)
      elapsed=previous=0
      paint(0)
      if(!document.hidden)frame=requestAnimationFrame(tick)
    }
    restart()
    document.addEventListener('visibilitychange',restart)
    return ()=>{
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange',restart)
    }
  },[enabled,calm])
  return fill
}
