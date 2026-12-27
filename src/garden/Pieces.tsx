export function Face({x=0,y=0,scale=1}:{x?:number,y?:number,scale?:number}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} stroke="none" fill="#382942">
    {[-1,1].map(dir=><g key={dir}>
      <ellipse cx={dir*23} cy="7" rx="6" ry="3.8" fill="#ff847e"/>
      <ellipse cx={dir*15} cy="-1" rx="3.8" ry="5.3"/>
      <circle cx={dir*15-1} cy="-3" r="1.45" fill="#fff"/>
    </g>)}
    <path d="M-5 5 Q0 12 5 5" fill="none" stroke="#382942" strokeWidth="3" strokeLinecap="round"/>
  </g>
}

const paths=[
  'M50 6a44 44 0 1 0 .01 0Z',
  'M18 9H82Q91 9 91 18V82Q91 91 82 91H18Q9 91 9 82V18Q9 9 18 9Z',
  'M44 11Q50 1 56 11L96 81Q101 91 90 91H10Q-1 91 4 81Z',
  'M46 7Q50 0 54 7L66 32L93 36Q101 37 95 44L75 63L80 90Q81 97 73 94L50 81L27 94Q19 97 20 90L25 63L5 44Q-1 37 7 36L34 32Z',
  'M50 91C37 80 4 56 4 32C4 5 37 1 50 22C63 1 96 5 96 32C96 56 63 80 50 91Z',
]
const paints=[['#ff7d83','#cc4559'],['#54bffc','#2f76cd'],['#ffcf3a','#e19023'],['#ae8aff','#8053cb'],['#ff88b8','#db487c']]

export function Shape({n,outline=false,face=false}:{n:number,outline?:boolean,face?:boolean}) {
  const [fill,shade]=paints[n]
  return <g strokeLinejoin="round">
    {!outline && <path d={paths[n]} transform="translate(0 4)" fill={shade} stroke={shade} strokeWidth="4"/>}
    <path d={paths[n]} stroke={outline?'#384568':shade} fill={outline?'#dee4f5':fill} strokeWidth="4" strokeDasharray={outline?'6 4':undefined}/>
    {!outline && <path d={['M18 46Q22 23 44 18','M19 38V20H41','M30 59L45 32','M38 44L48 28','M15 35Q15 21 28 21'][n]} stroke="#fff" opacity=".55" strokeWidth="6" strokeLinecap="round" fill="none"/>}
    {face && <Face x={50} y={n===2?65:n===3?53:51} scale={n===3?.78:1}/>}
  </g>
}

export function Berry() {
  return <g strokeWidth="3" strokeLinejoin="round">
    <path d="M0 -13C-40 -26 -24 18 -4 29Q0 31 4 29C25 17 40 -26 0 -13Z" fill="#ff5c63" stroke="#b93140"/>
    <path d="M-18 -13L-10 -21L-3 -19L1 -27L7 -19L17 -20L13 -14L19 -7L4 -11L-2 -4L-6 -12L-20 -9Z" fill="#71c55b" stroke="#358c52"/>
    <g fill="#ffea93">{[[-13,0],[0,4],[13,0],[-8,11],[7,11],[0,19]].map(([x,y])=><ellipse key={x+'_'+y} cx={x} cy={y} rx="1.9" ry="2.7"/>)}</g>
  </g>
}

export function Clock({value,help=false}:{value:number,help?:boolean}) {
  return <g transform="translate(110 110)">
    <circle r="104" fill="#20aaac" stroke="#217989" strokeWidth="6"/>
    <circle cy="-3" r="92" fill="#fffdf3" stroke="#217989" strokeWidth="4"/>
    {Array.from({length:12},(_,i)=>{
      const angle=i*Math.PI/6
      const x=Math.sin(angle)*74, y=-Math.cos(angle)*74-2
      return <g key={i}>
        {help && (i===Math.floor(value/2)||i===(value%2?6:0)) && <circle cx={x} cy={y} r="15" fill="#ffe28a"/>}
        <text x={x} y={y+7} textAnchor="middle" fill="#293752" fontSize="21" fontWeight="bold">{i||12}</text>
      </g>
    })}
    <g strokeLinecap="round">
      <path d="M0 0V-43" stroke="#283755" strokeWidth="10" transform={`rotate(${value*15})`}/>
      <path d="M0 0V-58" stroke="#e04c46" strokeWidth="6" transform={`rotate(${value%2*180})`}/>
    </g>
    <circle r="8" fill="#263859"/><circle r="3" fill="white"/>
  </g>
}

export function Engine() {
  return <g stroke="#33496b" strokeWidth="4" strokeLinejoin="round">
    <path d="M11 93L1 114H39V93Z" fill="#ff7661"/>
    <path d="M29 55L24 25H54L49 55" fill="#344d72"/>
    <rect x="19" y="18" width="40" height="13" rx="5" fill="#ff7658"/>
    <rect x="74" y="17" width="56" height="79" rx="6" fill="#ffbe3e"/>
    <rect x="66" y="5" width="72" height="17" rx="8" fill="#fe6a5a"/>
    <rect x="85" y="30" width="33" height="32" rx="7" fill="#ddf7ff"/>
    <path d="M92 51L104 38" stroke="white" strokeWidth="5" strokeLinecap="round"/>
    <rect x="12" y="48" width="83" height="44" rx="16" fill="#40b6f7"/>
    <path d="M26 56H74" stroke="#92e7ff" strokeWidth="6" strokeLinecap="round"/>
    <rect x="8" y="88" width="128" height="14" rx="6" fill="#ef6654"/>
    <Face x={52} y={69} scale={.92}/>
    {[32,72,112].map(x=><g key={x}><circle cx={x} cy="105" r="16" fill="#425675"/><circle cx={x} cy="105" r="7" fill="#fff3c5" stroke="none"/></g>)}
  </g>
}

export function Carriage({color}:{color:string}) {
  return <g stroke="#38435c" strokeWidth="3.5">
    <rect x="3" y="36" width="94" height="45" rx="11" fill={color}/>
    <rect x="1" y="32" width="98" height="11" rx="5" fill={color}/>
    <path d="M13 51H86" stroke="white" opacity=".45" strokeLinecap="round"/>
    {[23,76].map(x=><g key={x}><circle cx={x} cy="83" r="12" fill="#405574"/><circle cx={x} cy="83" r="5" stroke="none" fill="#fff4c5"/></g>)}
  </g>
}
