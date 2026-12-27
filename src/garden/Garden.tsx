import type { CameraGame } from '../camera/tasks'
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, Check, ChevronRight, Hand, Lightbulb, Pointer, RotateCcw, Undo2, Video, Volume2, X } from 'lucide-react'
import { GameBar } from './GameBar'
import { Bunny } from './Bunny'
import { Meadow } from './Meadow'
import { labels, makeRounds, preferences, rounds, storageKey, type Activity, type Preferences } from './rounds'
import { cue, say, silence } from './audio'
import carrot from './carrot.svg'
import soil from './soil.svg'
import { Home, Scenery } from './Home'
import { PuzzleBoard } from './PuzzleBoard'
import { describe, isGarden, puzzles, words, type Game, type World } from './activities'
import './garden.css'
import './hub.css'

const CameraGames = lazy(()=>import('../components/UI/Layout'))
const CameraOptions = lazy(()=>import('../camera/CameraOptions'))
const HandPlay = lazy(() => import('./HandPlay'))
type Panel = 'games' | 'settings' | 'camera' | 'language'

function Dialog({title,close,onClose,children}:{title:string,close:string,onClose:()=>void,children:ReactNode}) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const node = ref.current!
    node.showModal()
    return () => node.close()
  },[])
  return <dialog className="garden-dialog" aria-labelledby="dialog-heading" ref={ref}
    onCancel={onClose} onClick={e=>{if(e.target===ref.current) onClose()}}>
    <section>
      <header><h2 id="dialog-heading">{title}</h2><button className="round-btn" onClick={onClose} aria-label={close}><X/></button></header>
      {children}
    </section>
  </dialog>
}

function flyToBasket(from: HTMLElement, to: HTMLElement) {
  const start = from.getBoundingClientRect()
  const end = to.getBoundingClientRect()
  const sprite = new Image()
  sprite.src = carrot
  sprite.style.cssText = `position:fixed;pointer-events:none;z-index:5;left:${start.left}px;top:${start.top}px;width:${start.width}px;height:${start.height}px`
  document.body.appendChild(sprite)
  const dx = end.left + end.width/2 - start.left - start.width/2
  const dy = end.top + end.height*.68 - start.top - start.height/2
  const animation = sprite.animate([
    {transform:'translate(0,0)'},
    {transform:`translate(${dx*.4}px,${dy*.45-95}px) rotate(-20deg)`,offset:.42},
    {transform:`translate(${dx}px,${dy}px) scale(.35)`,opacity:0},
  ],{duration:430,easing:'ease-in-out'})
  animation.onfinish = animation.oncancel = () => sprite.remove()
}

