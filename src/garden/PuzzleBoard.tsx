import { Check } from 'lucide-react'
import { words, timeLabel, type Puzzle, type Problem } from './activities'
import type { Language } from './rounds'
import { Berry, Carriage, Clock, Engine, Shape } from './Pieces'

function Bowl({count}:{count:number}) {
  const positions = [[0],[-32,32],[-63,0,63]]
  const rows = count>6?[0,1,2].map(i=>Math.ceil((count-i)/3)):count<=3?[count]:[Math.ceil(count/2),Math.floor(count/2)]
  return <svg viewBox="0 0 232 190" aria-hidden="true">
    <ellipse cx="116" cy="176" rx="85" ry="9" fill="#eda24a" opacity=".22"/>
    {rows.map((length,row)=>
      (count>6?Array.from({length},(_,i)=>(i-(length-1)/2)*44):positions[length-1]).map(x=>
        <g key={row+'-'+x} transform={'translate('+(116+x)+' '+(count>6?107-row*42:98-row*58)+') scale('+(count>6 ? .7 : 1)+')'}><Berry/></g>))}
    <path d="M14 123H218Q196 179 116 179Q36 179 14 123" fill="#6cd4d3" stroke="#217689" strokeWidth="5"/>
    <rect x="8" y="117" width="216" height="17" rx="8" stroke="#217689" strokeWidth="5" fill="#adf5e9"/>
    <path d="M55 147Q77 161 100 160" stroke="#c4ffed" fill="none" strokeWidth="7" strokeLinecap="round"/>
  </svg>
}

function Train({q,won,help}:{q:Problem,won:boolean,help:boolean}) {
  const length=q.sequence.length+1
  return <svg viewBox={`0 0 ${139+length*103} 162`} className="puzzle-train" aria-hidden="true">
    <path d="M0 144H980" stroke="#845340" strokeWidth="7"/>
    <path d="M51 112H920" stroke="#3c4657" strokeWidth="11"/>
    <g transform="translate(1 39) scale(.85)"><Engine/></g>
    {[...q.sequence,q.answer].map((n,i)=><g key={i} transform={`translate(${128+103*i} 49)`}>
      {won||i<q.sequence.length
        ? <g transform="translate(13 -45) scale(.74)"><Shape n={n}/></g>
        : <text x="50" y="19" textAnchor="middle" fontSize="79" fill="#2b3856">?</text>}
      <Carriage color={i===length-1&&won?'#78df9d':'#ffce66'}/>
    </g>)}
    {help && [0,1].map(i=><rect key={i} x={128+i*q.period*103} y="153" width={q.period*103-10} height="8" rx="4" fill="#1c5ba3"/>)}
  </svg>
}

const wedgePoint=(angle:number,r:number)=>[50+Math.sin(angle)*r,50-Math.cos(angle)*r]
function Pizza({q,picked,onPick,won,lang,guided}:Pick<BoardProps,'q'|'picked'|'onPick'|'won'|'lang'|'guided'>) {
  const arc=2*Math.PI/q.parts
  return <div className="pie">
    {q.options.map(i=>{
      const angle=(i+.5)*arc
      const edges=[0,.5,1].map(k=>wedgePoint((i+k)*arc,90).map(x=>x+'%').join(' '))
      const selected=picked.includes(i)
      const [x,y]=wedgePoint(angle,27)
      return <button key={i} aria-label={lang==='ur'?'ٹکڑا '+(i+1):lang==='en'?'Slice '+(i+1):'第 '+(i+1)+' 塊'} data-dwell=""
        disabled={won} aria-pressed={selected} className="wedge" onClick={()=>onPick(i)}
        style={{clipPath:'polygon(50% 50%, '+edges.join(',')+')'}}>
        {[.24,.76].map(f=>{
          const [a,b]=wedgePoint((i+f)*arc,33)
          return <span className="tomato" key={f} style={{left:a+'%',top:b+'%'}}/>
        })}
        <span data-suggested={guided&&q.options.find(n=>!picked.includes(n))===i||undefined} className="slice-mark" style={{left:x+'%',top:y+'%'}}>{selected&&<Check/>}</span>
      </button>
    })}
    {q.options.map(i=><span key={i} className="cut" style={{transform:'rotate('+i*360/q.parts+'deg)'}}/>)}
  </div>
}

interface BoardProps {
  game:Puzzle
  q:Problem
  picked:number[]
  helped:boolean
  guided:boolean
  won:boolean
  lang:Language
  onPick:(value:number)=>void
}

export function PuzzleBoard(props:BoardProps) {
  const {game,q,picked,helped,won,lang,onPick}=props
  const w=words[lang]
  const showHint=helped||won
  const name=(n:number,i:number)=> {
    if(game==='time') return timeLabel(n)
    if(game==='compare') return (i===0?w.left:w.right)+', '+n+' '+w.fruit
    return w.shapesList[n]
  }
  const sequence=q.sequence.map(n=>w.shapesList[n]).join(', ')
  const hour=Math.floor(q.answer/60)||12
  const hourHint=lang==='ur'?'گھنٹہ '+hour+'، بڑی سوئی ':lang==='zh'?'小時是 '+hour+'，長針指著 ':'Hour '+hour+', long hand at '
  return <div className={'lesson-board lesson-'+game}>
    {game==='shapes' && (!q.hard||showHint) && <svg viewBox="-3 -3 106 110" className="shape-goal" role="img" aria-label={w.shapesList[q.answer]}>
      <Shape n={q.answer} outline={!won} face={won}/>
    </svg>}
    {game==='patterns' && <div className="train-row" role="img" aria-label={sequence+(won?', '+w.shapesList[q.answer]:', ?')}>
      <Train q={q} help={showHint} won={won}/>
    </div>}
    {game==='time' && <svg viewBox="0 0 220 220" className="lesson-clock" role="img" aria-label={hourHint+(q.answer%60/5||12)}>
      <Clock value={q.answer} help={showHint}/>
    </svg>}
    {game==='fractions'?<>
      <Pizza {...props}/>
      <div role="status" className="fraction-count">{picked.length} / {q.parts}{q.hard&&' = '+Math.round(picked.length*100/q.parts)+'%'}</div>
    </>:<div className="answers">
      {q.options.map((n,i)=>{
        const yes=won && n===q.answer
        return <button key={n} data-dwell="" data-suggested={props.guided&&n===q.answer||undefined} className={'answer'+(yes?' is-correct':'')} aria-label={name(n,i)} disabled={won} onClick={()=>onPick(n)}>
          {game==='compare'?<><Bowl count={n}/>{showHint&&<span className="bowl-count">{n}</span>}</>
            :game==='time'?timeLabel(n):<svg viewBox="-3 -3 106 110" aria-hidden="true"><Shape n={n} face={yes}/></svg>}
          {yes&&<i className="tick"><Check/></i>}
        </button>
      })}
    </div>}
  </div>
}
