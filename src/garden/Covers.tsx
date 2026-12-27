import { Berry, Carriage, Engine, Face, Shape } from './Pieces'
import type { World } from './activities'
import carrot from './carrot.svg'


export function StarBuddy() {
  return <svg viewBox="0 0 108 108" aria-hidden="true">
    <g transform="translate(4 4) rotate(-9 50 50)" strokeLinejoin="round">
      <path d="M40 12Q50 -5 60 12L70 31L90 34Q110 37 96 52L81 67L84 87Q86 105 69 97L50 87L31 97Q14 105 16 87L19 67L4 52Q-10 37 10 34L30 31Z" fill="#ffb32a" stroke="#ffac27" strokeWidth="4"/>
      <path d="M40 10Q50 -6 60 10L70 29L90 32Q106 35 94 47L78 62L81 82Q83 99 68 91L50 81L32 91Q17 99 19 82L22 62L6 47Q-6 35 10 32L30 29Z" fill="#ffda46"/>
      <path d="M40 29L48 15" stroke="#fff3a5" strokeWidth="7" strokeLinecap="round"/>
      <Face x={50} y={54} scale={1.14}/>
    </g>
  </svg>
}

function Spark({x,y,r=10}:{x:number,y:number,r?:number}) {
  return <path transform={`translate(${x} ${y}) scale(${r/10})`} fill="#fffdf1" d="M0 -13Q1 -1 11 0Q1 2 0 13Q-2 2 -11 0Q-1 -2 0 -13"/>
}

function Cloud({x,y,s=1}:{x:number,y:number,s?:number}) {
  return <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 0C-26 -1 -19 -28 0 -26C4 -55 45 -55 49 -26C73 -35 86 -1 68 0Z" fill="#fff" opacity=".82"/>
}

function GardenCover() {
  return <>
    <Cloud x={26} y={52} s={.72}/><Cloud x={277} y={66} s={.88}/>
    <path fill="#8bd968" d="M0 104Q65 58 163 114Q283 58 360 103V185H0Z"/>
    <path fill="#b7e978" d="M0 129Q166 86 360 120V185H0Z"/>
    <g transform="translate(156 97) scale(.965) rotate(-6)" stroke="#6a453a" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
      <path fill="#fffdf2" d="M-42 -14C-97 -87 -45 -108 -18 -28L7 -29C17 -122 76 -94 31 -13C93 34 52 69 -5 66C-75 63 -88 29 -42 -14Z"/>
      <path fill="#ffb6b0" stroke="none" d="M-45 -22Q-75 -75 -55 -69Q-45 -66 -28 -27M16 -28Q27 -87 40 -72Q48 -61 28 -24"/>
      <Face x={-11} y={18} scale={1.76}/>
      <g transform="translate(-51 -17)">
        {[0,72,144,216,288].map(a=><ellipse key={a} cy="-10" ry="8" rx="6" transform={`rotate(${a})`} fill="#ffbd44" strokeWidth="2"/>)}
        <circle r="6" fill="#fff1a3" strokeWidth="2"/>
      </g>
      <path d="M-44 56Q-62 83 -59 106H53L42 47Q-4 76 -44 56" fill="#fff8ec"/>
      <image href={carrot} transform="translate(65 18) rotate(30)" x="-57" y="-86" width="114" height="157"/>
      <path fill="#fffdf2" d="M66 30C91 12 94 58 62 56C48 54 46 42 66 30ZM-7 63C-30 51 -27 80 -9 84C12 92 13 72 -7 63Z"/>
    </g>
    {[-3,363].map(x=><g key={x} transform={`translate(${x} 175) scale(${x>0?-1:1} 1)`}>
      <path fill="#52b660" d="M-15 15V-36Q3 -51 17 -22Q33 -50 50 -9Q78 -21 79 14Z"/>
      <path fill="#76ce60" d="M0 10V-24Q18 -30 25 -10Q41 -24 57 10Z"/>
    </g>)}
    {[[52,138],[309,150],[79,161]].map(([x,y],i)=><g key={i} transform={`translate(${x} ${y}) scale(${i===2?.6:1})`}>
      {[0,72,144,216,288].map(a=><ellipse key={a} ry="6" rx="4.5" cy="-8" transform={`rotate(${a})`} fill="white"/>)}
      <circle r="5" fill="#ffac26"/>
    </g>)}
  </>
}

function TrainCover() {
  return <>
    <Cloud x={165} y={44} s={.65}/><Cloud x={290} y={60} s={.75}/>
    <path d="M-10 105Q55 64 165 117Q298 56 380 96V190H0Z" fill="#9cda8a"/>
    <path d="M0 128Q152 79 360 137V189H0Z" fill="#83c975"/>
    <g transform="rotate(-3 180 100)">
      <path d="M-15 152H381" stroke="#875844" strokeWidth="8"/>
      <path d="M-15 161H381" stroke="#966548" strokeWidth="15" strokeDasharray="14 12"/>
      <path d="M120 118H330" stroke="#344867" strokeWidth="8"/>
      <g transform="translate(24 36) scale(.94)"><Engine/></g>
      <g transform="translate(161 59) scale(.95)"><g transform="translate(13 -26) scale(.72)"><Shape n={0}/></g><Carriage color="#ffcc45"/></g>
      <g transform="translate(264 59) scale(.95)"><g transform="translate(12 -36) scale(.75)"><Shape n={2}/></g><Carriage color="#fb7a80"/></g>
      <g fill="#fff"><circle cx="62" cy="39" r="7"/><circle cx="75" cy="25" r="11"/><circle cx="97" cy="18" r="13"/></g>
    </g>
  </>
}

