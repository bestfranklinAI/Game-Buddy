import { beeStep, nextCoin } from './guidance'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react'
import { Face } from '../garden/Pieces'
import { coordinates, solved, total, type Task, type CameraGame } from './tasks'
import type { Preferences } from '../garden/rounds'
import type { CSSProperties } from 'react'

function Bee(){
  return <g strokeWidth="4" stroke="#684332" strokeLinejoin="round">
    <path d="M46 41Q-3 -2 34 5Q54 9 55 36Q76 -6 86 18Q89 34 61 41" fill="#f0ffff" stroke="#529bb5"/>
    <path d="M16 48L1 65L21 67" fill="#694738"/>
    <ellipse cx="52" cy="58" rx="42" ry="31" fill="#ffdb4d"/>
    <path d="M30 33Q16 59 32 84M46 29Q34 61 47 87" strokeWidth="8" fill="none"/>
    <Face x={69} y={60} scale={.68}/>
    <path d="M63 31L69 18M80 38L91 26" strokeLinecap="round"/>
  </g>
}
function Flower(){
  return <g transform="translate(50 50)" stroke="#c94765" strokeWidth="3">
    {[0,60,120,180,240,300].map(a=><ellipse key={a} transform={'rotate('+a+')'} cy="-24" rx="15" ry="21" fill="#ff8ba9"/>)}
    <circle r="22" fill="#ffe26a"/><Face scale={.64}/>
  </g>
}
function Rocket(){
  return <g strokeWidth="4" strokeLinejoin="round" stroke="#3a4278">
    <path d="M30 58Q5 64 10 95L36 80H64L90 95Q95 64 70 58" fill="#ff6564"/>
    <path d="M35 81Q9 29 50 4Q91 29 65 81Z" fill="#fff9e9"/>
    <path d="M30 26Q37 11 50 4Q63 11 70 26Z" fill="#fa685b"/>
    <circle cx="50" cy="47" r="15" fill="#7bdcef"/>
    <Face x={50} y={47} scale={.45}/>
    <path d="M38 83L50 99L62 83" fill="#ffcd3d" stroke="#ea812f"/>
  </g>
}
export function Wings(){
  return <g strokeWidth="3.5" stroke="#80497f">
    {[0,1].map(i=><g key={i} transform={i?'translate(240 0) scale(-1 1)':undefined}>
      <path d="M118 56C66 -7 2 4 5 40Q5 66 28 71Q4 104 37 121Q85 140 118 87" fill="#ff98b8"/>
      <path d="M105 64C54 8 1 23 26 55Q36 66 51 69Q23 86 45 106Q79 121 105 79" fill="#ffd0ac" stroke="none"/>
      <path d="M118 42Q110 16 98 14" fill="none" strokeLinecap="round"/>
      <circle cx="97" cy="14" r="4" fill="#934882"/>
    </g>)}
    <ellipse cx="120" cy="76" rx="12" ry="38" fill="#875ca1"/>
    <circle cx="120" cy="52" r="19" fill="#ffdf9d"/><Face x={120} y={53} scale={.59}/>
  </g>
}

export function AdventureCover({game}:{game:CameraGame}) {
  if(game==='bee-pilot')return <>
    <path d="M-5 131Q163 93 366 143V183H-5" fill="#94da96"/>
    <path d="M16 100C158 207 186 9 242 71" stroke="#4d7c77" strokeWidth="5" strokeDasharray="5 11" fill="none" strokeLinecap="round"/>
    <g transform="translate(36 12) scale(1.5) rotate(-9 50 50)"><Bee/></g>
    <g transform="translate(216 63) scale(1.12)"><Flower/></g>
  </>
  if(game==='moon-shop')return <>
    <circle cx="80" cy="49" r="26" fill="#ddd9ff"/>
    <path d="M0 165Q162 96 360 164V190H0" fill="#d9ddff"/>
    <g transform="translate(96 5) scale(1.55) rotate(18 50 50)"><Rocket/></g>
    {[['1',74,120],['5',276,72]].map(([n,x,y])=><g transform={'translate('+x+' '+y+')'} key={n}>
      <circle r="28" fill="#ffda60" stroke="#d5771f" strokeWidth="4"/>
      <text y="10" fontSize="29" textAnchor="middle" fill="#784419">${n}</text>
    </g>)}
  </>
  if(game==='mirror-wings')return <g transform="translate(36 8) scale(1.2)">
    <Wings/>
    {[56,184].map(x=><g key={x}><circle cx={x} cy="48" r="14" fill="#8f67d7"/><circle cx={x} cy="90" r="10" fill="#e15776"/></g>)}
  </g>
  return null
}

