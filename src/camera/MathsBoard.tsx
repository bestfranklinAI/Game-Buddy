import type { CSSProperties } from 'react'
import type { CameraGame } from './tasks'
import { building, finished, type Model } from './maths'
import type { Preferences } from '../garden/rounds'
import { Face } from '../garden/Pieces'
import { Wings } from './Adventure'

function Sub(){
  return <g stroke="#2b5071" strokeWidth="3.5" strokeLinejoin="round">
    <path d="M42 26V7H60V16H51V26" fill="#ff9265"/>
    <path d="M20 44 5 30V65L21 52" fill="#ff795e"/>
    <rect x="16" y="22" width="81" height="51" rx="26" fill="#ffcd43"/>
    <path d="M25 60Q29 66 40 66H70" stroke="#f29229" fill="none" strokeLinecap="round"/>
    <circle cx="66" cy="46" r="19" fill="#baf5ff"/>
    <Face x={66} y={46} scale={.53}/>
    <circle cx="32" cy="45" r="6" fill="#81d9fc"/>
  </g>
}

function Bud({pink=false}:{pink?:boolean}){
  return <g transform="translate(25 25)">
    {[0,60,120,180,240,300].map(a=><ellipse key={a} cy="-12" rx="8" ry="10" fill={pink?'#ff91ae':'#fffef5'} transform={'rotate('+a+')'}/>)}
    <circle r="10" fill="#ffcb38" stroke="#da8418" strokeWidth="1.5"/><Face scale={.32}/>
  </g>
}

function Scales({boxes,extra,weight,value}:{boxes:number,extra:number,weight:number,value:number|null}){
  const difference=weight-extra-boxes*(value??0)
  const tilt=Math.sign(difference)*Math.min(12,4+Math.abs(difference)*2)
  return <g stroke="#36435b" strokeLinejoin="round" strokeWidth="4" textAnchor="middle" fontSize="26">
    <path d="M137 165L173 73H187L223 165Z" fill="#709aad"/>
    <rect x="119" y="155" width="122" height="15" rx="7" fill="#5c7898"/>
    <g className="tilt" style={{transform:'rotate('+tilt+'deg)',transformOrigin:'180px 85px'}}>
      <rect x="56" y="77" width="248" height="16" rx="8" fill="#ffc461"/>
      {[73,287].map((x,i)=><g key={x} className="tilt" style={{transform:'rotate('+(-tilt)+'deg)',transformOrigin:x+'px 85px'}}>
        <path d={'M'+x+' 84v17'} fill="none"/>
        <g transform={'translate('+x+' 99)'}>
          <path d="M-69 0H69Q64 17 43 17H-43Q-64 17-69 0" fill="#e99843"/>
          {i===0?<>
            {Array.from({length:boxes},(_,j)=><g key={j} transform={'translate('+((j-boxes/2)*32-6)+' -37)'}>
              <rect width="32" height="36" rx="6" fill="#a2e1ff"/>
              <text stroke="none" fill="#183855" x="16" y="27">{value??(boxes>1?'x':'?')}</text>
            </g>)}
            <g transform={'translate('+(boxes*16+14)+' -20)'}>
              <circle r="19" fill="#ffdd64"/><text stroke="none" fill="#583809" y="9">{extra}</text>
            </g>
          </>:<>
            <rect x="-34" y="-47" width="68" height="46" rx="12" fill="#ffdd64"/>
            <text stroke="none" fill="#583809" y="-14" fontSize="32">{weight}</text>
          </>}
        </g>
      </g>)}
    </g>
    <g transform="translate(180 85)">
      {[-1,1].map(s=><circle key={s} cx={s*27} cy="-24" r="12" fill="#394762"/>)}
      <ellipse rx="37" ry="32" fill="white"/>
      {[-1,1].map(s=><g key={s}><ellipse cx={s*16} cy="-4" rx="10" ry="12" fill="#36435b"/><circle cx={s*16} cy="-7" r="3.5" fill="white" stroke="none"/></g>)}
      <path d="M-6 10Q0 19 6 10" fill="none" strokeLinecap="round"/>
    </g>
  </g>
}

export function MathsCover({game}:{game:CameraGame}){
  if(game==='panda-scales')return <Scales boxes={1} extra={2} weight={5} value={null}/>
  if(game==='tile-bloom')return <g transform="translate(72 9) scale(1.08)">
    {Array.from({length:12},(_,i)=><g key={i} transform={'translate('+i%4*50+' '+Math.floor(i/4)*50+')'}>
      <rect width="48" height="48" rx="10" fill="#4ba278"/><Bud pink={i>=4&&i<8}/>
    </g>)}
  </g>
  if(game==='reef-rescue')return <>
    <path d="M0 159Q115 107 216 147T360 140V180H0" fill="#f8d288"/>
    {[36,70,295,316].map((x,i)=><circle key={x} cx={x} cy={45+(i*31)%50} r={i%2?7:13} fill="#c4fbff" stroke="#fff" strokeWidth="3"/>)}
    <g transform="translate(64 -6) scale(2.17)"><Sub/></g>
  </>
  return null
}

