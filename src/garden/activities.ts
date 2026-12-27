import type { Activity, Language, Range } from './rounds'

export const worlds = ['garden','shapes','patterns','compare','fractions','time'] as const
export type World = typeof worlds[number]
export type Puzzle = Exclude<World,'garden'>
export type Game = Activity | Puzzle
export function isGarden(game: Game): game is Activity {
  return game === 'count' || game === 'add' || game === 'subtract'
}

export const words = {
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

// Time is represented as half-hour steps from midnight. Shapes use the order in shapesList.
export function puzzles(game:Puzzle, limit:Range) {
  const simple=limit===3
  const size=simple?2:3
  const shapes=shuffled([0,1,2,3,4])
  const hours=shuffled(Array.from({length:12},(_,i)=>i))
  const fractions=simple?[[1,2],[1,3],[2,3],[1,2],[2,3]]:[[1,2],[1,3],[2,3],[1,4],[3,4]]
  return Array.from({length:5},(_,i)=>{
    const base={sequence:[] as number[],parts:0,less:false,period:0}
    if(game==='shapes') {
      const answer=shapes[i]
      return {...base,answer,options:options(answer,shapes,size)}
    }
    if(game==='patterns') {
      const [a,b,c]=shuffled(shapes)
      const unit=simple || i<2 ? [a,b] : [[a,a,b],[a,b,b],[a,b,c]][i-2]
      const sequence=[...unit,...unit]
      const answer=sequence.pop()!
      return {...base,answer,sequence,period:unit.length,options:shuffled([...new Set([...unit,...shapes])].slice(0,size))}
    }
    if(game==='compare') {
      const bowls=shuffled(Array.from({length:limit},(_,j)=>j+1)).slice(0,2)
      const less=i%2===1
      return {...base,answer:less?Math.min(...bowls):Math.max(...bowls),options:bowls,less}
    }
    if(game==='time') {
      const answer=2*hours[i]+Number(!simple && i>=2)
      const choices=[answer,(answer+2)%24,simple || i===0?(answer+10)%24:answer^1]
      return {...base,answer,options:shuffled(choices.slice(0,size))}
    }
    const [answer,parts]=fractions[i]
    return {...base,answer,parts,options:Array.from({length:parts},(_,j)=>j)}
  })
}

export type Problem = ReturnType<typeof puzzles>[number]
export function timeLabel(value:number) {
  return (Math.floor(value/2)||12)+(value%2?':30':':00')
}

export function describe(game:Puzzle, q:Problem, lang:Language) {
  const w=words[lang]
  const {answer,options,parts}=q
  const zh=lang==='zh'
  switch(game) {
    case 'shapes':return {prompt:w.match,clue:w.clue[answer],fact:w.shapeWin+(zh?'':' ')+w.shapesList[answer]+'!'}
    case 'patterns':{
      const shape=w.shapesList[answer]
      return {
        prompt:w.pattern,
        clue:w.repeat+' '+q.period+(zh?' 個形狀。':' shapes.'),
        fact:zh?w.patternWin+shape+'！':'The '+shape+' '+w.patternWin,
      }
    }
    case 'compare':{
      const low=Math.min(...options), high=Math.max(...options)
      const fact=zh?(q.less?low+' 比 '+high+' 少':high+' 比 '+low+' 多'):(q.less?low+' is less than '+high:high+' is more than '+low)
      return {prompt:q.less?w.less:w.more,clue:w.count,fact}
    }
    case 'fractions':return {
      prompt:zh?'選 '+parts+' 塊中的 '+answer+' 塊':'Choose '+answer+' of '+parts+' slices',
      clue:zh?'每塊是 '+parts+' 分之一':'Each slice is 1/'+parts+' of the pizza.',
      fact:zh?'你選了 '+parts+' 分之 '+answer+' 個薄餅':answer+' of '+parts+' slices = '+answer+'/'+parts,
    }
    case 'time':return {prompt:w.clock,clue:answer%2?w.half:w.times,fact:w.timeWin+' '+timeLabel(answer)}
  }
}
export const swatches:Record<World,string>={
  garden:'#47af6a',shapes:'#8e72e9',patterns:'#378fe4',compare:'#f4963e',fractions:'#f16c75',time:'#28ada6',
}
