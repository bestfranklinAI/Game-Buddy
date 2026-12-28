import { useEffect, useRef } from 'react'
import { trackHand } from '../utils/handTracker'
import { usePointer, useStore } from '../store/useStore'
import { project } from './tasks'
import { pinchState, PinchLatch, reachY } from './pinch'

type Props = {ready:()=>void, failed:()=>void, stop:()=>void}
type Point = {x:number,y:number}

// Allow a small miss as the finger bends. Direct hits always win.
function nearby(stage:HTMLElement,x:number,y:number,grabRadius:number) {
  let nearest:HTMLElement|null=null
  let distance=Infinity
  for(const candidate of stage.querySelectorAll<HTMLElement>('[data-play]:enabled:not([data-trace])')){
    const b=candidate.getBoundingClientRect()
    const radius=Math.min(b.width,b.height)/2
    const limit=candidate.hasAttribute('data-pack')?Math.max(radius,grabRadius):radius+12
    const d=Math.hypot(x-b.x-b.width/2,y-b.y-b.height/2)
    if(d<limit&&d<distance) {nearest=candidate;distance=d}
  }
  return nearest
}

function place(el:HTMLElement,p:Point) {
  el.style.transform='translate3d('+p.x.toFixed(1)+'px,'+p.y.toFixed(1)+'px,0)'
}

export function CameraFeed({ready,failed,stop}:Props) {
  const video=useRef<HTMLVideoElement>(null)
  const overlay=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const view=video.current!, layer=overlay.current!
    const stage=view.parentElement!
    const dot=layer.querySelector<HTMLElement>('.ar-dot')!
    const tether=layer.querySelector<HTMLElement>('.pinch-thread')!
    const thumbMark=layer.querySelector<HTMLElement>('.thumb-light')!
    const latch=new PinchLatch()
    let started=false, last=0, x=0, y=0
    let hover:HTMLElement|null=null, held:HTMLElement|null=null
    let stale=0, thumbX=0, thumbY=0
    let carry={x:0,y:0}
    function focus(hit:HTMLElement|null){
      if(hover===hit) return
      hover?.classList.remove('hand-over')
      hover=hit
      hover?.classList.add('hand-over')
    }
    function releaseItem() {
      held?.classList.remove('carried')
      held?.style.removeProperty('transform')
      held=null
      stage.classList.remove('holding','over-bin')
    }
    function clearVisuals() {
      releaseItem()
      focus(null)
      layer.hidden=true
      layer.classList.remove('pinching')
      latch.reset()
    }
    function reset() {
      clearVisuals()
      if(usePointer.getState().handActive) usePointer.setState({handActive:false})
    }
    const release=trackHand(view, points=>{
      if(!started) {started=true;ready()}
      const tip=points[8], thumb=points[4]
      const now=performance.now()
      if(!tip||!thumb||!view.videoWidth||!view.videoHeight){
        // Dropouts cannot complete a hold or count as a pinch release.
        latch.interrupt()
        if(now-last>500) reset()
        return
      }
      if(now-last>500) reset()
      last=now
      clearTimeout(stale)
      stale=window.setTimeout(reset,510)
      const map=(p:Point)=>project(p,innerWidth,innerHeight,view.videoWidth,view.videoHeight)
      const pos=map(tip)
      usePointer.setState({handActive:true,handX:pos.x,handY:pos.y})
      if(stage.classList.contains('ar-paused')||document.querySelector('dialog[open]')) return clearVisuals()
      const {roiHigh,roiLow,motionSensitivity,pinchThreshold,grabRadius}=useStore.getState()
      const calibrate=(py:number)=>reachY(py,innerHeight,roiHigh,roiLow)
      pos.y=calibrate(pos.y)
      const p=map(thumb)
      p.y=calibrate(p.y)
      const distance=Math.hypot(pos.x-x,pos.y-y)
      const k=layer.hidden?1:distance<3?0:Math.min(1,.76-motionSensitivity*.62+distance/250)
      const thumbK=layer.hidden?1:Math.min(1,.52+Math.hypot(p.x-thumbX,p.y-thumbY)/210)
      thumbX+=(p.x-thumbX)*thumbK
      thumbY+=(p.y-thumbY)*thumbK
      x+=(pos.x-x)*k
      y+=(pos.y-y)*k
      const gesture=pinchState(points,view.videoWidth,view.videoHeight,pinchThreshold,latch.closed)
      const edge=latch.sample(now,gesture.closed)
      layer.hidden=false
      layer.classList.toggle('pinching',latch.closed)
      place(dot,{x,y})
      place(thumbMark,{x:thumbX,y:thumbY})
      const angle=Math.atan2(thumbY-y,thumbX-x)
      tether.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+angle+'rad) scaleX('+Math.hypot(thumbY-y,thumbX-x)+')'
      tether.style.opacity=String(gesture.amount*.75)
      dot.style.setProperty('--close',String(gesture.amount))
      const el=document.elementFromPoint(x,y)
      let hit=el?.closest<HTMLElement>('[data-play]:enabled,[data-advance]:enabled')??null
      if(!held && edge==='grab'){
        hit??=nearby(stage,x,y,grabRadius)
        if(hit?.hasAttribute('data-pack')){
          held=hit
          held.classList.add('carried')
          stage.classList.add('holding')
        }
      }
      if(held) {
        focus(null)
        if(!held.isConnected||held.matches(':disabled')) return releaseItem()
        // Freeze the object at the last closed position while confirming an
        // opening. Extending the index finger should not move the drop.
        if(gesture.closed) carry={x,y}
        const bin=stage.querySelector('[data-bin]')?.getBoundingClientRect()
        const inside=!!bin&&carry.x>=bin.left-12&&carry.x<=bin.right+12&&carry.y>=bin.top-16&&carry.y<=bin.bottom+12
        stage.classList.toggle('over-bin',inside)
        if(edge==='release'){
          if(inside) held.click()
          releaseItem()
        } else {
          const box=held.parentElement!.getBoundingClientRect()
          place(held,{x:carry.x-box.x-box.width/2,y:carry.y-box.y-box.height/2})
        }
        return
      }
      // Pointing only draws. All other actions use one pinch edge, never dwell.
      focus(hit)
      if(hit?.hasAttribute('data-trace')|| (edge==='grab' && hit && !hit.hasAttribute('data-pack'))) hit.click()
    },failed)
    const hide=()=>{if(document.hidden) stop()}
    document.addEventListener('visibilitychange',hide)
    window.addEventListener('pagehide',stop)
    return ()=>{
      clearTimeout(stale)
      reset()
      release()
      document.removeEventListener('visibilitychange',hide)
      window.removeEventListener('pagehide',stop)
    }
  },[ready,failed,stop])
  return <>
    <video className="ar-feed" ref={video} playsInline muted aria-hidden="true"/>
    <div ref={overlay} className="finger-effects" hidden aria-hidden="true">
      <i className="pinch-thread"/>
      <i className="thumb-light"/>
      <div className="ar-dot"><i/></div>
    </div>
  </>
}
