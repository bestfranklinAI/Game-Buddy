import { MathsCover } from './MathsBoard'
import { AdventureCover } from './Adventure'
import type { CameraGame } from './tasks'
import { Face, Shape, Berry } from '../garden/Pieces'

export function Apple() {
  return <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M50 32Q51 17 43 7" stroke="#744334" strokeWidth="7" fill="none"/>
    <path d="M51 23Q54 2 79 6Q76 25 51 23Z" fill="#91dc55" stroke="#348b51" strokeWidth="3"/>
    <path d="M50 30C7 9 -5 65 26 91Q34 98 50 93Q66 98 74 91C105 65 93 9 50 30Z" stroke="#bd3542" strokeWidth="4" fill="#ff6766"/>
    <path d="M13 53Q31 106 87 57C85 79 71 99 50 91Q17 99 13 53" fill="#ec414e"/>
    <path d="M22 48Q25 38 34 37" stroke="#ffd5c8" strokeWidth="6" fill="none"/>
    <Face x={50} y={60} scale={.95}/>
  </g>
}

export function Basket() {
  return <g stroke="#a5572d" strokeLinejoin="round" strokeWidth="4">
    <path d="M10 41Q12 25 80 25T150 41" fill="#ae572d"/>
    <path d="M25 45C33 -8 127 -8 135 45" strokeWidth="10" fill="none"/>
    <path d="M25 44C33 -9 127 -9 135 44" stroke="#ffba4c" strokeWidth="4" fill="none"/>
    <path d="M10 41L20 85Q21 96 35 96H125Q139 96 140 85L150 41Z" fill="#ffb849"/>
    <path d="M25 82H135M37 57L42 90M123 57L118 90" stroke="#e58b32" fill="none" strokeWidth="7"/>
    <rect x="4" y="35" width="152" height="18" rx="9" fill="#ffdc76"/>
    <Face x={80} y={72} scale={1.15}/>
  </g>
}

export function Drop({label}:{label:string}) {
  return <g>
    <path d="M50 4Q90 43 90 61A40 36 0 1 1 10 61Q10 43 50 4Z" stroke="#237cc8" strokeWidth="4" fill="#65caff"/>
    <path d="M21 56Q23 48 30 41" stroke="#e2fbff" strokeWidth="7" strokeLinecap="round"/>
    <text x="50" y="78" textAnchor="middle" fontSize={label.length>1?40:51} fill="#133862">{label}</text>
  </g>
}

export function Bubble({item}:{item:number}) {
  return <g>
    <circle cx="50" cy="50" r="47" fill="#f7ffff" fillOpacity=".91" stroke="#4a99d8" strokeWidth="3"/>
    <path d="M12 54A39 39 0 0 0 86 65" fill="none" stroke="#d8c8ff" strokeWidth="8" strokeLinecap="round"/>
    <path d="M13 38Q17 22 35 15" fill="none" stroke="#9ee9fb" strokeWidth="7" strokeLinecap="round"/>
    <circle cx="44" cy="12" r="4" fill="white"/>
    <g transform="translate(19 18) scale(.62)">
      {item<5?<Shape n={item} face/>:item===5?<Apple/>:item===6?<g transform="translate(50 53) scale(1.52)"><Berry/></g>:
      <g><path d="M13 50L14 12L43 27H57L86 12L87 50Q97 88 50 88Q3 88 13 50Z" fill="#ffb566" stroke="#b36038" strokeLinejoin="round" strokeWidth="5"/><Face x={50} y={56}/></g>}
    </g>
  </g>
}

function Shine({x,y}:{x:number,y:number}) {
  return <path transform={'translate('+x+' '+y+')'} fill="#fff" d="M0 -15Q2 -2 12 0Q2 2 0 15Q-2 2 -12 0Q-2 -2 0 -15"/>
}