type Props={game:CameraGame,q:Task,picked:number[],prefs:Preferences,help:boolean,pick:(n:number)=>void}

export function Adventure({game,q,picked,prefs,help,pick}:Props){
  const zh=prefs.lang==='zh',ur=prefs.lang==='ur'
  const won=solved(game,q,picked)
  const n=q.group
  const cell=picked[picked.length-1]??q.values[0]
  const position=(v:number)=>({left:(v%n)*100/n+'%',top:Math.floor(v/n)*100/n+'%'})
  const directions=ur?['اوپر','دائیں','نیچے','بائیں']:zh?['上','右','下','左']:['Up','Right','Down','Left']
  const amount=game==='moon-shop'?total(picked):0
  return <div className={'ar-board adventure'+(won?' complete':'')} style={{'--side':n} as CSSProperties}>
    {game==='bee-pilot'&&<>
      <div className={n===4?'grid-flight':'flight'}>
      {n===4&&<>
        <div className="x-axis" aria-hidden="true"><span>0</span><span>1</span><span>2</span><span>3</span></div>
        <div className="y-axis" aria-hidden="true"><span>3</span><span>2</span><span>1</span><span>0</span></div>
      </>}
      <div className="bee-map" role="img" aria-label={n===4?(ur?'مکھی ':zh?'蜜蜂 ':'Bee ')+coordinates(cell,n):ur?'مکھی خانہ '+(cell+1)+'، پھول خانہ '+(q.answer+1):zh?'蜜蜂在第 '+(cell+1)+' 格，花朵在第 '+(q.answer+1)+' 格':'Bee on square '+(cell+1)+', flower on square '+(q.answer+1)}>
        {Array.from({length:n*n},(_,i)=><span key={i} className={i!==cell&&(i===q.values[0]||picked.includes(i))?'visited':''}/>)}
        {(n<4||help||won)&&<svg viewBox="0 0 100 100" style={position(q.answer)}><Flower/></svg>}
        <svg viewBox="0 0 100 100" style={position(cell)}><Bee/></svg>
      </div>
      </div>
      <div className="ar-controls">
        {[ArrowUp,ArrowRight,ArrowDown,ArrowLeft].map((Icon,i)=><button key={i} data-suggested={help&&beeStep(q,picked).direction===i||undefined} aria-label={directions[i]} disabled={won} data-play="" onClick={()=>pick(i)}><Icon/></button>)}
      </div>
    </>}
    {game==='moon-shop'&&<>
      <div className="fuel">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          {won&&<path className="exhaust" fill="#ffb74e" d="M37 85 Q33 108 50 128 Q68 108 63 85Z"/>}
          <Rocket/>
        </svg>
        <div className="fuel-track"><div style={{width:100*amount/q.answer+'%'}}/></div>
        <output>{won?'$'+amount: '$'+q.answer+' − $'+amount+' = $'+(q.answer-amount)}</output>
      </div>
      <div className="ar-controls">
        {q.values.map(v=><button data-play="" disabled={won} data-suggested={help&&nextCoin(q,picked)===v||undefined} key={v} onClick={()=>pick(v)}>${v}</button>)}
      </div>
    </>}

  </div>
}
