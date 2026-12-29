import { translate } from '../garden/language.ts'
import type { Language } from '../garden/rounds'

type Problem =
  | {kind:'mirror', slots:number, spots:number[], operation:'+'|'×'|'÷'}
  | {kind:'dive', start:number, jump:number}
  | {kind:'balance', boxes:number, extra:number, weight:number}
  | {kind:'tiles', columns:number, area:number, operation:'+'|'×'|'÷'}

export type Model = Problem & { answer:number, choices:number[] }

function choices(answer:number,easy:boolean,mix:(a:number[])=>number[]){
  const near=[answer-1,answer+1,answer-2,answer+2].filter(n=>n>0)
  return mix([answer,...near.slice(0,easy?1:2)])
}

export function makeModel(game:string,level:number,index:number,mix:(a:number[])=>number[]):Model|null {
  const easy=level===1, hard=level===3
  const i=index%5
  if(game==='mirror-wings'){
    const slots=easy?2:hard?6:4
    const n=(easy?[1,2,1,2,2]:hard?[4,3,5,4,5]:[2,3,2,3,4])[i]
    const spots=mix(Array.from({length:slots},(_,j)=>j)).slice(0,n)
    const answer=hard?n:2*n
    return {kind:'mirror',slots,spots,operation:easy?'+':hard?'÷':'×',answer,choices:choices(answer,easy,mix)}
  }
  if(game==='reef-rescue'){
    // Five large landing points keep the number line touchable on small screens.
    const first=easy?0:hard?-2:[8,17,26,38,49][i]
    const [from,to]=(easy?[[0,1],[1,3],[2,3],[1,4],[0,2]]:
      hard?[[3,1],[0,3],[4,1],[1,4],[3,0]]:[[4,2],[1,4],[3,1],[0,3],[4,0]])[i]
    return {kind:'dive',start:first+from,jump:to-from,answer:first+to,
      choices:Array.from({length:5},(_,j)=>j+first)}
  }
  if(game==='panda-scales'){
    const boxes=hard?[2,3,2,3,2][i]:1
    const extra=(easy?[1,2,1,1,2]:hard?[7,8,6,9,5]:[4,6,7,5,8])[i]
    const answer=(easy?[2,1,3,2,3]:hard?[7,6,9,8,7]:[6,7,8,9,5])[i]
    return {kind:'balance',boxes,extra,weight:boxes*answer+extra,answer,choices:choices(answer,easy,mix)}
  }
  if(game==='tile-bloom'){
    const columns=easy?2:(hard?[6,7,8,9,7]:[4,5,6,4,5])[i]
    const answer=(easy?[2,3,2,3,2]:hard?[5,6,4,5,7]:[3,4,3,5,4])[i]
    return {kind:'tiles',columns,area:columns*answer,operation:easy?'+':hard?'÷':'×',
      answer,choices:choices(answer,easy,mix)}
  }
  return null
}

export function building(m:Model,picked:number[]) {
  return m.kind==='mirror' && picked.length<m.spots.length
}

// Spot IDs and numerical answers may be equal. They belong to different stages.
export function accepts(m:Model,picked:number[],value:number){
  if(m.kind==='mirror'&&building(m,picked))return m.spots.includes(value)&&!picked.includes(value)
  return value===m.answer
}

export function finished(m:Model,picked:number[]){
  const before=m.kind==='mirror'?m.spots.length:0
  return picked.length===before+1&&picked[before]===m.answer
}

export function lesson(m:Model,lang:Language,picked:number[],trial:number|null){
  const zh=lang==='zh'
  const label=translate(lang)
  const a=m.answer
  const more=trial!==null&&trial<a
  switch(m.kind){
    case 'mirror':{
      const n=m.spots.length
      const each=m.operation==='÷'
      const expression=each?2*n+' ÷ 2':m.operation==='×'?'2 × '+n:n+' + '+n
      const prompt=each?label('How many on each wing?','每邊有幾點？','ہر پر پر کتنے نقطے ہیں؟'):label('How many spots in all?','兩邊共有幾點？','کل کتنے نقطے ہیں؟')
      return {
        goal:building(m,picked)?label('Match the wings','配對翅膀上的點','دونوں پر ملائیں'):expression+' = ?',
        hint:building(m,picked)?label('Copy the purple spots','在另一邊配上紫點','دوسرے پر پر بھی جامنی نقطے لگائیں'):prompt,
        retry:building(m,picked)?label('Match the distance from the middle','找出離中線一樣遠的點','درمیان سے برابر فاصلے پر نقطہ چنیں'):each?label('Count just one wing','只數一邊的點','ایک پر کے نقطے گنیں'):label('Count both wings together','把兩邊的點加起來','دونوں پروں کے نقطے گنیں'),
        fact:expression+' = '+a,
      }
    }
    case 'dive':{
      const expression=String(m.start).replace('-','−')+(m.jump<0?' − ':' + ')+Math.abs(m.jump)
      const direction=m.jump>0?label('right','向右','دائیں'):label('left','向左','بائیں')
      const steps=Math.abs(m.jump)
      return {goal:expression+' = ?',hint:label('Where will the sub land?','潛艇會到哪個數字？','آبدوز کہاں پہنچے گی؟'),
        retry:lang==='ur'?steps+' قدم '+direction+' جائیں':zh?direction+'跳 '+steps+' 格':'Jump '+steps+(steps===1?' step ':' steps ')+direction,
        fact:expression+' = '+String(a).replace('-','−')}
    }
    case 'balance':{
      const boxes=m.boxes===1?'?':m.boxes+'x'
      const end=' + '+m.extra+' = '+m.weight
      const remaining=m.weight-m.extra
      const retry=m.boxes===1?m.weight+' − '+m.extra+' = ?':
        m.weight+' − '+m.extra+' = '+remaining+' → '+remaining+' ÷ '+m.boxes+' = ?'
      return {goal:boxes+end,hint:m.boxes===1?label('Balance the scales','令天秤平衡','ترازو برابر کریں'):label('Find x in each box','每個盒子的 x 是多少？','ہر ڈبے میں x کی قیمت کیا ہے؟'),
        retry,fact:(m.boxes===1?'':m.boxes+' × ')+a+end}
    }
    case 'tiles':{
      const goal=m.operation==='+'?label('Grow '+m.area+' flowers','種 '+m.area+' 朵花',m.area+' پھول اگائیں'):
        m.operation==='×'?'? × '+m.columns+' = '+m.area:m.area+' ÷ '+m.columns+' = ?'
      const fact=m.operation==='+'?Array(a).fill(m.columns).join(' + ')+' = '+m.area:
        m.operation==='×'?a+' × '+m.columns+' = '+m.area:m.area+' ÷ '+m.columns+' = '+a
      return {goal,hint:label('How many rows of '+m.columns+'?', '每行 '+m.columns+' 朵，要幾行？','ہر قطار میں '+m.columns+'، کتنی قطاریں؟'),
        retry:trial===null?label('Add '+m.columns+' for each row','每行加 '+m.columns,'ہر قطار کے لیے '+m.columns+' جمع کریں'):
          trial*m.columns+(more?' < ':' > ')+m.area+'  '+(more?label('Add rows','增加行數','قطاریں بڑھائیں'):label('Take rows away','減少行數','قطاریں کم کریں')),fact}
    }
  }
}

