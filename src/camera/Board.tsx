import { inBasket } from './basket'
import { MathsBoard } from './MathsBoard'
import { Adventure } from './Adventure'
import type { CameraGame } from './tasks'
import { scatter } from './placement'
import { useLayoutEffect, useMemo, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Check, Flag, Play, Star } from 'lucide-react'
import { useStore } from '../store/useStore'
import { getAssetUrl } from '../utils/db'
import type { Preferences } from '../garden/rounds'
import { Apple, Basket, Bubble, Drop, TrailStar } from './Art'
import { traceProgress, type Task } from './tasks'
import mascot from '../assets/images/pikachu.svg'

type Props = {
  game:CameraGame, q:Task, trial:number|null, items:string[], picked:number[], help:boolean,
  prefs:Preferences, pick:(value:number)=>void
}

function useObject() {
  const selected=useStore(s=>s.selectedObjectId)
  const [asset,setAsset]=useState<{id:string,url:string}>()
  useEffect(()=>{
    if(!selected.startsWith('custom-')) return
    let active=true
    let url:string|undefined
    void getAssetUrl(selected).then(src=>{
      if(!src) return
      if(active){url=src;setAsset({id:selected,url:src})}
      else URL.revokeObjectURL(src)
    }).catch(()=>{})
    return ()=>{active=false;if(url) URL.revokeObjectURL(url)}
  },[selected])
  const src=selected==='pikachu'?mascot:asset?.id===selected?asset.url:null
  if(src) return <img className="ar-item" draggable={false} alt="" src={src}/>
  if(selected==='spider'||selected==='star') return <span className="ar-emoji">{selected==='star'?'⭐':'🕷️'}</span>
  return <svg viewBox="0 0 100 100" aria-hidden="true"><Apple/></svg>
}

function Trace({q,picked,pick,prefs}:Props) {
  const current=picked.length
  const point=q.path[current]
  const {curve,sides,drawn,starting,closing,label}=traceProgress(q,current,prefs.lang)
  const line=(path:number[][])=>path.map(([x,y],i)=>
    (i===0?'M':curve?'A38 38 0 0 1 ':'L')+x+' '+y).join(' ')
  const move=(e:PointerEvent<HTMLDivElement>)=>{
    if(!point||!e.buttons||!e.isPrimary) return
    const b=e.currentTarget.getBoundingClientRect()
    const x=b.left+b.width*point[0]/100, y=b.top+b.height*point[1]/100
    if(Math.hypot(e.clientX-x,e.clientY-y)<Math.max(23,b.width*.105)) pick(current)
  }
  return <div className="ar-trace" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);move(e)}} onPointerMove={move}>
    <svg viewBox="0 0 100 100" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
      <path d={line(q.path)} fill={point?'#ffffff85':'#fff3bd'} stroke="white" strokeWidth="6"/>
      <path d={line(q.path)} fill="none" stroke="#5c7fa1" strokeWidth="1.8" strokeDasharray="2 4"/>
      {point&&!starting&&<path d={line(q.path.slice(current-1,current+1))} fill="none" stroke="#cb7100" strokeWidth="2.4" strokeDasharray="2 3"/>}
      {current>1&&<path d={line(q.path.slice(0,current))} fill="none" stroke="#20a58c" strokeWidth="4"/>}
      {!curve&&q.path.slice(0,-1).map(([x,y],i)=>
        <circle key={i} cx={x} cy={y} r="2.6" stroke="white" strokeWidth="1.2" fill={i<current?'#10826e':'#6689aa'}/>)}
      {/* Short edges on complex shapes share a running count in the footer. */}
      {sides<=6&&q.path.slice(0,drawn).map(([x,y],i)=>
        <g key={i} transform={'translate('+(x+q.path[i+1][0])/2+' '+(y+q.path[i+1][1])/2+')'}>
          <circle r="5.1" fill="#086655" stroke="white" strokeWidth=".9"/>
          <text textAnchor="middle" y="2.3" fontSize="6.6" fill="white">{i+1}</text>
        </g>)}
    </svg>
    {point&&<button data-play="" data-trace="" aria-label={label}
      style={{left:point[0]+'%',top:point[1]+'%'}} onClick={()=>pick(current)}>
      {starting?<Play fill="currentColor"/>:closing?<Flag fill="currentColor"/>:null}
    </button>}
  </div>
}