function CompareCover() {
  return <>
    <ellipse cx="180" cy="163" rx="114" ry="9" fill="#ed9947" opacity=".37"/>
    <g stroke="#754438" strokeWidth="4" strokeLinejoin="round">
      <path fill="#47c7c0" d="M139 151L169 41H191L221 151Z"/>
      <rect x="126" y="142" width="108" height="19" rx="9" fill="#2fa5a6"/>
      <path d="M65 36L295 69" strokeWidth="15" strokeLinecap="round"/>
      <path d="M65 36L295 69" stroke="#ffc448" strokeWidth="8" strokeLinecap="round"/>
      <circle cx="180" cy="52" r="16" fill="#ffd457"/><circle cx="180" cy="52" r="5" fill="#754438" stroke="none"/>
      {[[68,37],[290,69]].map(([x,y],i)=><g key={i} transform={`translate(${x} ${y})`}>
        <path d="M-47 57L0 0L47 57" strokeWidth="3" fill="none"/>
        {i===0?<g transform="translate(0 38) scale(.81)"><Berry/></g>: [[-20,42],[20,42],[0,16]].map(([a,b])=><g key={a} transform={`translate(${a} ${b}) scale(.75)`}><Berry/></g>)}
        <path d="M-51 54H51Q42 88 0 88Q-42 88 -51 54Z" fill="#ffac41"/>
        <path d="M-39 62H38" stroke="#ffe496" strokeWidth="5" strokeLinecap="round"/>
      </g>)}
    </g>
    <Face x={180} y={111} scale={.85}/>
    <Spark x={124} y={69}/><Spark x={228} y={109} r={7}/>
  </>
}

function PizzaCover() {
  return <>
    <g transform="translate(180 95) rotate(11)" stroke="#994620" strokeWidth="4" strokeLinejoin="round">
      <path d="M-84 -47Q-10 -101 82 -47L12 66Q3 79 -8 66Z" fill="#ee9637"/>
      <path d="M-82 -53Q-4 -101 79 -52L65 -33L63 -5Q61 6 55 0L52 -13L10 56Q2 69 -6 57L-47 2L-49 17Q-54 27 -60 18L-62 -18Z" fill="#ffdb52"/>
      <path d="M-89 -62Q-7 -111 87 -63C102 -53 87 -28 74 -36Q0 -74 -78 -35Q-98 -26 -89 -62Z" fill="#faac48"/>
      <path d="M-79 -56Q-19 -92 61 -64" stroke="#ffda83" fill="none" strokeLinecap="round" strokeWidth="7"/>
      {[[39,-25],[-52,-23],[3,36],[-8,-39]].map(([x,y])=><g key={x}><circle cx={x} cy={y} r="11" fill="#fb6244" stroke="#d14731" strokeWidth="2.5"/><circle cx={x-3} cy={y-4} r="3" fill="#ff9a78" stroke="none"/></g>)}
      <Face y={1} scale={1.22}/>
    </g>
    <Spark x={67} y={103} r={14}/><Spark x={294} y={52}/><Spark x={235} y={142} r={7}/>
    <g fill="#58bb66" stroke="#309552" strokeWidth="3">
      <path d="M83 130Q85 103 120 122Q109 143 83 130Z"/><path d="M261 114Q250 91 281 85Q281 112 261 114Z"/>
    </g>
  </>
}

function ClockCover() {
  return <>
    <Cloud x={1} y={138} s={.9}/><Cloud x={268} y={131} s={1.2}/>
    <g transform="rotate(6 180 90)" stroke="#32516b" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M140 130L118 158M216 130L241 158M180 38V16M172 15H188M131 48L112 29M227 46L243 29" fill="none" strokeWidth="9"/>
      <path d="M93 54C78 22 122 -6 147 17ZM215 17C241 -6 285 22 267 54Z" fill="#ff9278"/>
      <circle cx="180" cy="92" r="69" fill="#32c1bc"/>
      <circle cx="180" cy="92" r="57" fill="#fffcf2"/>
      <g strokeWidth="3">{Array.from({length:12},(_,i)=><path key={i} d="M180 43V48" transform={`rotate(${i*30} 180 92)`}/>)}</g>
      <path d="M180 92L159 76M180 92L201 60" fill="none" strokeWidth="7"/>
      <circle cx="180" cy="92" r="6" fill="#fc7460" strokeWidth="3"/>
      <Face x={180} y={113} scale={1.05}/>
    </g>
    <Spark x={55} y={62}/><Spark x={300} y={93} r={8}/>
  </>
}

export function Cover({world}:{world:World}) {
  return <svg viewBox="0 0 360 180" aria-hidden="true" className="cover">
    {world==='garden' && <GardenCover/>}
    {world==='shapes' && <>
      <Spark x={58} y={46}/><Spark x={293} y={51} r={13}/><Spark x={184} y={147} r={7}/>
      <ellipse cx="180" cy="151" rx="139" ry="10" fill="#7550b3" opacity=".2"/>
      <g transform="translate(117 13) scale(1.23)"><Shape n={2} face/></g>
      <g transform="translate(37 51) rotate(-9 51 51) scale(1.07)"><Shape n={1} face/></g>
      <g transform="translate(211 49) rotate(10 50 50) scale(1.08)"><Shape n={0} face/></g>
    </>}
    {world==='patterns' && <TrainCover/>}
    {world==='compare' && <CompareCover/>}
    {world==='fractions' && <PizzaCover/>}
    {world==='time' && <ClockCover/>}
  </svg>
}
