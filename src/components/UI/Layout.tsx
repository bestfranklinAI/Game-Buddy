import { guide } from '../../camera/guidance'
import { translate, formula } from '../../garden/language'
import { useVoice } from '../../garden/useVoice'
import { accepts, building, lesson } from '../../camera/maths'
import { useAutoNext } from '../../garden/useAutoNext'
import type { CameraGame } from '../../camera/tasks'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, Hand, Lightbulb, Pointer, RotateCcw, Video, Volume2 } from 'lucide-react'
import { usePointer, useStore } from '../../store/useStore'
import { Scenery } from '../../garden/Home'
import { GameBar } from '../../garden/GameBar'
import { labels, levelAt, type Preferences } from '../../garden/rounds'
import { words } from '../../garden/activities'
import { cue, say, silence } from '../../garden/audio'
import { CameraArt } from '../../camera/Art'
import { CameraFeed } from '../../camera/CameraFeed'
import { Board } from '../../camera/Board'
import { task, title, copy, solved, total, coordinates, beeMove } from '../../camera/tasks'

type Props = {
  game:CameraGame
  home:()=>void
  prefs:Preferences
  sound:()=>void
  settings:()=>void
  paused:boolean
}

function HandHint({missingText,instruction}:{missingText:string,instruction:string}) {
  const active=usePointer(s=>s.handActive)
  const [missing,setMissing]=useState(false)
  useEffect(()=>{
    const timer=window.setTimeout(()=>setMissing(!active),active?0:1400)
    return ()=>clearTimeout(timer)
  },[active])
  return <><Hand/>{missing?missingText:instruction}</>
}

type Input='welcome'|'starting'|'live'|'touch'|'error'

