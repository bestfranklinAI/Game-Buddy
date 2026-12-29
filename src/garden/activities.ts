import { translate } from './language.ts'
import type { Activity, Language, Range } from './rounds'

export const worlds = ['garden','shapes','patterns','compare','fractions','time'] as const
export type World = typeof worlds[number]
export type Puzzle = Exclude<World,'garden'>
export type Game = Activity | Puzzle
export function isGarden(game: Game): game is Activity {
  return game === 'count' || game === 'add' || game === 'subtract'
}

export const words = {
  ur: {
    garden:'خرگوش کا باغ', shapes:'شکل ملائیں', patterns:'ترتیب کی ریل', compare:'کم یا زیادہ',
    fractions:'پیزا پارٹی', time:'وقت بتائیں', classic:'کیمرے کے کھیل', home:'گھر', voice:'بول کر مدد',
    level:'مشق کی سطح', easy:'آسان', regular:'درمیانی', language:'زبان چنیں',
    help:'اشارہ دکھائیں', match:'ویسی ہی شکل چنیں',
    pattern:'آگے کیا آئے گا؟', more:'کس میں زیادہ ہیں؟', less:'کس میں کم ہیں؟', clock:'کتنے بجے ہیں؟',
    left:'بایاں پیالہ', right:'دایاں پیالہ', fruit:'اسٹرابیریاں',
    times:'چھوٹی سوئی گھنٹہ بتاتی ہے۔', half:'بڑی سوئی 6 پر ہو تو 30 منٹ ہوتے ہیں۔',
    shapesList:['دائرہ','مربع','مثلث','ستارہ','دل'],
    clue:['گول، کوئی کونا نہیں','چار برابر ضلعے تلاش کریں','تین کونے گنیں','پانچ نوکیں تلاش کریں','اوپر دو گول قوسیں دیکھیں'],
    repeat:'پہلی', count:'ہر پیالے میں اسٹرابیریاں گنیں۔',
    shapeWin:'آپ نے ڈھونڈ لیا', patternWin:'اگلی شکل ہے', timeWin:'وقت صحیح بتایا!',
    good:['شاباش!', 'بالکل درست!', 'خوب سوچا!', 'بہت خوب!', 'پانچوں ستارے مل گئے!'],
    camera:'جواب کی طرف انگلی کر کے رکیں۔ ویڈیو اسی آلے پر رہتی ہے۔',
    simple:'سادہ ہوم اسکرین', moreGames:'مزید کھیل', previous:'واپس', lesson:'مہارت چنیں',
    result:'آپ نے نکالیں',
  },
  en: {
    garden:'Bunny Garden', shapes:'Shape Match', patterns:'Pattern Train', compare:'More or Less',
    fractions:'Pizza Party', time:'Tell the Time', classic:'Camera games', home:'Home', voice:'Spoken feedback',
    level:'Practice level', easy:'Gentle', regular:'Standard', language:'Choose language',
    help:'Show a hint', match:'Find the same shape',
    pattern:'What comes next?', more:'Which has more?', less:'Which has fewer?', clock:'What time is it?',
    left:'Left bowl', right:'Right bowl', fruit:'strawberries',
    times:'The short hand shows the hour.', half:'The long hand on 6 means 30 minutes.',
    shapesList:['circle','square','triangle','star','heart'],
    clue:['Round, with no corners','Look for four equal sides','Count three corners','Look for five points','Look for two curves at the top'],
    repeat:'Repeat the first', count:'Count the berries in each bowl.',
    shapeWin:'You matched the', patternWin:'comes next!', timeWin:'You read the clock!',
    good:['Great work!', 'You got it!', 'Nice thinking!', 'Well done!', 'All five stars!'],
    camera:'Point at an answer and hold still. Video stays on this device.',
    simple:'Simple home', moreGames:'More games', previous:'Back', lesson:'Choose a skill',
    result:'You picked',
  },
  zh: {
    garden:'小兔菜園', shapes:'形狀配對', patterns:'規律小火車', compare:'比一比', fractions:'薄餅派對',
    time:'認識時鐘', classic:'鏡頭遊戲', home:'首頁', voice:'語音提示', level:'練習程度', easy:'入門',
    regular:'標準', language:'選擇語言', help:'顯示提示',
    match:'找出一樣的形狀', pattern:'下一個是甚麼？', more:'哪碗比較多？', less:'哪碗比較少？',
    clock:'現在幾點？', left:'左邊的碗', right:'右邊的碗', fruit:'粒士多啤梨',
    times:'短針指向幾點？', half:'長針指著 6，代表 30 分鐘。', shapesList:['圓形','正方形','三角形','星形','心形'],
    clue:['圓圓的，沒有角','找出四條一樣長的邊','數數看，找出三個角','找出五個尖角','上面有兩道弧線'],
    repeat:'重複最前面的', count:'數一數每碗有多少粒。', shapeWin:'你配對了', patternWin:'下一個是',
    timeWin:'你懂得看時鐘了！', good:['做得好！','答對了！','想得好！','真棒！','集齊五顆星！'],
    camera:'用手指指著答案，停一停。影像只在這部裝置處理。',
    simple:'簡化首頁', moreGames:'更多遊戲', previous:'上一頁', lesson:'選擇練習', result:'你拔了',
  },
}

function shuffled<T>(items:T[]) {
  const copy = [...items]
  for(let i=copy.length-1; i>0; i--) {
    const j=Math.floor(Math.random()*(i+1))
    ;[copy[i],copy[j]]=[copy[j],copy[i]]
  }
  return copy
}

