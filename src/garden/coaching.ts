import { translate, formula } from './language.ts'
import { words, type Problem, type Puzzle } from './activities.ts'
import type { Activity, Language } from './rounds'

// Each addend gets a separate group. Subtraction crosses out the last counters.
export function counters(expression:string){
  const [start,...take]=expression.split(' − ')
  const groups=start.split(' + ').flatMap((n,i)=>Array<number>(Number(n)).fill(i))
  const left=take.reduce((n,v)=>n-Number(v),groups.length)
  return groups.map((group,i)=>({group,removed:i>=left}))
}

export function carrotHint(game:Activity,count:number,target:number,lang:Language){
  const tr=translate(lang)
  if(count>target)return tr('Put back '+(count-target),'放回 '+(count-target)+' 個', (count-target)+' واپس رکھیں')
  if(count===target)return tr('Check your count','核對數量','گنتی چیک کریں')
  if(game==='subtract')return tr('Count the dots left','數沒有劃掉的點','باقی نقطے گنیں')
  if(game==='add')return tr('Count all the dots','把各組圓點加起來','سارے نقطے گنیں')
  return tr('One carrot per dot','每點一個紅蘿蔔','ہر نقطے کے لیے ایک گاجر')
}

export function puzzleStep(game:Puzzle,q:Problem,count:number,lang:Language){
  const tr=translate(lang)
  const w=words[lang]
  switch(game){
    case 'shapes':return w.shapesList[q.answer]+' · '+w.clue[q.answer]
    case 'patterns':return q.sequence.slice(0,q.period).map(i=>w.shapesList[i]).join(' → ')
    case 'compare':return formula(q.options.join(q.options[0]>q.options[1]?' > ':' < '),lang)+'  '+(q.less?w.less:w.more)
    case 'time':{
      const h=Math.floor(q.answer/2)||12
      const min=q.answer%2?30:0
      return tr('Hour '+h+' · '+min+' minutes','時針 '+h+' 時，分針 '+min+' 分',h+' بج کر '+min+' منٹ')
    }
    case 'fractions':return formula(count+'/'+q.parts+' + ? = '+q.answer+'/'+q.parts,lang)
  }
}