function sparkle(node:HTMLElement,bin:HTMLElement|null) {
  if(!node.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const b=node.getBoundingClientRect()
  if(bin){
    const end=bin.getBoundingClientRect()
    const ghost=node.firstElementChild!.cloneNode(true) as HTMLElement
    ghost.style.cssText='position:fixed;pointer-events:none;z-index:7;left:'+b.x+'px;top:'+b.y+'px;width:'+b.width+'px;height:'+b.height+'px'
    node.closest('.ar')!.appendChild(ghost)
    const dx=end.x+end.width/2-b.x-b.width/2, dy=end.y+end.height*.44-b.y-b.height/2
    const fly=ghost.animate([{transform:'scale(1)'},{transform:'translate('+dx*.55+'px,'+(dy*.5-55)+'px) rotate(-14deg)',offset:.46},
      {transform:'translate('+dx+'px,'+dy+'px) scale(.35)',opacity:.25}],{duration:395,easing:'ease-in'})
    fly.onfinish=fly.oncancel=()=>ghost.remove()
  }
  const host=node.closest('.ar')!
  for(let i=0;i<7;i++){
    const star=document.createElement('i')
    star.className='ar-spark'
    star.style.left=b.x+b.width/2+'px'
    star.style.top=b.y+b.height/2+'px'
    host.appendChild(star)
    const turn='rotate('+i*360/7+'deg) '
    const pop=star.animate([{transform:turn+'translateY(-12px)'},{transform:turn+'translateY(-'+(b.width*.8)+'px) scale(.5)',opacity:0}],{duration:580,easing:'ease-out'})
    pop.onfinish=pop.oncancel=()=>star.remove()
  }
}

function useField(count:number,size:number,moving:boolean) {
  const field=useRef<HTMLDivElement>(null)
  const [seed]=useState(()=>Math.floor(Math.random()*4294967296))
  const [box,setBox]=useState({width:0,height:0})
  useLayoutEffect(()=>{
    const node=field.current
    if(!node) return
    function measure(){
      const width=node!.clientWidth, height=node!.clientHeight
      setBox(prev=>prev.width===width&&prev.height===height?prev:{width,height})
    }
    measure()
    const observer=new ResizeObserver(measure)
    observer.observe(node)
    return ()=>observer.disconnect()
  },[])
  const slots=useMemo(()=>scatter(box.width,box.height,count,size,seed,moving),[box,count,size,seed,moving])
  return {field,slots}
}

export function Board(props:Props) {
  const {game,q,pick,picked,items,prefs,help}=props
  const pack=game==='counting-basket', catchGame=game==='apple-catcher'
  const counting=pack||catchGame, bubble=game==='bubble-popper'
  const won=picked.length===q.target
  const zh=prefs.lang==='zh'
  const item=useObject()
  const speed=useStore(s=>s.objectSpeed)
  const size=useStore(s=>s.appleSize)
  const stars=game==='star-trails'
  const nextStar=stars?Math.min(...q.values.filter(v=>!picked.includes(v))):0
  const {field,slots}=useField(q.values.length,size*(stars?1.24:1.5),!pack&&!stars)
  const basket=useRef<HTMLDivElement>(null)
  const drag=useRef<{id:number,x:number,y:number,moved:boolean}|null>(null)
  const ignoreClick=useRef(false)
  function drop(e:PointerEvent<HTMLButtonElement>,value:number) {
    const d=drag.current
    if(!d||e.pointerId!==d.id)return
    drag.current=null
    const node=e.currentTarget
    node.closest('.ar-board')?.classList.remove('over-bin')
    node.style.removeProperty('transform')
    node.classList.remove('carried')
    // A touch drag may never produce a click, particularly in Safari.
    const moved=d.moved||Math.hypot(e.clientX-d.x,e.clientY-d.y)>10
    ignoreClick.current=moved||e.type!=='pointerup'
    const bin=basket.current
    if(moved&&e.type==='pointerup'&&bin&&inBasket(bin.getBoundingClientRect(),e.clientX,e.clientY)){
      if(!prefs.calm)sparkle(bin,null)
      pick(value)
    }
  }
  if(q.model)return <MathsBoard {...props} model={q.model}/>
  if(game==='moon-shop'||game==='bee-pilot')return <Adventure {...props}/>
  if(game==='air-tracer')return <div className="ar-board"><Trace {...props}/></div>
  const values=catchGame?q.values.filter(v=>!picked.includes(v)).slice(0,3):q.values
  const points=picked.map(v=>slots[q.values.indexOf(v)]).filter(Boolean)

  return <div className={'ar-board'+(won?' complete':'')} style={{
    '--duration':(12-speed*.85)+'s',
  } as CSSProperties}>
    {help&&game==='arithmetic-rain'&&<div className="ar-dots" aria-hidden="true">
      {q.sum.split(' + ').map((n,i)=><span key={i}>{Number(n)>9?<b>{n}</b>:Array.from({length:Number(n)},(_,j)=><i key={j}/>)}</span>)}
    </div>}
    <div className="ar-targets" ref={field}>
      {stars&&<svg className="constellation" aria-hidden="true">
        {points.slice(1).map((end,i)=><line key={i} x1={points[i].x} y1={points[i].y} x2={end.x} y2={end.y} pathLength={1}/>)}
      </svg>}
      {values.map(value=>{
        const i=q.values.indexOf(value)
        const slot=slots[i]
        if(!slot)return null
        const lit=stars&&picked.includes(value)
        const used=pack?picked.includes(value):!stars&&won&&value!==q.answer
        const label=bubble?items[value]:counting?(prefs.lang==='ur'?'چیز ':zh?'物件 ':'Item ')+(value+1):String(value)
        return <div className={'ar-slot'+(used?' collected':'')} key={value} style={{
          left:slot.x-slot.diameter/2,top:slot.y-slot.diameter/2,width:slot.diameter,
          '--x':slot.dx+'px','--y':slot.dy+'px','--phase':-slot.phase,'--delay':Math.min(i,3)*65+'ms',
        } as CSSProperties}>
          <button data-play="" data-pack={pack?'':undefined} disabled={used||won||lit} data-lit={lit||undefined} aria-label={label}
            className={'ar-target'+(help&&((q.answer===value&&bubble)||stars&&nextStar===value)?' nudge':'')}
            onPointerDown={e=>{
              if(!counting||drag.current||!e.isPrimary||e.button!==0)return
              ignoreClick.current=false
              drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}
              e.currentTarget.setPointerCapture(e.pointerId)
            }}
            onPointerMove={e=>{
              const d=drag.current
              if(!d||d.id!==e.pointerId)return
              const x=e.clientX-d.x,y=e.clientY-d.y
              if(Math.hypot(x,y)>10)d.moved=true
              if(!d.moved)return
              e.currentTarget.classList.add('carried')
              e.currentTarget.closest('.ar-board')?.classList.toggle('over-bin',inBasket(basket.current?.getBoundingClientRect(),e.clientX,e.clientY))
              e.currentTarget.style.transform='translate('+x+'px,'+y+'px)'
            }}
            onPointerUp={e=>drop(e,value)} onPointerCancel={e=>drop(e,value)} onLostPointerCapture={e=>drop(e,value)}
            onClick={e=>{
              if(e.detail&&ignoreClick.current)return
              if(!prefs.calm&&(counting||value===(stars?nextStar:q.answer)))sparkle(e.currentTarget,basket.current)
              pick(value)
            }}>
            {counting?item:<svg viewBox="0 0 100 100" aria-hidden="true">{stars?<TrailStar value={value} lit={lit}/>:bubble?<Bubble item={value}/>:<Drop label={String(value)}/>}</svg>}
            {won&&!counting&&!stars&&<span className="tick"><Check/></span>}
          </button>
        </div>
      })}
    </div>
    {counting&&<div className="ar-bin" ref={basket} data-bin="">
      <div key={picked.length} className={picked.length?'ar-land':''}>
        <svg viewBox="0 0 160 100" aria-hidden="true"><Basket/></svg>
        <div className="ar-stash">{picked.map((v,i)=><span key={v} style={{'--pos':i} as CSSProperties}>{item}</span>)}</div>
      </div>
      <span className="ar-count" role="status">{picked.length} / {q.sum&&!won&&!help?'?':q.target}</span>
    </div>}
    {won&&<div className="ar-reward" aria-hidden="true">{[0,1,2,3,4].map(i=><Star key={i} fill="currentColor"/>)}</div>}
  </div>
}