function options(answer:number, pool:number[], size:number) {
  return shuffled([answer,...shuffled(pool.filter(n=>n!==answer)).slice(0,size-1)])
}

// Clock values are minutes after twelve. Shapes use the order in shapesList.
export function puzzles(game:Puzzle, limit:Range, hard=false) {
  const simple=limit===3
  const size=simple?2:3
  const shapes=shuffled([0,1,2,3,4])
  const hours=shuffled(Array.from({length:12},(_,i)=>i))
  const fractions=hard?[[3,4],[2,5],[7,10],[3,5],[9,10]]:simple?[[1,2],[1,3],[2,3],[1,2],[2,3]]:[[1,4],[2,3],[3,4],[2,5],[4,5]]
  return Array.from({length:5},(_,i)=>{
    const base={hard,sequence:[] as number[],parts:0,less:false,period:0}
    if(game==='shapes') {
      const answer=shapes[i]
      return {...base,answer,options:options(answer,hard&&[3,4,2].includes(answer)?[3,4,2]:shapes,size)}
    }
    if(game==='patterns') {
      const [a,b,c]=shuffled(shapes)
      const unit=hard?[[a,b,c,b],[a,a,b,c],[a,b,a,c],[a,b,c,c],[a,b,b,c]][i]:simple?[a,b]:[[a,a,b],[a,b,b],[a,b,c]][i%3]
      const sequence=[...unit,...unit]
      const answer=sequence.pop()!
      return {...base,answer,sequence,period:unit.length,options:shuffled([...new Set([...unit,...shapes])].slice(0,size))}
    }
    if(game==='compare') {
      const bowls=hard?shuffled([6+i,7+i]):simple?shuffled([1,2,3]).slice(0,2):shuffled([3+i%3,4+i%3])
      const less=i%2===1
      return {...base,answer:less?Math.min(...bowls):Math.max(...bowls),options:bowls,less}
    }
    if(game==='time') {
      const minute=simple?0:(hard?[5,25,40,55,35]:[30,15,45,30,15])[i]
      const answer=60*hours[i]+minute
      const choices=[answer,(answer+60)%720,(answer+(hard?5:15))%720]
      return {...base,answer,options:shuffled(choices.slice(0,size))}
    }
    const [answer,parts]=fractions[i]
    return {...base,answer,parts,options:Array.from({length:parts},(_,j)=>j)}
  })
}

export type Problem = ReturnType<typeof puzzles>[number]
export function timeLabel(value:number) {
  return (Math.floor(value/60)||12)+':'+String(value%60).padStart(2,'0')
}

export function describe(game:Puzzle, q:Problem, lang:Language) {
  const w=words[lang]
  const {answer,options,parts}=q
  const zh=lang==='zh',ur=lang==='ur'
  switch(game) {
    case 'shapes':return {prompt:q.hard?w.clue[answer]:w.match,clue:w.clue[answer],fact:w.shapeWin+(zh?'':' ')+w.shapesList[answer]+'!'}
    case 'patterns':{
      const shape=w.shapesList[answer]
      return {
        prompt:w.pattern,
        clue:w.repeat+' '+q.period+(ur?' شکلیں دہرائیں۔':zh?' 個形狀。':' shapes.'),
        fact:ur?w.patternWin+' '+shape:zh?w.patternWin+shape+'！':'The '+shape+' '+w.patternWin,
      }
    }
    case 'compare':{
      const low=Math.min(...options), high=Math.max(...options)
      const fact=q.less?low+' < '+high:high+' > '+low
      return {prompt:q.hard?(q.less?'? < '+high:'? > '+low):q.less?w.less:w.more,clue:q.hard?(q.less?w.less:w.more):w.count,fact}
    }
    case 'fractions':return {
      prompt:ur?(q.hard?Math.round(100*answer/parts)+'% بنائیں':parts+' میں سے '+answer+' ٹکڑے چنیں'):q.hard?(zh?'選出 ':'Make ')+Math.round(100*answer/parts)+'%':zh?'選 '+parts+' 塊中的 '+answer+' 塊':'Choose '+answer+' of '+parts+' slices',
      clue:q.hard?'1/'+parts+' = '+100/parts+'%':ur?'ہر ٹکڑا پیزا کا 1/'+parts+' حصہ ہے۔':zh?'每塊是 '+parts+' 分之一':'Each slice is 1/'+parts+' of the pizza.',
      fact:q.hard?answer+'/'+parts+' = '+Math.round(100*answer/parts)+'%':ur?answer+'/'+parts+' پیزا چنا':zh?'你選了 '+parts+' 分之 '+answer+' 個薄餅':answer+' of '+parts+' slices = '+answer+'/'+parts,
    }
    case 'time':{
      const min=answer%60
      const clue=min===0?w.times:min===30?w.half:translate(lang)(
        'Long hand on '+min/5+'. Count in fives.',
        '長針指向 '+min/5+'，每格數 5 分鐘',
        'بڑی سوئی '+min/5+' پر ہے۔ پانچ پانچ گنیں۔')
      return {prompt:w.clock,clue,fact:w.timeWin+' '+timeLabel(answer)}
    }
  }
}
export const swatches:Record<World,string>={
  garden:'#47af6a',shapes:'#8e72e9',patterns:'#378fe4',compare:'#f4963e',fractions:'#f16c75',time:'#28ada6',
}
