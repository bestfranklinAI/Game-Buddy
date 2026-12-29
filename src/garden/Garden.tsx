import { carrotHint, counters, puzzleStep } from './coaching'
import { useVoice } from './useVoice'
import { languages, locale, translate, formula } from './language'
import { Practice } from './Practice'
import { NextRound } from './NextRound'
import { isCameraGame, isPlayId, type CardId, type PlayId } from './catalogue'
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Check, ChevronRight, Lightbulb, RotateCcw, Undo2, Video, Volume2, X } from 'lucide-react'
import { GameBar } from './GameBar'
import { Bunny } from './Bunny'
import { Meadow } from './Meadow'
import { labels, levelAt, makeRounds, preferences, rounds, storageKey, type Activity, type Difficulty, type Preferences } from './rounds'
import { cue, say, silence } from './audio'
import carrot from './carrot.svg'
import soil from './soil.svg'
import { Home, Scenery } from './Home'
import { PuzzleBoard } from './PuzzleBoard'
import { describe, isGarden, puzzles, words, type Game, type World } from './activities'
import './garden.css'
import './hub.css'
import './practice.css'
import '../camera/camera.css'
import '../camera/maths.css'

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

export function Garden() {
  const [active,setActive]=useState<PlayId|null>(null)
  const cameraGame=isCameraGame(active)?active:null
  const mode=isCameraGame(active)?null:active
  const [prefs,setPrefs] = useState(preferences)
  const available=useVoice(prefs.lang)
  const [panel,setPanel] = useState<Panel|null>(null)
  const [tracking,setTracking] = useState(false)
  const [session,setSession] = useState(0)
  const lastGame = useRef<HTMLElement | null>(null)
  useLayoutEffect(()=>{
    const card=lastGame.current
    if(active||!card)return
    card.focus({preventScroll:true})
    // Rotation or a change of text size may have moved the card out of view.
    card.scrollIntoView({block:'nearest',inline:'nearest'})
  },[active])
  useEffect(()=>{
    function navigate(event:PopStateEvent){
      silence()
      setPanel(null)
      setTracking(false)
      setActive(isPlayId(event.state?.buddyGame)?event.state.buddyGame:null)
      setSession(s=>s+1)
    }
    window.addEventListener('popstate',navigate)
    return ()=>window.removeEventListener('popstate',navigate)
  },[])
  useEffect(()=>{
    // Returning from another game menu may restore a cached document.
    const restore=(event:PageTransitionEvent)=>{if(event.persisted)setPrefs(preferences())}
    window.addEventListener('pageshow',restore)
    return ()=>window.removeEventListener('pageshow',restore)
  },[])
  const stop = useCallback(()=>setTracking(false),[])
  const t=labels[prefs.lang], w=words[prefs.lang]

  useEffect(()=>{
    try { localStorage.setItem(storageKey,JSON.stringify(prefs)) } catch { /* Keep in memory. */ }
    const current=locale[prefs.lang]
    document.documentElement.lang=current.tag
    document.documentElement.dir=current.dir
    document.title=current.brand
    if (!prefs.sound) silence()
  },[prefs])
  function change(values:Partial<Preferences>) { setPrefs({...prefs,...values}) }
  function level(difficulty:Difficulty) {
    if(difficulty===prefs.difficulty)return
    change({difficulty,limit:difficulty==='gentle'?3:6})
    if(mode||cameraGame){silence();setSession(s=>s+1)}
  }
  function sound() {
    if (!prefs.sound) cue('open')
    change({sound:!prefs.sound})
  }
  function start(game:PlayId) {
    silence()
    if(prefs.sound)cue('open')
    if(!active)history.pushState({buddyGame:game},'')
    setActive(game)
    setSession(s=>s+1)
    setPanel(null)
    stop()
  }
  function home(){
    stop()
    silence()
    if(history.state?.buddyGame===active)history.back()
    else setActive(null)
  }
  function open(which:Panel) {
    stop()
    silence()
    setPanel(which)
  }
  function select(id:CardId,button:HTMLButtonElement) {
    lastGame.current=button
    if(id==='garden') open('games')
    else start(id)
  }
  const switches=['autoNext','voice','calm','contrast','simple'] as const
  const title=panel==='language'?w.language:panel==='games'?w.lesson:panel?t[panel]:''
  return <main lang={locale[prefs.lang].tag} dir={locale[prefs.lang].dir} className={`garden ${prefs.calm?'calm':''} ${prefs.contrast?'contrast':''}`}>
    <div hidden={!!active}><Home level={level} prefs={prefs} settings={()=>open('settings')} sound={sound}
      language={()=>open('language')} onOpen={select}/></div>
    {cameraGame&&<Suspense fallback={<p className="question">{t.games}</p>}>
      <CameraGames key={session} game={cameraGame} home={home} prefs={prefs} sound={sound}
        settings={()=>open('settings')} paused={!!panel}/>
    </Suspense>}
    {mode && <Session key={session} paused={!!panel} game={mode} prefs={prefs} tracking={tracking}
      home={home} sound={sound} camera={()=>tracking?stop():open('camera')} settings={()=>open('settings')}/>}
    {panel && <Dialog title={title} close={t.close} onClose={()=>setPanel(null)}>
      {panel==='games' && (['count','add','subtract'] as Activity[]).map((item,i)=>
        <button className="game-link" key={item} onClick={()=>start(item)}>
          <span>{['123','+','−'][i]}</span>{t[item]}<ChevronRight/></button>)}
      {panel==='language' && languages.map(lang=>
        <button className="game-link" key={lang} onClick={()=>{change({lang});setPanel(null)}}>
          <bdi lang={locale[lang].tag}>{locale[lang].name}</bdi>{prefs.lang===lang&&<Check/>}
        </button>)}
      {panel==='settings' && <>
        <div className="setting">{t.language}
          <select aria-label={t.language} value={prefs.lang} onChange={e=>change({lang:languages[e.currentTarget.selectedIndex]})}>
            {languages.map(lang=><option key={lang} lang={locale[lang].tag} value={lang}>{locale[lang].name}</option>)}
          </select>
        </div>
        <Practice prefs={prefs} change={level}/>
        {switches.map(k=><button key={k} role="switch" aria-checked={prefs[k]} className="setting"
          onClick={()=>change({[k]:!prefs[k],...(k==='voice'&&!prefs.voice?{sound:true}:{})})}>
          {k==='autoNext'?(translate(prefs.lang)('Auto next round','自動下一題','خودکار اگلا سوال')):k==='simple'||k==='voice'?w[k]:t[k]}<i/></button>)}
        {!available&&<p className="voice-note" role="status">{translate(prefs.lang)('Enable an English voice on this device to hear the questions.','請在裝置上啟用廣東話語音，便可聆聽題目。','سوال سننے کے لیے اس آلے پر اردو کی آواز فعال کریں۔')}</p>}
        {!mode && <Suspense fallback={null}><CameraOptions lang={prefs.lang}/></Suspense>}
        <a className="source-link" href="https://github.com/bestfranklinAI/Game-Buddy" target="_blank" rel="noopener noreferrer">
          {translate(prefs.lang)('Source code and licence','原始碼及授權條款','سورس کوڈ اور لائسنس')}
        </a>
        {active && <button className="primary" onClick={()=>start(active)}><RotateCcw/>{t.start}</button>}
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
  game:Game, prefs:Preferences, tracking:boolean, paused:boolean,
  home:()=>void, sound:()=>void, camera:()=>void, settings:()=>void
}

function Session({game,prefs,paused,tracking,home,sound,camera,settings}:SessionProps) {
  function makeSet(){
    const sets=([1,2,3] as const).map(level=>{
      const range=level===1?3:6
      return isGarden(game)?makeRounds(game,range,level===3):puzzles(game,range,level===3)
    })
    return Array.from({length:rounds},(_,i)=>sets[levelAt(prefs.difficulty,i,rounds)-1][i])
  }
  const [questions,setQuestions]=useState(makeSet)
  const [index,setIndex]=useState(0)
  const hasVoice=useVoice(prefs.lang)
  const [picked,setPicked]=useState<number[]>([])
  const [won,setWon]=useState(false)
  const [hints,setHints]=useState(0)
  const help=hints>0
  const basket=useRef<HTMLDivElement>(null)
  const patch=useRef<HTMLDivElement>(null)
  const nextButton=useRef<HTMLButtonElement>(null)
  const prompt=useRef<HTMLHeadingElement>(null)
  const t=labels[prefs.lang], w=words[prefs.lang]
  const counting=game==='count', pizza=game==='fractions'
  const limit=levelAt(prefs.difficulty,index,rounds)*3
  const q=questions[index]
  const garden='expression' in q
  const count=picked.length
  const last=index===rounds-1
  const target=garden?q.target:q.answer
  const stars=index+Number(won)
  const problem=!garden&&!isGarden(game)?describe(game,q,prefs.lang):null
  const suffix=counting&&target===1?t.one:t.many
  const speech=garden?t.prefix+q.expression+suffix:problem!.prompt
  const fact=garden?(counting?(prefs.lang==='ur'?target+(target===1?' گاجر نکالی':' گاجریں نکالیں'):w.result+' '+target+suffix):formula(q.expression+' = '+target,prefs.lang)):problem!.fact
  const title=garden?t.title:w[game as World]
  const hint=garden&&isGarden(game)?carrotHint(game,count,target,prefs.lang):problem!.clue
  const step=!garden&&!isGarden(game)?puzzleStep(game,q,count,prefs.lang):hint

  useEffect(()=>{
    if(won) nextButton.current?.focus({preventScroll:true})
    else prompt.current?.focus({preventScroll:true})
  },[index,won])

  function feedback(text:string) {
    if(prefs.sound && prefs.voice) say(text,prefs.lang)
  }
  function succeed() {
    setWon(true)
    setHints(0)
    if(prefs.sound && !(prefs.voice && hasVoice)) cue(last?'finish':'success')
    feedback(w.good[index]+' '+fact)
  }
  function showHint() {
    setHints(Math.min(2,hints+1))
    feedback(help?step:hint)
  }
  function pickCarrot(i:number,button:HTMLButtonElement) {
    if(won || picked.includes(i)) return
    if(!prefs.calm && !matchMedia('(prefers-reduced-motion: reduce)').matches && basket.current && typeof button.animate==='function'){
      flyToBasket(button.querySelector('.crop')!,basket.current)
    }
    setPicked([...picked,i])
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
    if(last) setQuestions(makeSet())
    setPicked([])
    setHints(0)
    setWon(false)
    setIndex(last?0:index+1)
  }
  return <div className={garden?'garden-play':'lesson '+game}>
    {garden?<Meadow/>:<Scenery/>}
    <GameBar lang={prefs.lang} enabled={prefs.sound} tracking={tracking} home={home} sound={sound} camera={camera}
      settings={settings} title={title} stars={stars} rounds={rounds} won={won}/>
    <div className={'question'+(won?' solved':garden&&q.expression.length>6?' long-sum':'')} aria-live="polite">
      <h2 ref={prompt} tabIndex={-1}>{won?w.good[index]:garden?<>{t.prefix}<strong dir="ltr">{q.expression}</strong>{suffix}</>:problem!.prompt}</h2>
      {prefs.sound && hasVoice && <button className="listen" title={t.listen} aria-label={t.listen}
        onClick={()=>say(won?w.good[index]+' '+fact:speech,prefs.lang)}><Volume2/></button>}
    </div>
    {garden?<div className="garden-board">
      <div className="rabbit" ref={basket}>
        <Bunny count={count} happy={won}/>
        <div className="tally" role="status" aria-label={t.picked+' '+count+(counting?' / '+target:'')}>
          <img src={carrot} alt=""/><span>{count}</span>{counting&&<><b>/</b>{target}</>}
        </div>
      </div>
      <div className={`patch ${limit===3?'small-patch':limit===9?'large-patch':''}`} ref={patch} key={index}>
        {Array.from({length:limit},(_,i)=>
          <button key={i} className="plant" data-id={i} data-dwell="" disabled={picked.includes(i)||won}
            aria-label={`${t.carrot} ${i+1}${picked.includes(i)?' '+t.picked:''}`} onClick={e=>pickCarrot(i,e.currentTarget)}>
            <img className="soil" alt="" src={soil} draggable="false"/>
            {!picked.includes(i)&&<span className="sprout"><img className="crop" src={carrot} alt="" draggable="false"/></span>}
          </button>)}
      </div>
    </div>:!isGarden(game)&&<PuzzleBoard game={game} q={q} lang={prefs.lang} onPick={answer} picked={picked} won={won} helped={help} guided={hints>1&&!won}/>}
    <div className={'garden-actions'+(won?' victory':'')}>
      {won?<><p className="hint fact" role="status">{fact}</p>
        <NextRound ref={nextButton} prefs={prefs} last={last} paused={paused} advance={advance} gesture="dwell"/></>:garden?<>
        {count>0&&<button className="round-btn" data-dwell="" title={t.undo} aria-label={t.undo}
          onClick={()=>{setPicked(picked.slice(0,-1));if(prefs.sound) cue('undo')}}><Undo2/></button>}
        <button className="hint coach garden-guide" data-dwell="" onClick={showHint}
          aria-live="polite" aria-label={help?hint:w.help}>
          {help?<><span className="counters" dir="ltr" aria-hidden="true">
            {counters(q.expression).map(({group,removed},i)=><i key={i} data-group={group}
              className={removed?'removed':i<count?'matched':''}>{!removed&&i<count&&<Check/>}</i>)}
          </span><span>{hint}</span></>:<><Lightbulb/>{(!count||counting)&&(tracking?t.point:t.tap)}</>}
        </button>
        {!counting && count>0 && <button className="primary check-answer" data-dwell="" onClick={count===target?succeed:showHint}><Check/>{t.check}</button>}
      </>:<button className="hint coach" aria-live="polite" data-dwell="" onClick={showHint}>
        <Lightbulb/>{hints>1?step:help?hint:w.help}
      </button>}
    </div>
  </div>
}