type Props={model:Model,picked:number[],prefs:Preferences,help:boolean,trial:number|null,pick:(value:number)=>void}

export function MathsBoard({model:m,picked,prefs,help,trial,pick}:Props){
  const zh=prefs.lang==='zh'
  const won=finished(m,picked)
  const copying=building(m,picked)
  const value=won?m.answer:trial
  const buttons=<div className="ar-controls math-choices">
    {m.choices.map(v=><button key={v} data-play="" aria-pressed={value===v} onClick={()=>pick(v)} disabled={won}>{v<0?'−'+Math.abs(v):v}</button>)}
  </div>
  const style={'--side':m.kind==='mirror'&&m.slots===6?3:2} as CSSProperties
  return <div className={'ar-board adventure maths'+(won?' complete':'')+(copying?' copying':'')} style={style}>
    {m.kind==='mirror'&&<div className="wings">
      <svg preserveAspectRatio="none" viewBox="0 0 240 136" aria-hidden="true"><Wings/></svg>
      {[false,true].map(right=><div className="spots" key={String(right)}>
        {Array.from({length:m.slots},(_,v)=>{
          const left=m.spots.includes(v)
          const lit=right?left&&(!copying||picked.includes(v)):left
          const glow=right&&help&&v===m.spots.find(j=>!picked.includes(j))
          const name=prefs.lang==='ur'?'مقام '+(v+1):zh?'位置 '+(v+1):'Spot '+(v+1)
          return right&&copying?<button data-play="" aria-label={name} key={v} disabled={lit}
            className={lit?'lit':glow?'glow':''} onClick={()=>pick(v)}/>:
            <span key={v} className={lit?'lit':''} role={lit?'img':undefined} aria-label={lit?name:undefined}/>
        })}
      </div>)}
    </div>}
    {m.kind==='balance'&&<div className="scale-stage">
      <svg viewBox="0 0 360 180" aria-hidden="true"><Scales {...m} value={value}/></svg>
      <output aria-live="polite">{value===null?(m.boxes>1?'x = ?':m.extra+' < '+m.weight):m.boxes*value+m.extra+(won?' = ':value>m.answer?' > ':' < ')+m.weight}</output>
    </div>}
    {m.kind==='tiles'&&<div className="plot">
      <div className="flower-grid" style={{'--cols':m.columns,'--rows':Math.max(...m.choices)} as CSSProperties}>
        {Array.from({length:Math.max(...m.choices)*m.columns},(_,i)=>{
          const row=Math.floor(i/m.columns)
          return <span key={i} className={row<(value??1)?'planted':''}>
            {help&&(i+1)%m.columns===0?<b>{i+1}</b>:row<(value??1)&&<svg viewBox="0 0 50 50" aria-hidden="true"><Bud pink={row%2===1}/></svg>}
          </span>
        })}
      </div>
      <output aria-live="polite">{m.operation==='+'?m.columns*(value??1):(value??1)+' × '+m.columns+' = '+m.columns*(value??1)}</output>
    </div>}
    {m.kind==='dive'&&<div className="sea">
      <svg viewBox="0 0 500 160" aria-hidden="true">
        <path d="M0 153H500" stroke="#fff" strokeWidth="5"/>
        {m.choices.map((n,i)=><path key={n} d={'M'+(i*100+50)+' 141v19'} stroke="#fff" strokeWidth="6"/>)}
        {(won||help)&&Array.from({length:Math.abs(m.jump)},(_,j)=>{
          const x=(m.start-m.choices[0]+Math.sign(m.jump)*j)*100+50
          const delta=Math.sign(m.jump)*100
          return <path key={j} d={'M'+x+' 147 q'+delta/2+' -75 '+delta+' 0'} fill="none" stroke="#ffed90" strokeWidth="6" strokeLinecap="round"/>
        })}
        {won&&<g transform={'translate('+((m.answer-m.choices[0])*100+(m.jump>0?3:97))+' 36)'}>
          <g className="sea-star">
            <path d="M0 -24 8 -9 25 -8 13 5 15 23 0 15 -15 23 -13 5 -25 -8 -8 -9Z" fill="#ff956e" stroke="#fff" strokeWidth="4" strokeLinejoin="round"/>
            <Face scale={.47}/>
          </g>
        </g>}
        <g className="sub" style={{transform:'translateX('+((won?m.answer:m.start)-m.choices[0])*100+'px)'}}>
          <g transform={m.jump<0?'translate(100 22) scale(-1 1)':'translate(0 22)'}><Sub/></g>
          <path d="M40 108h20l-10 15Z" fill="#fff"/>
        </g>
      </svg>
      {buttons}
    </div>}
    {!copying&&m.kind!=='dive'&&buttons}
  </div>
}

