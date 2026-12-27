import { ArrowLeft, ArrowRight, ChevronDown, Globe2, Play, Settings, Video, Volume2, VolumeX } from 'lucide-react'
import { useState, type CSSProperties, type ReactNode } from 'react'
import { worlds, words, swatches, type World } from './activities'
import { Cover, StarBuddy } from './Covers'
import { labels, type Preferences } from './rounds'

export function Scenery() {
  return <div className="scenery" aria-hidden="true">
    <svg className="clouds" viewBox="0 0 1440 360" preserveAspectRatio="none">
      <g fill="white" opacity=".75">
        <path d="M0 143Q43 127 67 160C75 125 146 113 158 170Q211 153 223 201H0Z"/>
        <path d="M1440 175Q1406 162 1386 183C1367 118 1300 137 1294 176Q1250 157 1247 207H1440Z"/>
        <path transform="translate(72 0)" d="M321 78Q324 53 349 60Q369 12 405 58Q444 47 449 78Z"/>
        <path d="M1049 122Q1054 102 1071 107Q1080 73 1107 103Q1137 98 1142 122Z"/>
      </g>
    </svg>
    <svg className="foothills" viewBox="0 0 1440 320" preserveAspectRatio="none">
      <path fill="#cfebbd" d="M0 17Q220 47 390 201Q899 288 1183 111Q1302 38 1440 58V330H0Z"/>
      <path fill="#b9e4ba" d="M0 112Q240 178 481 304L1440 320V113Q1170 135 894 252Q416 214 295 161Z"/>
      <path fill="#e1f3c5" d="M0 202Q260 137 607 232Q931 151 1440 229V330H0Z"/>
    </svg>
    {[false,true].map(side=><svg key={String(side)} viewBox="0 0 310 175" className={'sprigs '+(side?'mirror':'')}>
      <path fill="#87c995" d="M-10 176V57Q57 25 72 106Q123 77 156 145Q221 125 236 185Z"/>
      <path fill="#6eb989" d="M-10 176V115Q32 98 44 149Q99 127 105 175Z"/>
      <path d="M48 134Q49 105 37 98M127 178Q142 142 170 141M88 150Q94 114 111 104" stroke="#469773" strokeWidth="6" strokeLinecap="round" fill="none"/>
      {[[47,96,1],[113,109,.67],[192,147,.76],[271,160,.42]].map(([x,y,z],i)=>
        <g transform={`translate(${x} ${y}) scale(${z})`} key={x}>
          {[0,72,144,216,288].map(a=><ellipse key={a} transform={`rotate(${a})`} cy="-14" rx="10" ry="14" fill={i===1?'#ffabb2':'#fffef6'}/>)}
          <circle r="9" fill="#ffc53d"/>
        </g>)}
    </svg>)}
  </div>
}

type HomeProps={
  prefs:Preferences
  cards?: {id:string, name:string, accent:string, art:ReactNode, play:()=>void}[]
  onOpen:(game:World)=>void
  settings:()=>void
  sound:()=>void
  language:()=>void
}
export function Home({prefs,onOpen,settings,sound,language,cards}:HomeProps) {
  const t=labels[prefs.lang],w=words[prefs.lang]
  const [second,setSecond]=useState(false)
  const list = cards ?? worlds.map(id=>({
    id:id==='garden'?'bunny-card':id, name:w[id], accent:swatches[id], art:<Cover world={id}/>, play:()=>onOpen(id),
  }))
  const games=prefs.simple?list.slice(second?3:0,second?6:3):list
  return <div className={cards?"hub camera-hub":"hub"}>
    <Scenery/>
    <header className="hub-bar">
      <div className="wordmark" aria-label="Math Buddy"><StarBuddy/><span>Math <b>Buddy</b></span></div>
      <div className="tools">
        <button className="language" aria-label={w.language} onClick={language}><Globe2/><span>{prefs.lang==='zh'?'繁中':'English'}</span><ChevronDown/></button>
        <button className="round-btn" aria-label={t.sound} aria-pressed={prefs.sound} onClick={sound}>{prefs.sound?<Volume2/>:<VolumeX/>}</button>
        <button className="round-btn" aria-label={t.settings} onClick={settings}><Settings/></button>
      </div>
    </header>
    <div className="hub-body">
      <h1>{cards?w.classic:t.games}</h1>
      <div className={prefs.simple?"game-grid simple-games":"game-grid"}>
        {games.map(({id, name, accent, art, play})=><button key={id} className={'world '+id} onClick={play} style={{'--accent':accent} as CSSProperties}>
          <span className="scene">{art}</span>
          <span className="world-name">{name}<i><Play fill="currentColor"/></i></span>
        </button>)}
      </div>
      <nav>
        {prefs.simple && <button className="page-game" onClick={()=>setSecond(!second)}>
          {second?<><ArrowLeft/>{w.previous}</>:<>{w.moreGames}<ArrowRight/></>}
        </button>}
        {cards?<a className="camera-link" href="?"><ArrowLeft/>Math Buddy</a>
          :<a className="camera-link" href="?camera"><Video/>{w.classic}</a>}
      </nav>
    </div>
  </div>
}
