import type { CameraGame } from '../../camera/tasks'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, Hand, Pointer, RotateCcw, Video, Volume2 } from 'lucide-react'
import { usePointer, useStore } from '../../store/useStore'
import { Home, Scenery } from '../../garden/Home'
import { GameBar } from '../../garden/GameBar'
import { labels, type Preferences } from '../../garden/rounds'
import { words } from '../../garden/activities'
import { cue, say, silence } from '../../garden/audio'
import { CameraArt } from '../../camera/Art'
import { CameraFeed } from '../../camera/CameraFeed'
import { Board } from '../../camera/Board'
import { games, task, title, copy } from '../../camera/tasks'
import '../../camera/camera.css'

type Props = {
  game: CameraGame|null
  choose: (game:CameraGame|null)=>void
  prefs: Preferences
  session: number
  sound: ()=>void
  settings: ()=>void
  language: ()=>void
  paused: boolean
}

export default function Layout(props:Props) {
  const {game,choose,prefs,sound,settings,language,session}=props
  const previous=useRef<HTMLElement|null>(null)
  const cards=games.map(([id,,,accent])=>({
    id,accent,name:title(id,prefs.lang),art:<CameraArt game={id}/>,
    play:()=>{
      previous.current=document.querySelector('.world.'+id)
      choose(id)
      if(prefs.sound) cue('open',useStore.getState().soundVolume/100)
    },
  }))
  useEffect(()=>{
    if(!game) previous.current?.focus({preventScroll:true})
  },[game])
  return <>
    <div hidden={!!game}>
      <Home cards={cards} onOpen={()=>{}} prefs={prefs} sound={sound} settings={settings} language={language}/>
    </div>
    {game&&<Session {...props} game={game} key={session}/>}
  </>
}

function HandHint({zh,instruction}:{zh:boolean,instruction:string}) {
  const active=usePointer(s=>s.handActive)
  const [missing,setMissing]=useState(false)
  useEffect(()=>{
    const timer=window.setTimeout(()=>setMissing(!active),active?0:1400)
    return ()=>clearTimeout(timer)
  },[active])
  return <><Hand/>{missing?(zh?'舉起手，讓鏡頭看到':'Show your hand to the camera'):instruction}</>
}

type Input='welcome'|'starting'|'live'|'touch'|'error'

