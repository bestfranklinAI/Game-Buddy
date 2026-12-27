import { memo } from 'react'

function Daisy({ x, y, size, color = '#fffdf2' }: { x: number, y: number, size: number, color?: string }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M0 20 Q-10 5 -21 10 Q-14 24 0 23 Q14 24 18 8 Q6 8 0 20" fill="#499f47"/>
    <path d="M0 20V0" stroke="#499f47" strokeWidth="4"/>
    {[0,72,144,216,288].map(a => <ellipse key={a} transform={`rotate(${a})`} cy="-10" rx="7.7" ry="10" fill={color}/>)}
    <circle r="7.8" fill="#ffad2e"/><circle cy="-2" r="6" fill="#ffd44a"/>
  </g>
}

function Border() {
  return <>
    <path fill="#58b975" d="M-10 404V241Q43 225 59 283C94 268 131 288 135 325Q173 298 199 332Q237 295 275 350Q328 336 357 382Z"/>
    <path fill="#8bd459" d="M-10 390V295Q40 270 69 320Q113 310 125 363Q165 337 190 367Q223 332 253 370Z"/>
    <g className="fence" style={{transformOrigin:"0px 390px"}}><g transform="rotate(-5 0 351)">
      {[308,361].map(y => <rect key={y} x="-5" y={y} width="380" height="24" rx="5" fill="#ffdc93" stroke="#ddaa70" strokeWidth="4"/>)}
      {[0,70,140,210,280,350].map(x => <g key={x} transform={`translate(${x} 0)`}>
        <path d="M0 407V285Q0 279 20 266Q24 262 29 266L46 281V407Z" fill="#ffe5aa" stroke="#d59d61" strokeWidth="4"/>
        <path d="M7 349V288L23 274" fill="none" stroke="#fff2c7" strokeLinecap="round" strokeWidth="6"/>
        <circle cx="24" cy="319" r="4" fill="#d49355"/>
      </g>)}
    </g></g>
    <path d="M-30 477V346Q7 306 51 360Q83 337 117 390Q159 378 179 416Q-2 451 -30 477" fill="#4eaf57"/>
    <path d="M0 431V361Q30 339 53 379Q89 370 104 408Z" fill="#82cc45"/>
    <Daisy x={58} y={385} size={.9}/><Daisy x={103} y={400} size={.65} color="#ff9e9d"/>
    <g className="foreground"><path d="M-20 838V689Q32 664 64 731C114 681 162 749 146 785Q198 747 222 803Q261 772 313 827Z" fill="#4cad4f"/>
    <path d="M-10 839V733Q45 706 67 779Q108 724 149 812Q213 793 234 834Z" fill="#79cd41"/>
    <g stroke="#369550" strokeWidth="5" strokeLinecap="round" fill="none">
      <path d="M39 796Q30 758 9 748M66 810Q73 783 104 775M125 809Q144 779 166 789"/>
    </g>
    <Daisy x={95} y={747} size={1.3}/><Daisy x={38} y={779} size={.8} color="#ffae9c"/>
    <Daisy x={190} y={802} size={.8}/></g>
  </>
}

export const Meadow = memo(function Meadow() {
  return <svg className="meadow" viewBox="0 0 1440 820" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x2="0" y2="1">
        <stop stopColor="#83d9ff"/><stop offset=".48" stopColor="#f2fcda"/>
      </linearGradient>
      <linearGradient id="field" x2="0" y2="1">
        <stop stopColor="#b9ed67"/><stop offset=".65" stopColor="#a6e35b"/><stop offset="1" stopColor="#82cf4b"/>
      </linearGradient>
      <path id="cloud" d="M18 0C-3 0 -6 -31 22 -34C21 -66 67 -76 85 -51C102 -95 175 -80 175 -37C215 -50 231 0 196 0Z"/>
      <g id="tree">
        <path d="M0 0L5 -83" stroke="#8cbb79" strokeWidth="11"/>
        <path d="M-32 -88C-33 -170 28 -169 37 -95Q45 -42 1 -41Q-40 -44 -32 -88" fill="#79cc86"/>
        <path d="M-21 -99Q-18 -125 -7 -130" stroke="#a1df8b" strokeWidth="9" strokeLinecap="round" fill="none"/>
      </g>
    </defs>
    <path fill="url(#sky)" d="M0 0H1440V820H0Z"/>
    <g fill="white" opacity=".87">
      <use href="#cloud" transform="translate(-46 188) scale(1.32)"/>
      <use href="#cloud" transform="translate(300 225) scale(.62)"/>
      <use href="#cloud" transform="translate(1105 160) scale(.77)"/>
      <use href="#cloud" transform="translate(1303 242) scale(1.12)"/>
      <use href="#cloud" transform="translate(894 273) scale(.45)"/>
    </g>
    <path d="M0 248Q122 164 290 286Q428 197 601 304Q715 244 826 295Q1001 144 1164 284Q1299 190 1440 273V454H0Z" fill="#99ddae"/>
    <path d="M0 292Q158 216 318 330Q595 200 911 344Q1240 159 1440 324V439H0Z" fill="#b2e77f"/>
    <g>
      {[[216,333,.77],[254,330,.52],[535,347,.39],[578,348,.5],[1165,329,.65],[1234,317,.97],[1290,321,.73]].map(([x,y,s])=>
        <use key={x} href="#tree" transform={`translate(${x} ${y}) scale(${s})`}/>)}
    </g>
    <path d="M0 339Q229 288 571 346Q896 257 1440 323V496H0Z" fill="#88d66d"/>
    <path d="M0 403Q313 304 788 351T1440 356V820H0Z" fill="url(#field)"/>
    <path d="M0 459Q260 368 530 396T1440 397V435Q970 473 497 437Q152 419 0 505" fill="#cdf475" opacity=".6"/>
    <path d="M0 697Q369 640 641 699T1440 646V768Q1083 824 718 756Q407 678 0 768" fill="#96da50"/>
    {Array.from({length:92},(_,i) => <g key={i} transform={`translate(${(i*497)%1440} ${375+(i*i*53+23*i)%441}) scale(${.43+(i%6)*.14})`}>
      {i%3===0 ? <path fill="#72c44a" d="M-15 -8Q-5 -10 -1 -3Q1 -17 9 -17L6 -3Q11 -8 17 -6L11 2H-8Z"/> :
        <ellipse rx={i%2?8:4} ry="3" fill={i%2?'#d5f582':'#83ce42'}/>}
    </g>)}
    <Border/><g transform="translate(1440 -12) scale(-1 1.03)"><Border/></g>
    <path d="M0 432Q182 393 392 366Q485 356 568 379Q305 386 0 466Z" fill="#b8ec67"/>
    <path d="M1440 430Q1190 360 973 365Q900 354 843 370Q1180 399 1440 476Z" fill="#b8ec67"/>
    <Daisy x={69} y={568} size={1.1}/><Daisy x={107} y={587} size={.65}/>
    <Daisy x={1336} y={655} size={1.1} color="#ffa9b1"/><Daisy x={1378} y={681} size={.72}/>
    <Daisy x={429} y={753} size={.68}/><Daisy x={1097} y={765} size={.75}/>
    <Daisy x={1394} y={470} size={.8}/><Daisy x={262} y={681} size={.77} color="#ffb4bd"/>
  </svg>
})

