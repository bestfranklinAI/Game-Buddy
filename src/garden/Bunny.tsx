import carrot from './carrot.svg'

export function Bunny({ count, happy }: { count: number, happy: boolean }) {
  return <svg viewBox="0 0 360 500" className="bunny" aria-hidden="true">
    <defs>
      <linearGradient id="fur" x2=".15" y2="1">
        <stop stopColor="#fffef5"/><stop offset=".7" stopColor="#fffdf1"/><stop offset="1" stopColor="#f5dfbc"/>
      </linearGradient>
      <linearGradient id="inner" x2="0" y2="1">
        <stop stopColor="#ff9b94"/><stop offset="1" stopColor="#ffd1b3"/>
      </linearGradient>
      <linearGradient id="wicker">
        <stop stopColor="#c67735"/><stop offset=".45" stopColor="#ffbd55"/><stop offset="1" stopColor="#db873b"/>
      </linearGradient>
      <clipPath id="weave"><path d="M38 356Q58 441 74 457Q177 488 286 457Q302 441 322 356Z"/></clipPath>
    </defs>
    <ellipse cx="180" cy="466" rx="165" ry="25" fill="#477827" opacity=".28"/>
    <g stroke="#69432d" strokeWidth="6.5" strokeLinejoin="round" strokeLinecap="round">
      <g fill="url(#fur)">
        <path d="M72 373Q65 309 120 273L252 274Q295 323 290 393Z"/>
        <ellipse cx="61" cy="424" rx="40" ry="49" transform="rotate(-21 61 424)"/>
        <ellipse cx="297" cy="424" rx="40" ry="49" transform="rotate(21 297 424)"/>
        <path fill="url(#inner)" stroke="none" d="M48 428Q26 427 39 397Q53 382 69 410ZM311 428Q333 427 320 397Q306 382 290 410Z"/>
      </g>
      <g className={happy?'jump':''}>
        <g transform="rotate(-5 180 236)">
          <path d="M112 179C70 133 37 43 81 17C124 -6 156 92 157 157M208 163C220 41 277 -13 305 26C341 72 282 153 256 180" fill="url(#fur)"/>
          <path d="M122 163C101 137 70 53 93 48C114 43 132 116 137 157M229 158C240 105 276 29 288 55C301 79 260 144 247 163" fill="url(#inner)" stroke="none"/>
          <path d="M154 127Q141 104 163 117L182 125Q180 101 195 114L209 129C269 137 298 180 301 217C323 263 278 310 185 310C85 313 42 265 62 216Q70 150 154 127Z" fill="url(#fur)"/>
          <path d="M89 190Q103 164 129 158" stroke="#fff" strokeWidth="10" fill="none"/>
          {[104,264].map(x=><g key={x} transform={`translate(${x} 252)`} stroke="none">
            <ellipse rx="25" ry="14" fill="#ffa79d"/>
            <path d="M-8 -3L-12 3M3 -3L-1 3M14 -3L10 3" stroke="#f98383" strokeWidth="3"/>
          </g>)}
          {[131,236].map(x=><g key={x} transform={`translate(${x} 220)`}>
            {happy ? <path d="M-15 6Q0 -17 15 6" strokeWidth="8" fill="none"/> :
              <g stroke="none" className="blink">
                <ellipse rx="15" ry="20" fill="#4b3027"/>
                <ellipse cy="11" rx="10" ry="6" fill="#845034"/>
                <circle cx="-4" cy="-7" r="5.5" fill="white"/><circle cx="6" cy="3" r="2" fill="white"/>
              </g>}
          </g>)}
          <path d="M168 248Q183 240 198 248Q199 272 183 272Q171 272 168 248" fill="#f78081" strokeWidth="4.5"/>
          <path d="M159 240Q164 256 183 240Q199 256 207 240" fill="#fffdef" strokeWidth="5"/>
          <path d="M176 230Q183 226 191 230Q194 233 183 241Q173 235 176 230" fill="#a35b4a" strokeWidth="3"/>
          <g transform="translate(268 146) rotate(22)" strokeWidth="4">
            <path d="M0 -17Q13 -38 19 -17Q44 -17 28 4Q36 26 12 20Q-6 39 -12 16Q-37 15 -21 -5Q-29 -27 0 -17" fill="#ffbc38"/>
            <circle cx="4" cy="1" r="10" fill="#fff2a5"/>
          </g>
        </g>
      </g>
      <path d="M43 354Q59 266 128 333M317 354Q301 266 232 333" strokeWidth="20" fill="none"/>
      <path d="M43 354Q59 266 128 333M317 354Q301 266 232 333" stroke="#e4a04b" strokeWidth="10" fill="none"/>
      <ellipse cx="180" cy="353" rx="152" ry="28" fill="#8f512d"/>
      {Array.from({length:count},(_,i)=><image key={i} href={carrot} width="81" height="114" x={140+(i-(count-1)/2)*34} y={i%2?264:258} transform={`rotate(${(i-(count-1)/2)*11} 180 365)`}/>)}
      <g clipPath="url(#weave)">
        <path d="M31 350H330V480H31Z" fill="url(#wicker)"/>
        {[0,1,2,3,4].map(i=><path key={i} d={`M37 ${358+i*24}q140 41 285 0`} fill="none" stroke="#a75b2b" strokeWidth="5"/>)}
        {Array.from({length:10},(_,i)=><path key={i} d={`M${33+i*33} 355L${70+i*25} 484`} fill="none" stroke="#b36a2b" strokeWidth="5" strokeDasharray="20 30" strokeDashoffset={i%2?25:0}/>)}
      </g>
      <path d="M38 356Q58 441 74 457Q177 488 286 457Q302 441 322 356" fill="none"/>
      <path d="M31 343Q171 379 329 343Q349 344 330 370Q169 406 30 370Q10 348 31 343Z" fill="#ffbb5b"/>
      <path d="M38 352Q176 386 321 352" stroke="#ffdd82" strokeWidth="6" fill="none"/>
      <path d="M52 344C44 304 107 305 107 338C107 374 65 373 52 344ZM253 338C253 305 316 304 308 344C295 373 253 374 253 338Z" fill="url(#fur)"/>
      <path d="M68 351L65 343M81 356L79 347M292 351L295 343M279 356L281 347" stroke="#bc906d" strokeWidth="3"/>
    </g>
  </svg>
}
