import { useEffect, useRef, useState } from 'react'
import { trackHand } from '../utils/handTracker'
import { X } from 'lucide-react'
import { labels, type Language } from './rounds'

// Advance the dwell timer only on fresh detections. A stalled frame cannot select a carrot.
function pointer(cursor: HTMLElement) {
  let previous: HTMLElement | null = null
  let since = 0, last = 0, x = 0, y = 0, stale = 0
  function move(tip?: { x: number, y: number }) {
    const now = performance.now()
    // A brief dropout pauses selection without flashing or rearming the same button.
    if(!tip||now-last>350){
      if(Number.isFinite(since))previous=null
      cursor.style.setProperty('--arc','0deg')
      if(!tip)return
    }
    last=now
    clearTimeout(stale)
    stale=window.setTimeout(()=>{cursor.hidden=true},350)
    const nextX=Math.max(12,Math.min(innerWidth-12,(.88-tip.x)/.76*innerWidth))
    const nextY=Math.max(12,Math.min(innerHeight-12,(tip.y-.12)/.76*innerHeight))
    const distance=Math.hypot(nextX-x,nextY-y)
    const speed=cursor.hidden?1:Math.min(1,.28+distance/180)
    x+=(nextX-x)*speed
    y+=(nextY-y)*speed
    cursor.hidden = false
    cursor.style.transform = `translate3d(${x-23}px,${y-23}px,0)`
    const hit = document.elementFromPoint(x,y)?.closest<HTMLElement>('[data-dwell]:not(:disabled)') ?? null
    if (previous !== hit) {
      since = now
      previous = hit
    }
    const progress = hit && Number.isFinite(since) ? Math.min(1,(now-since)/850) : 0
    cursor.style.setProperty('--arc', progress*360+'deg')
    if (hit && progress >= 1) {
      since = Infinity
      hit.click()
    }
  }
  return {move,dispose:()=>clearTimeout(stale)}
}

export default function HandPlay({ lang, stop }: { lang: Language, stop: () => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const cursor = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<'wait'|'error'|'ready'>('wait')
  const t = labels[lang]
  useEffect(() => {
    const view = video.current!
    const {move,dispose} = pointer(cursor.current!)
    let ready = false
    const release = trackHand(view, points => {
      if (!ready) {
        ready = true
        setStatus('ready')
      }
      move(points[8])
    }, () => {
      move()
      setStatus('error')
    })
    const hide = () => { if (document.hidden) stop() }
    document.addEventListener('visibilitychange',hide)
    window.addEventListener('pagehide',release)
    return () => {
      document.removeEventListener('visibilitychange',hide)
      window.removeEventListener('pagehide',release)
      dispose()
      release()
    }
  },[stop])

  return <>
    <div ref={cursor} className="hand-cursor" hidden/>
    <div className="camera-preview">
      <video muted playsInline ref={video} hidden={status==='error'}/>
      {status!=='ready' && <span role="status">{t[status]}</span>}
      <button aria-label={t.stop} onClick={stop}><X/></button>
    </div>
  </>
}