function Session({game,choose,prefs,sound,settings,paused}:Props & {game:CameraGame}) {
  const [input,setInput]=useState<Input>('welcome')
  const [index,setIndex]=useState(0)
  const [q,setQ]=useState(()=>task(game,prefs.limit,0))
  const [picked,setPicked]=useState<number[]>([])
  const [help,setHelp]=useState(false)
  const ready=useCallback(()=>setInput('live'),[])
  const failed=useCallback(()=>setInput('error'),[])
  const stop=useCallback(()=>{silence();setInput('touch')},[])
  const button=useRef<HTMLButtonElement>(null)
  const question=useRef<HTMLHeadingElement>(null)
  const rounds=useStore(s=>s.questionCount)
  const volume=useStore(s=>s.soundVolume)/100
  const custom=useStore(s=>s.selectedObjectId!=='apple')
  const lang=prefs.lang, zh=lang==='zh', t=labels[lang]
  const name=title(game,lang)
  const {goal,fact,hint,items}=copy(game,q,lang,custom)
  const last=index+1>=rounds
  const won=picked.length===q.target
  const tracking=input==='live'||input==='starting'
  const playing=input==='live'||input==='touch'
  const trace=game==='air-tracer'
  const stars=game==='star-trails'
  const sequence=stars?[...q.values].sort((a,b)=>a-b):[]
  const nextStar=sequence[picked.length]
  const step=sequence[1]-sequence[0]
  const objective=stars&&!won?(zh?'找到 '+nextStar:'Find '+nextStar):goal
  const praise=last?(zh?'集齊星星！':'All stars earned!'):words[lang].good[index%4]
  const retry=stars?(zh?'試試發光的星星':'Try the glowing star'):game==='arithmetic-rain'?(zh?'把兩組圓點加起來':'Count both groups of dots'):(zh?'再找找看':'Look for another bubble')
  const starHint=step===1?(zh?'按數字順序連線':'Link the numbers in order'):(zh?'每次加 '+step:'Count by '+step+'s')
  const instruction=stars?starHint:tracking||trace?hint:game==='counting-basket'?(zh?'點一下或拖到籃子裏':'Tap or drag to the basket'):
    game==='apple-catcher'?(zh?'點一下物件':'Tap to catch'):(zh?'點選答案':'Tap an answer')
  useEffect(()=>{
    if(playing&&!won) question.current?.focus({preventScroll:true})
    else button.current?.focus({preventScroll:true})
  },[input,won,index,playing])

  function camera(){
    if(tracking){stop();return}
    setInput('starting')
    if(prefs.sound) cue('open',volume)
  }
  function advance(){
    silence()
    const next=last?0:index+1
    setIndex(next)
    setQ(task(game,prefs.limit,next))
    setPicked([])
    setHelp(false)
  }
  function pick(value:number){
    if(paused||won||picked.includes(value)) return
    if(stars?value!==nextStar:(game==='arithmetic-rain'||game==='bubble-popper')&&value!==q.answer){
      setHelp(true)
      if(prefs.sound&&prefs.voice) say(retry,lang,volume)
      return
    }
    const count=picked.length+1
    const success=count===q.target
    setPicked([...picked,value])
    setHelp(false)
    if(!prefs.sound) return
    if(prefs.voice && window.speechSynthesis && (!trace||success)){
      say(success?praise+' '+fact:String(stars?value:count),lang,volume)
    } else cue(success?(last?'finish':'success'):'pick',volume)
  }
  return <div className={'ar '+game+(paused?' ar-paused':'')+(playing?' ar-playing':'')}>
    <Scenery/>
    {tracking&&<CameraFeed ready={ready} failed={failed} stop={stop}/>}
    <GameBar lang={lang} enabled={prefs.sound} tracking={tracking} home={()=>{silence();choose(null)}}
      sound={sound} settings={settings} camera={camera} title={name} stars={index+Number(won)} rounds={rounds} won={won}/>
    {!playing?<div className="ar-intro">
      <div className="ar-card">
        <div className="scene"><CameraArt game={game}/></div>
        <section>
          <h2>{name}</h2>
          <p role="status">{input==='error'?t.error:input==='starting'?t.wait:hint}</p>
          {input!=='starting'&&<button ref={button} className="primary" onClick={camera}>
            <Video/>{input==='error'?(zh?'再試一次':'Try camera again'):t.enable}</button>}
          <button className="ar-tap" onClick={stop}><Pointer/>{zh?'用觸控玩':'Play by touch'}</button>
          <small>{zh?'影像只在這部裝置處理。':'Camera video stays on this device.'}</small>
        </section>
      </div>
    </div>:<>
      <div className={'question'+(won?' solved':'')} aria-live="polite">
        <h2 tabIndex={-1} ref={question}>{won?praise:objective}</h2>
        {prefs.sound && 'speechSynthesis' in window && <button className="listen" aria-label={t.listen}
          onClick={()=>say(won?praise+' '+fact:objective,lang,volume)}><Volume2/></button>}
      </div>
      <Board key={index} game={game} q={q} items={items} picked={picked} help={help} prefs={prefs} pick={pick}/>
      <div className={'garden-actions'+(won?' victory':'')}>
        {won?<><p role="status" className="hint fact">{fact}</p>
          <button ref={button} className="primary" data-advance="" onClick={advance}>
            {last?<><RotateCcw/>{t.again}</>:<>{t.next}<ArrowRight/></>}
          </button></>:<p role="status" className="hint">
          {tracking?<HandHint zh={zh} instruction={help?retry:instruction}/>:<><Pointer/>{help?retry:instruction}</>}
        </p>}
      </div>
    </>}
  </div>
}
