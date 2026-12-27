import { useEffect, useRef } from 'react'
import { trackHand } from '../utils/handTracker'
import { usePointer, useStore } from '../store/useStore'
import { project } from './tasks'
import { pinchState } from './pinch'

type Props = {ready:()=>void, failed:()=>void, stop:()=>void}
type Point = {x:number,y:number}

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
    const tips=Array.from(layer.querySelectorAll<HTMLElement>('.tip-light'))
    const trail=Array.from(layer.querySelectorAll<HTMLElement>('.comet-bead'))
    const history:Point[]=[]
    let started=false, last=0, x=0, y=0, since=0, closed=false
    let hover:HTMLElement|null=null, held:HTMLElement|null=null
    let stale=0
    function focus(hit:HTMLElement|null,now=0){
      if(hover===hit) return
      hover?.classList.remove('hand-over')
      hover=hit
      hover?.classList.add('hand-over')
      since=now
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
      closed=false
      history.length=0
    }
    function reset() {
      clearVisuals()
      if(usePointer.getState().handActive) usePointer.setState({handActive:false})
    }
    const release=trackHand(view, points=>{
      if(!started) {started=true;ready()}
      const tip=points[8], thumb=points[4]
      const now=performance.now()
      if(!tip||!view.videoWidth||!view.videoHeight){
        // Dropouts cannot complete a hold or count as a pinch release.
        focus(null)
        if(now-last>160) reset()
        return
      }
      if(now-last>350) reset()
      last=now
      clearTimeout(stale)
      stale=window.setTimeout(reset,355)
      const map=(p:Point)=>project(p,innerWidth,innerHeight,view.videoWidth,view.videoHeight)
      const pos=map(tip)
      usePointer.setState({handActive:true,handX:pos.x,handY:pos.y})
      if(stage.classList.contains('ar-paused')||document.querySelector('dialog[open]')) return clearVisuals()
      const {roiHigh,roiLow,motionSensitivity,pinchThreshold,grabRadius,visualTrail}=useStore.getState()
      const calibrate=(py:number)=>(roiHigh!==0||roiLow!==480)&&roiLow>roiHigh?
        innerHeight*Math.max(0,Math.min(1,(py-roiHigh)/(roiLow-roiHigh))):py
      pos.y=calibrate(pos.y)
      const k=layer.hidden?1:Math.min(1,.94-motionSensitivity*.6+Math.hypot(pos.x-x,pos.y-y)/550)
      x+=(pos.x-x)*k
      y+=(pos.y-y)*k
      const gesture=pinchState(points,view.videoWidth,view.videoHeight,pinchThreshold,closed)
      const justClosed=gesture.closed&&!closed
      closed=gesture.closed
      layer.hidden=false
      layer.classList.toggle('pinching',closed)
      place(dot,{x,y})
      history.unshift({x,y})
      if(history.length>trail.length+1) history.pop()
      trail.forEach((bead,i)=>{
        const past=history[i+1]
        bead.hidden=!visualTrail||!past||Math.hypot(x-past.x,y-past.y)<10
        if(!bead.hidden) place(bead,past)
      })
      tether.hidden=!thumb
      tips.forEach((mark,i)=>{
        const finger=points[[4,12,16,20][i]]
        mark.hidden=!finger
        if(!finger)return
        const p=map(finger)
        p.y=calibrate(p.y)
        place(mark,p)
        if(i===0){
          const angle=Math.atan2(p.y-y,p.x-x)
          tether.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+angle+'rad) scaleX('+Math.hypot(p.y-y,p.x-x)+')'
          tether.style.opacity=String(.32+.68*gesture.amount)
        }
      })
      dot.style.setProperty('--close',String(gesture.amount))
      const el=document.elementFromPoint(x,y)
      const hit=el?.closest<HTMLElement>('[data-play]:enabled,[data-advance]:enabled')??null
      if(!held && closed){
        let radius=grabRadius
        for(const candidate of stage.querySelectorAll<HTMLElement>('[data-pack]:enabled')){
          const b=candidate.getBoundingClientRect()
          const d=Math.hypot(x-b.x-b.width/2,y-b.y-b.height/2)
          if(d<radius){held=candidate;radius=d}
        }
        if(held){
          held.classList.add('carried')
          stage.classList.add('holding')
        }
      }
      if(held) {
        focus(null)
        dot.style.setProperty('--arc','0deg')
        if(!held.isConnected||held.matches(':disabled')||!thumb) return releaseItem()
        const bin=stage.querySelector('[data-bin]')?.getBoundingClientRect()
        const inside=!!bin&&x>=bin.left-12&&x<=bin.right+12&&y>=bin.top-16&&y<=bin.bottom+12
        stage.classList.toggle('over-bin',inside)
        if(!closed){
          if(inside) held.click()
          releaseItem()
        } else {
          const box=held.parentElement!.getBoundingClientRect()
          place(held,{x:x-box.x-box.width/2,y:y-box.y-box.height/2})
        }
        return
      }
      focus(hit,now)
      const advance=hit?.hasAttribute('data-advance')
      const dwell=advance?900:hit?.hasAttribute('data-pack')?850:hit?.hasAttribute('data-trace')?0:320
      const fraction=hit && Number.isFinite(since)?(!dwell||(!advance&&justClosed)?1:Math.min(1,(now-since)/dwell)):0
      dot.style.setProperty('--arc',fraction*360+'deg')
      if(hit && fraction===1){
        since=Infinity
        hit.click()
      }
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
      {[14,11,8,6,4].map(size=><i className="comet-bead" key={size} style={{width:size,height:size}}/>)}
      <i className="pinch-thread"/>
      {[4,12,16,20].map(n=><i key={n} className="tip-light"/>)}
      <div className="ar-dot"><i/></div>
    </div>
  </>
}