export function Garden({cameraHub=false}:{cameraHub?:boolean}) {
  const [cameraGame,setCameraGame]=useState<CameraGame|null>(null)
  const [prefs,setPrefs] = useState(preferences)
  const [mode,setMode] = useState<Game|null>(null)
  const [panel,setPanel] = useState<Panel|null>(null)
  const [tracking,setTracking] = useState(false)
  const [session,setSession] = useState(0)
  const lastGame = useRef<HTMLElement | null>(null)
  useEffect(()=>{
    if (!mode) lastGame.current?.focus({preventScroll:true})
  },[mode])
  const stop = useCallback(()=>setTracking(false),[])
  const t=labels[prefs.lang], w=words[prefs.lang]

  useEffect(()=>{
    try { localStorage.setItem(storageKey,JSON.stringify(prefs)) } catch { /* Keep in memory. */ }
    document.documentElement.lang = prefs.lang === 'zh' ? 'zh-HK' : 'en'
    if (!prefs.sound) silence()
  },[prefs])
  function change(values:Partial<Preferences>) { setPrefs({...prefs,...values}) }
  function sound() {
    if (!prefs.sound) cue('open')
    change({sound:!prefs.sound})
  }
  function start(game: Game|null) {
    silence()
    if (prefs.sound && game) cue('open')
    setMode(game)
    setSession(s=>s+1)
    setPanel(null)
    if (!game) stop()
  }
  function open(which:Panel) {
    stop()
    silence()
    setPanel(which)
  }
  function select(id:World) {
    lastGame.current=document.querySelector('.world.'+(id==='garden'?'bunny-card':id))
    if(id==='garden') open('games')
    else start(id)
  }
  const switches=['voice','calm','contrast','simple'] as const
  const title=panel==='language'?w.language:panel==='games'?w.lesson:panel?t[panel]:''
  return <main className={`garden ${prefs.calm?'calm':''} ${prefs.contrast?'contrast':''}`}>
    {cameraHub?<Suspense fallback={<p className="question">{w.classic}</p>}>
      <CameraGames game={cameraGame} choose={setCameraGame} prefs={prefs} sound={sound}
        settings={()=>open('settings')} language={()=>open('language')} paused={!!panel} session={session}/>
    </Suspense>:<div hidden={!!mode}><Home prefs={prefs} settings={()=>open('settings')} sound={sound}
      language={()=>open('language')} onOpen={select}/></div>}
    {mode && <Session key={session} game={mode} prefs={prefs} tracking={tracking}
      home={()=>start(null)} sound={sound} camera={()=>tracking?stop():open('camera')} settings={()=>open('settings')}/>}
    {panel && <Dialog title={title} close={t.close} onClose={()=>setPanel(null)}>
      {panel==='games' && (['count','add','subtract'] as Activity[]).map((item,i)=>
        <button className="game-link" key={item} onClick={()=>start(item)}>
          <span>{['123','+','−'][i]}</span>{t[item]}<ChevronRight/></button>)}
      {panel==='language' && (['en','zh'] as const).map(lang=>
        <button className="game-link" key={lang} onClick={()=>{change({lang});setPanel(null)}}>
          {lang==='zh'?'繁體中文':'English'}{prefs.lang===lang&&<Check/>}
        </button>)}
      {panel==='settings' && <>
        <div className="setting">{t.language}
          <select aria-label={t.language} value={prefs.lang} onChange={e=>change({lang:e.target.value==='zh'?'zh':'en'})}>
            <option value="en">English</option><option value="zh">繁體中文</option>
          </select>
        </div>
        <div className="setting">{w.level}
          <select aria-label={w.level} value={prefs.limit} onChange={e=>{
            change({limit:e.target.value==='3'?3:6})
            setSession(s=>s+1)
          }}><option value="3">{w.easy}</option><option value="6">{w.regular}</option></select>
        </div>
        {switches.map(k=><button key={k} role="switch" aria-checked={prefs[k]} className="setting"
          onClick={()=>change({[k]:!prefs[k],...(k==='voice'&&!prefs.voice?{sound:true}:{})})}>
          {k==='simple'||k==='voice'?w[k]:t[k]}<i/></button>)}
        {cameraHub && <Suspense fallback={null}><CameraOptions lang={prefs.lang}/></Suspense>}
        {cameraGame && <button className="primary" onClick={()=>{setSession(s=>s+1);setPanel(null)}}><RotateCcw/>{t.start}</button>}
        {mode && <button className="primary" onClick={()=>start(mode)}><RotateCcw/>{t.start}</button>}
      </>}
      {panel==='camera' && <>
        <p>{mode&&isGarden(mode)?t.cameraInfo:w.camera}</p>
        <button className="primary" onClick={()=>{setPanel(null);setTracking(true)}}><Video/>{t.enable}</button>
      </>}
    </Dialog>}
    {tracking && <Suspense fallback={<p className="camera-preview">{t.wait}</p>}><HandPlay lang={prefs.lang} stop={stop}/></Suspense>}
  </main>
}

type SessionProps = {
  game:Game, prefs:Preferences, tracking:boolean,
  home:()=>void, sound:()=>void, camera:()=>void, settings:()=>void
}

