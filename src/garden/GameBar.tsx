import { Hand, Home as House, Settings, Star, Volume2, VolumeX } from 'lucide-react'
import { labels, type Language } from './rounds'
import { words } from './activities'

type Props = {
  lang:Language, enabled:boolean, tracking:boolean, title:string,
  stars:number, rounds:number, won:boolean,
  camera:()=>void, sound:()=>void, settings:()=>void, home:()=>void
}

export function GameBar({lang,enabled,tracking,title,stars,rounds,won,camera,sound,settings,home}:Props) {
  const t=labels[lang], w=words[lang]
  const last=stars===rounds
  return (
    <header className="hud">
      <div className="tools">
        <button className="round-btn" data-advance="" title={w.home} aria-label={w.home} onClick={home}><House/></button>
        <h1>{title}</h1>
      </div>
      <div className="stars" role="img" aria-label={`${stars} / ${rounds} ${t.stars}`}>
        {rounds>5?<><Star className="earned" fill="currentColor"/><span>{stars} / {rounds}</span></>:Array.from({length:rounds},(_,i)=><Star key={i} className={i<stars?'earned':''} fill="currentColor"/>)}
        {won&&<span className="burst" aria-hidden="true">{Array.from({length:last?10:6},(_,i)=>
          <i key={i} style={{transform:'rotate('+i*(last?36:60)+'deg)'}}><Star fill="currentColor"/></i>)}</span>}
      </div>
      <div className="tools">
        <button className="round-btn" title={t.hand} aria-label={tracking?t.stop:t.hand} aria-pressed={tracking} onClick={camera}><Hand/></button>
        <button className="round-btn" title={t.sound} aria-label={t.sound} aria-pressed={enabled} onClick={sound}>{enabled?<Volume2/>:<VolumeX/>}</button>
        <button className="round-btn" title={t.settings} aria-label={t.settings} onClick={settings}><Settings/></button>
      </div>
    </header>
  )
}