export function CameraArt({game}:{game:CameraGame}) {
  return <svg viewBox="0 0 360 180" className="cover" aria-hidden="true">
    <AdventureCover game={game}/>
    <MathsCover game={game}/>
    {game==='star-trails'&&<SkyCover/>}
    {game==='apple-catcher'&&<>
      <path d="M-10 133Q56 93 150 144Q253 100 370 137V200H-10" fill="#9ddd78"/>
      <path d="M-10 148Q123 107 245 151Q315 137 370 129V200H-10" fill="#c2ed8a"/>
      <path d="M0 76Q25 89 37 58Q88 71 91 27Q135 38 141 -8H-5M365 68Q335 89 320 51Q281 59 276 21Q230 40 225 -5H365" fill="#6aca79"/>
      <g transform="translate(23 34) scale(.52)"><Apple/></g><g transform="translate(271 62) scale(.6) rotate(12 50 50)"><Apple/></g>
      <ellipse cx="178" cy="164" rx="76" ry="8" fill="#87c866"/>
      <g transform="translate(111 4) scale(1.37) rotate(-10 50 50)" className="cover-apple"><Apple/></g>
      <path d="M131 149Q180 186 229 149" fill="none" stroke="#b96836" strokeWidth="9" strokeLinecap="round"/>
      <Shine x={93} y={91}/><Shine x={255} y={43}/>
    </>}
    {game==='arithmetic-rain'&&<>
      <path d="M0 39Q22 25 41 43Q61 18 95 42Q120 41 133 65H0M360 50Q332 35 318 47Q277 28 256 71H360" fill="#ebfcff"/>
      <g transform="translate(40 49) scale(.98)"><Drop label="2"/></g>
      <g transform="translate(219 58) scale(1.01)"><Drop label="4"/></g>
      <path d="M143 84C95 87 99 32 142 35C157 -1 213 1 221 38C267 26 268 88 225 84Z" fill="#fff" stroke="#548ec4" strokeWidth="4"/>
      <Face x={182} y={54} scale={1.34}/>
      <g transform="translate(146 91) scale(.82)"><Drop label="3"/></g>
      <Shine x={44} y={149}/><Shine x={306} y={93}/>
    </>}
    {game==='bubble-popper'&&<>
      <g transform="translate(27 56) scale(.96)"><Bubble item={4}/></g>
      <g transform="translate(109 17) scale(1.44)"><Bubble item={3}/></g>
      <g transform="translate(249 74) scale(.82)"><Bubble item={2}/></g>
      <g fill="none" stroke="white" strokeWidth="4"><circle cx="84" cy="32" r="10"/><circle cx="273" cy="46" r="16"/><circle cx="222" cy="163" r="6"/></g>
      <Shine x={126} y={28}/><Shine x={315} y={48}/><Shine x={40} y={152}/>
    </>}
    {game==='air-tracer'&&<>
      <path d="M146 22L72 143H220Z" fill="#fff7ae" stroke="#368c85" strokeWidth="5" strokeDasharray="9 7"/>
      <path d="M146 22L72 143H184" stroke="#298e7d" strokeWidth="10" fill="none" strokeLinejoin="round"/>
      {[[146,22],[72,143],[220,143]].map(([x,y])=><circle key={x} cx={x} cy={y} r="10" fill="#fff" stroke="#26746d" strokeWidth="4"/>)}
      <Face x={146} y={96} scale={1.2}/>
      <g transform="translate(184 142) rotate(41)" stroke="#8f5037" strokeWidth="4" strokeLinejoin="round">
        <path d="M0 0L-20 -35V-127Q-20 -140 -7 -140H7Q20 -140 20 -127V-35Z" fill="#ffde9d"/>
        <path d="M-20 -35V-121H20V-35L9 -41L0 -35L-9 -41Z" fill="#ffbd37"/>
        <path d="M-20 -115V-127Q-20 -140 -7 -140H7Q20 -140 20 -127V-115Z" fill="#ff838a"/>
        <path d="M0 0L-6 -11H6Z" fill="#444"/>
      </g>
      <Shine x={51} y={64}/><Shine x={297} y={123}/>
    </>}
    {game==='counting-basket'&&<>
      <ellipse cx="180" cy="165" rx="109" ry="9" fill="#edab55" opacity=".55"/>
      <g transform="translate(82 46) scale(1.22)"><Basket/></g>
      {[[108,24,-15],[151,3,0],[198,26,13]].map(([x,y,a],i)=><g key={i} transform={'translate('+x+' '+y+') scale(.56) rotate('+a+' 50 50)'}><Apple/></g>)}
      <Shine x={61} y={93}/><Shine x={297} y={70}/>
    </>}
  </svg>
}

export function TrailStar({value,lit=false}:{value?:number,lit?:boolean}) {
  return <g strokeLinejoin="round">
    <path d="M44 9Q50 -1 56 9L68 31L93 35Q104 37 96 46L78 64L82 90Q83 100 73 95L50 83L27 95Q17 100 18 90L22 64L4 46Q-4 37 7 35L32 31Z"
      fill={lit?'#6ff1cd':'#ffdc57'} stroke={lit?'#176c89':'#de7921'} strokeWidth="4"/>
    <path d="M20 80L19 91Q18 96 27 93L50 81L74 94Q81 98 80 90L78 81Q50 63 20 80" fill={lit?'#30c9b0':'#ffb037'}/>
    <path d="M12 42L32 38M44 25L50 14" stroke="#fff8cd" strokeWidth="5" strokeLinecap="round"/>
    {value===undefined?<Face x={50} y={54} scale={1.05}/>:<text x="50" y="70" textAnchor="middle" fill="#293456" fontSize={value<10?46:34}>{value}</text>}
  </g>
}

function SkyCover() {
  return <>
    <path d="M-5 148Q26 116 55 144Q93 116 128 170Q166 157 183 186H-5M365 143Q330 113 303 138Q264 129 250 164Q213 157 200 185H365" fill="#c8ceff"/>
    <path d="M68 93L173 55L287 116" fill="none" stroke="#f1efff" strokeDasharray="6 12" strokeWidth="6" strokeLinecap="round"/>
    <g transform="translate(27 53) scale(.82) rotate(-13 50 50)"><TrailStar value={1}/></g>
    <g transform="translate(110 14) scale(1.38) rotate(7 50 50)"><TrailStar/></g>
    <g transform="translate(245 73) scale(.83) rotate(11 50 50)"><TrailStar value={3}/></g>
    <Shine x={87} y={30}/><Shine x={252} y={40}/><Shine x={135} y={148}/><Shine x={328} y={55}/>
  </>
}