function Session({game,prefs,tracking,home,sound,camera,settings}:SessionProps) {
  const [questions,setQuestions]=useState(()=>isGarden(game)?makeRounds(game,prefs.limit):puzzles(game,prefs.limit))
  const [index,setIndex]=useState(0)
  const [picked,setPicked]=useState<number[]>([])
  const [won,setWon]=useState(false)
  const [help,setHelp]=useState(false)
  const basket=useRef<HTMLDivElement>(null)
  const patch=useRef<HTMLDivElement>(null)
  const nextButton=useRef<HTMLButtonElement>(null)
  const prompt=useRef<HTMLHeadingElement>(null)
  const t=labels[prefs.lang], w=words[prefs.lang]
  const counting=game==='count', pizza=game==='fractions'
  const q=questions[index]
  const garden='expression' in q
  const count=picked.length
  const last=index===rounds-1
  const target=garden?q.target:q.answer
  const stars=index+Number(won)
  const problem=!garden&&!isGarden(game)?describe(game,q,prefs.lang):null
  const suffix=counting&&target===1?t.one:t.many
  const speech=garden?t.prefix+q.expression.replace('−',prefs.lang==='zh'?'減':'minus').replace('+',prefs.lang==='zh'?'加':'plus')+suffix:problem!.prompt
  const fact=garden?(counting?w.result+' '+target+suffix:q.expression+' = '+target):problem!.fact
  const title=garden?t.title:w[game as World]
  const hint=garden?(count<target?t.more:t.less):problem!.clue

  useEffect(()=>{
    if(won) nextButton.current?.focus({preventScroll:true})
    else prompt.current?.focus({preventScroll:true})
  },[index,won])

  function feedback(text:string) {
    if(prefs.sound && prefs.voice) say(text,prefs.lang)
  }
  function succeed() {
    setWon(true)
    setHelp(false)
    if(prefs.sound && !(prefs.voice && window.speechSynthesis)) cue(last?'finish':'success')
    feedback(w.good[index]+' '+fact)
  }
  function showHint() {
    setHelp(true)
    feedback(hint)
  }
  function pickCarrot(i:number,button:HTMLButtonElement) {
    if(won || picked.includes(i)) return
    if(!prefs.calm && !matchMedia('(prefers-reduced-motion: reduce)').matches && basket.current && typeof button.animate==='function'){
      flyToBasket(button.querySelector('.crop')!,basket.current)
    }
    setPicked([...picked,i])
    setHelp(false)
    if(counting && count+1===target) return succeed()
    if(prefs.sound) cue('pick')
    feedback(String(count+1))
    if(button.matches(':focus-visible')){
      const other=Array.from(patch.current!.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')).filter(b=>b!==button)
      const next=other.find(b=>Number(b.dataset.id)>i) ?? other[0]
      if(next) next.focus({preventScroll:true})
      else requestAnimationFrame(()=>document.querySelector<HTMLButtonElement>('.check-answer')?.focus({preventScroll:true}))
    }
  }
  function answer(n:number) {
    if(won) return
    if(!pizza) {
      if(n===target) succeed()
      else showHint()
      return
    }
    const wasSelected=picked.includes(n)
    const result=wasSelected?picked.filter(v=>v!==n):[...picked,n]
    setPicked(result)
    if(result.length===target) return succeed()
    if(prefs.sound) cue(wasSelected?'undo':'pick')
    feedback(String(result.length))
  }
  function advance() {
    silence()
    if(last) setQuestions(isGarden(game)?makeRounds(game,prefs.limit):puzzles(game,prefs.limit))
    setPicked([])
    setHelp(false)
    setWon(false)
    setIndex(last?0:index+1)
  }
  return <div className={garden?'garden-play':'lesson '+game}>
    {garden?<Meadow/>:<Scenery/>}
    <GameBar lang={prefs.lang} enabled={prefs.sound} tracking={tracking} home={home} sound={sound} camera={camera}
      settings={settings} title={title} stars={stars} rounds={rounds} won={won}/>
    <div className={'question'+(won?' solved':'')} aria-live="polite">
      <h2 ref={prompt} tabIndex={-1}>{won?w.good[index]:garden?<>{t.prefix}<strong>{q.expression}</strong>{suffix}</>:problem!.prompt}</h2>
      {prefs.sound && 'speechSynthesis' in window && <button className="listen" title={t.listen} aria-label={t.listen}
        onClick={()=>say(won?w.good[index]+' '+fact:speech,prefs.lang)}><Volume2/></button>}
    </div>
    {garden?<div className="garden-board">
      <div className="rabbit" ref={basket}>
        <Bunny count={count} happy={won}/>
        <div className="tally" role="status" aria-label={t.picked+' '+count+(counting?' / '+target:'')}>
          <img src={carrot} alt=""/><span>{count}</span>{counting&&<><b>/</b>{target}</>}
        </div>
      </div>
      <div className={`patch ${prefs.limit===3?'small-patch':''}`} ref={patch} key={index}>
        {Array.from({length:prefs.limit},(_,i)=>
          <button key={i} className="plant" data-id={i} data-dwell="" disabled={picked.includes(i)||won}
            aria-label={`${t.carrot} ${i+1}${picked.includes(i)?' '+t.picked:''}`} onClick={e=>pickCarrot(i,e.currentTarget)}>
            <img className="soil" alt="" src={soil} draggable="false"/>
            {!picked.includes(i)&&<span className="sprout"><img className="crop" src={carrot} alt="" draggable="false"/></span>}
          </button>)}
      </div>
    </div>:!isGarden(game)&&<PuzzleBoard game={game} q={q} lang={prefs.lang} onPick={answer} picked={picked} won={won} helped={help}/>}
    <div className={'garden-actions'+(won?' victory':'')}>
      {won?<><p className="hint fact" role="status">{fact}</p>
        <button ref={nextButton} className="primary" data-dwell="" onClick={advance}>
          {last?<RotateCcw/>:null}{last?t.again:t.next}{!last&&<ArrowRight/>}
        </button></>:garden?<>
        {count>0&&<button className="round-btn" data-dwell="" title={t.undo} aria-label={t.undo}
          onClick={()=>{setPicked(picked.slice(0,-1));setHelp(false);if(prefs.sound) cue('undo')}}><Undo2/></button>}
        {(!count || counting || help)&&<p role="status" className="hint">{tracking?<Hand/>:<Pointer/>}{help?hint:tracking?t.point:t.tap}</p>}
        {!counting && count>0 && !help && <button className="primary check-answer" data-dwell="" onClick={count===target?succeed:showHint}><Check/>{t.check}</button>}
      </>:help?<p role="status" className="hint"><Lightbulb/>{hint}</p>:
        <button className="hint" data-dwell="" onClick={showHint}><Lightbulb/>{w.help}</button>}
    </div>
  </div>
}