export default function Layout({game,home,prefs,sound,settings,paused}:Props) {
  const [input,setInput]=useState<Input>('touch')
  const [index,setIndex]=useState(0)
  const rounds=useStore(s=>s.questionCount)
  function generate(i:number){
    const level=levelAt(prefs.difficulty,i,rounds)
    return task(game,level===1?3:6,i,level===3)
  }
  const [q,setQ]=useState(()=>generate(0))
  const hasVoice=useVoice(prefs.lang)
  const [picked,setPicked]=useState<number[]>([])
  const [help,setHelp]=useState(false)
  const [trial,setTrial]=useState<number|null>(null)
  const ready=useCallback(()=>setInput('live'),[])
  const failed=useCallback(()=>setInput('error'),[])
  const stop=useCallback(()=>{silence();setInput('touch')},[])
  const button=useRef<HTMLButtonElement>(null)
  const question=useRef<HTMLHeadingElement>(null)
  const volume=useStore(s=>s.soundVolume)/100
  const custom=useStore(s=>s.selectedObjectId!=='apple')
  const lang=prefs.lang, tr=translate(lang), t=labels[lang]
  const name=title(game,lang)
  const {model}=q
  const maths=model?lesson(model,lang,picked,trial):null
  const {goal,fact:result,hint,items}=copy(game,q,lang,custom)
  const matching=model&&building(model,picked)
  const last=index+1>=rounds
  const won=solved(game,q,picked)
  const market=game==='moon-shop', bee=game==='bee-pilot'
  const fact=maths?maths.fact:
    bee&&q.group===4?tr('Reached ','到達 ','منزل ')+formula(coordinates(q.answer,4),lang):
    market?tr('Exactly $'+q.answer,'剛好 $'+q.answer,'درست رقم '+formula('$'+q.answer,lang)):
    bee?tr(picked.length+(picked.length===1?' step':' steps'),'走了 '+picked.length+' 步',picked.length+' قدم'):result
  const tracking=input==='live'||input==='starting'
  const playing=input==='live'||input==='touch'
  const trace=game==='air-tracer'
  const stars=game==='star-trails'
  const sequence=stars?[...q.values].sort((a,b)=>a-b):[]
  const nextStar=sequence[picked.length]
  const step=sequence[1]-sequence[0]
  const objective=maths?maths.goal:stars&&!won&&picked.length?formula(picked.at(-1)+' + '+step+' = ?',lang):stars&&!won?tr('Find '+nextStar,'找到 '+nextStar,nextStar+' چنیں'):goal
  const praise=last?tr('All stars earned!','集齊星星！','سارے ستارے مل گئے!'):words[lang].good[index%4]
  const retry=help?guide(game,q,picked,lang,trial):''
  function showHint(attempt:number|null){
    setTrial(attempt)
    setHelp(true)
    if(prefs.sound&&prefs.voice)say(guide(game,q,picked,lang,attempt),lang,volume)
  }
  const starHint=step===1?tr('Link the numbers in order','按數字順序連線','اعداد ترتیب سے ملائیں'):
    tr('Count by '+step+'s','每次加 '+step,'ہر بار '+step+' جمع کریں')
  const guidance=market?tr('Pinch a coin to add fuel','捏一下硬幣加燃料','ایندھن کے لیے سکہ پکڑیں'):
    bee?tr('Pinch an arrow to fly','捏一下箭嘴移動蜜蜂','اڑنے کے لیے تیر چنیں'):
    matching?tr('Pinch the mirror spots','捏一下另一邊對稱的點','دوسرے پر پر وہی نقطے چنیں'):
    model?tr('Pinch a number','捏一下數字','انگوٹھا اور انگلی ملا کر عدد چنیں'):hint
  const instruction=trace&&q.answer!==2&&picked.length>0?
    tr('Sides ','已畫邊數 ','ضلعے ')+formula((picked.length-1)+' / '+(q.path.length-1),lang):
    bee&&q.group===4?tr('Bee at ','蜜蜂位置 ','مکھی یہاں ہے ')+formula(coordinates(picked.at(-1)??q.values[0],4),lang):
    maths?maths.hint:market||bee?(tracking?guidance:hint):stars?starHint:tracking||trace?hint:
    game==='counting-basket'?tr('Tap or drag to the basket','點一下或拖到籃子裏','چھوئیں یا ٹوکری میں لے جائیں'):
    game==='apple-catcher'?tr('Tap to catch','點一下物件','چھو کر پکڑیں'):tr('Tap an answer','點選答案','جواب چنیں')
  useEffect(()=>{
    if(playing&&!won) question.current?.focus({preventScroll:true})
    else button.current?.focus({preventScroll:true})
  },[input,won,index,playing,matching])

  function camera(){
    if(tracking){stop();return}
    if(input==='touch'){setInput('welcome');return}
    setInput('starting')
    if(prefs.sound) cue('open',volume)
  }
  useAutoNext(prefs.autoNext&&won&&!last&&!paused&&playing,prefs.sound&&prefs.voice&&hasVoice,advance)
  function advance(){
    silence()
    const next=last?0:index+1
    setTrial(null)
    setIndex(next)
    setQ(generate(next))
    setPicked([])
    setHelp(false)
  }
  function pick(value:number){
    if(paused||won||(!model&&!market&&!bee&&picked.includes(value))) return
    const cell=bee?beeMove(picked[picked.length-1]??q.values[0],q.group,value):0
    const invalid=model?!accepts(model,picked,value):market?total(picked)+value>q.answer:bee?cell===(picked[picked.length-1]??q.values[0]):
      stars?value!==nextStar:(game==='arithmetic-rain'||game==='bubble-popper')&&value!==q.answer
    if(invalid){
      showHint(value)
      return
    }
    const updated=[...picked,bee?cell:value]
    const count=market?total(updated):updated.length
    const success=solved(game,q,updated)
    setTrial(null)
    setPicked(updated)
    setHelp(false)
    if(!prefs.sound) return
    if(prefs.voice && hasVoice && (!trace||success)){
      say(success?praise+' '+(maths?.fact??result):model&&!building(model,updated)?lesson(model,lang,updated,null).hint:String(stars?value:count),lang,volume)
    } else cue(success?(last?'finish':'success'):'pick',volume)
  }
  return <div className={'ar '+game+(help?' guiding':'')+(paused?' ar-paused':'')+(playing?' ar-playing':'')}>
    <Scenery/>
    {tracking&&<CameraFeed ready={ready} failed={failed} stop={stop}/>}
    <GameBar lang={lang} enabled={prefs.sound} tracking={tracking} home={home}
      sound={sound} settings={settings} camera={camera} title={name} stars={index+Number(won)} rounds={rounds} won={won}/>
    {!playing?<div className="ar-intro">
      <div className="ar-card">
        <div className="scene"><CameraArt game={game}/></div>
        <section>
          <h2>{name}</h2>
          <p role="status">{input==='error'?t.error:input==='starting'?t.wait:guidance}</p>
          {input!=='starting'&&<button ref={button} className="primary" onClick={camera}>
            <Video/>{input==='error'?(tr('Try camera again','再試一次','کیمرہ دوبارہ چلائیں')):t.enable}</button>}
          <button className="ar-tap" onClick={stop}><Pointer/>{tr('Play by touch','用觸控玩','چھو کر کھیلیں')}</button>
          <small>{tr('Camera video stays on this device.','影像只在這部裝置處理。','ویڈیو اسی آلے پر رہتی ہے۔')}</small>
        </section>
      </div>
    </div>:<>
      <div className={'question'+(won?' solved':'')} aria-live="polite">
        <h2 tabIndex={-1} ref={question}>{won?praise:objective}</h2>
        {prefs.sound && hasVoice && <button className="listen" aria-label={t.listen}
          onClick={()=>say(won?praise+' '+fact:objective,lang,volume)}><Volume2/></button>}
      </div>
      <Board key={index} trial={trial} game={game} q={q} items={items} picked={picked} help={help} prefs={prefs} pick={pick}/>
      <div className={'garden-actions'+(won?' victory':'')}>
        {won?<><p role="status" className="hint fact">{fact}</p>
          <button ref={button} className="primary" data-advance="" onClick={advance}>
            {last?<><RotateCcw/>{t.again}</>:<>{t.next}<ArrowRight/></>}
          </button></>:<button className="hint coach" data-advance="" onClick={()=>showHint(trial)} aria-live="polite" aria-label={words[lang].help+', '+(help?retry:instruction)}>
          {tracking?<HandHint missingText={tr('Show your hand to the camera','舉起手，讓鏡頭看到','کیمرے کو ہاتھ دکھائیں')} instruction={help?retry:instruction}/>:<><Lightbulb/>{help?retry:instruction}</>}
        </button>}
      </div>
    </>}
  </div>
}
