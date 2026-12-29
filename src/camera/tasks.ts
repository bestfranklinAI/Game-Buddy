import { words } from '../garden/activities.ts'
import { translate, formula } from '../garden/language.ts'
import { finished, lesson, makeModel } from './maths.ts'
import { defaultShapes } from '../assets/shapes.ts'
import type { Range, Language } from '../garden/rounds'

export const games = [
  ['apple-catcher','Apple Catcher','接蘋果','#ed6466','سیب پکڑیں'],
  ['arithmetic-rain','Maths Rain','算術雨','#408cde','حساب کی بارش'],
  ['bubble-popper','Bubble Pop','泡泡樂','#8e72e9','بلبلے'],
  ['air-tracer','Air Tracer','空中畫畫','#22a69b','ہوا میں بنائیں'],
  ['counting-basket','Counting Basket','數數籃子','#ed9037','گنتی کی ٹوکری'],
  ['star-trails','Star Trails','星星連線','#7362dc','ستارے ملائیں'],
  ['mirror-wings','Mirror Wings','蝴蝶對稱','#ce659c','تتلی کے پر'],
  ['moon-shop','Moon Shop','月球小店','#815bcc','چاند کی دکان'],
  ['bee-pilot','Bee Pilot','蜜蜂導航','#d58c17','مکھی کی اڑان'],
  ['reef-rescue','Reef Rescue','海底救援','#1387ae','سمندری مہم'],
  ['panda-scales','Panda Scales','熊貓天秤','#e6774b','پانڈا ترازو'],
  ['tile-bloom','Tile Bloom','花田方格','#399b76','پھولوں کی کیاری'],
] as const

export type CameraGame=typeof games[number][0]

export function title(game:CameraGame, lang:Language) {
  return games.find(([id])=>game===id)![lang==='ur'?4:lang==='zh'?2:1]
}

function mix(items:number[]) {
  const copy=[...items]
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[copy[i],copy[j]]=[copy[j],copy[i]]
  }
  return copy
}

export function tracePath(shape:number) {
  const {points}=defaultShapes[shape]
  const nodes = points.length ? points.map(({x,y})=>[50+x*.76,50+y*.76]) :
    Array.from({length:10},(_,i)=>[50+38*Math.sin(i*Math.PI/5),50-38*Math.cos(i*Math.PI/5)])
  return [...nodes,nodes[0]]
}

export function task(game:CameraGame, level:Range, index:number, hard=false) {
  const easy=level===3
  const model=makeModel(game,easy?1:hard?3:2,index,mix)
  const base={model,hard,target:1, values:[] as number[], path:[] as number[][], answer:0, sum:'', group:0}
  if(model)return {...base,answer:model.answer,values:model.choices,group:0}
  if(game==='moon-shop'){
    const answer=(easy?[2,3,4]:hard?[24,37,46,53,68]:[7,9,12,14,18])[index%(easy?3:5)]
    return {...base,answer,values:easy?[1,2]:hard?[1,2,5,10]:[1,2,5]}
  }
  if(game==='bee-pilot'){
    const group=easy?2:hard?4:3
    const corners=mix([0,group-1,group*(group-1),group*group-1])
    const start=corners[0]
    const answer=hard?mix(Array.from({length:16},(_,i)=>i).filter(i=>i!==start&&i%4!==start%4&&Math.floor(i/4)!==Math.floor(start/4)))[0]:easy?corners[1]:group*group-1-start
    return {...base,group,answer,values:[start]}
  }
  if(game==='star-trails'){
    const step=hard?[4,6,7,8,9][index%5]:easy?1:[2,3,2,4,5][index%5]
    const target=easy?3:index===0?4:5
    const start=easy?1:step*(1+index%3)
    return {...base,target,values:mix(Array.from({length:target},(_,i)=>start+i*step))}
  }
  if(game==='air-tracer'){
    const answer=hard?[3,4,8,9,7][index%5]:easy?[0,1,5][index%3]:[6,7,2,5,6,7,1,6,7,2][index%10]
    const path=tracePath(answer)
    return {...base,answer,path,target:path.length}
  }
  if(game==='arithmetic-rain'){
    const a=easy?1:hard?12+Math.floor(Math.random()*17):4+Math.floor(Math.random()*6)
    const b=easy?1+index%2:hard?6+Math.floor(Math.random()*4):2+Math.floor(Math.random()*7)
    const answer=a+b
    const values=mix(easy?[2,3]:hard?[answer,answer-1,answer+1,answer-10]:[answer,answer-1,answer+1])
    return {...base,answer,values,sum:a+' + '+b}
  }
  if(game==='bubble-popper'){
    if(hard)return {...base,group:0,answer:[2,1,3,0,4][index%5],values:mix([0,1,2,3,4])}
    const groups=[[0,1,2,3,4],[5,6],[7]]
    const group=index%3
    const answer=mix(groups[group])[0]
    const others=mix(groups.flatMap((g,i)=>i===group?[]:g))
    return {...base,group,answer,values:mix([answer,...others.slice(0,easy?1:3)])}
  }
  const target=hard?[7,9,8,6,9][index%5]:easy?[2,1,3][index%3]:[4,5,6,4,6][index%5]
  const sum=easy?'':hard?'12 − '+(12-target):'2 + '+(target-2)
  const available=game==='counting-basket'?(hard?9:level):target
  return {...base,target,sum,values:Array.from({length:available},(_,i)=>i)}
}

export type Task=ReturnType<typeof task>

// The first point starts a trace. Only travelling between points draws a side.
// A circle uses invisible checkpoints along one continuous curve.
export function traceProgress(q:Task,visited:number,lang:Language){
  const tr=translate(lang)
  const curve=q.answer===2
  const sides=curve?0:q.path.length-1
  const drawn=Math.min(sides,Math.max(0,visited-1))
  const starting=visited===0
  const closing=visited===q.path.length-1
  const label=starting?tr('Start here','由這裏開始','یہاں سے شروع کریں'):
    closing?tr('Back to the start','回到起點','شروع کی جگہ واپس جائیں'):
    tr('Follow the yellow dot','跟著黃色圓點移動','پیلے نقطے کے ساتھ چلیں')
  const instruction=curve||starting||closing||drawn===0?label:
    tr(drawn+' of '+sides+' sides','已畫 '+drawn+' 條邊，共 '+sides+' 條',sides+' میں سے '+drawn+' ضلعے مکمل')
  return {curve,sides,drawn,starting,closing,label,instruction}
}

export function copy(game:CameraGame, q:Task, lang:Language, custom:boolean) {
  const zh=lang==='zh',ur=lang==='ur',tr=translate(lang)
  const shapes=ur?['مثلث','مربع','دائرہ','ستارہ','دل','لوزی','پانچ ضلعی شکل','چھ ضلعی شکل','جمع کا نشان','تیر']:zh?['三角形','正方形','圓形','星形','心形','菱形','五邊形','六邊形','十字形','箭嘴']:
    ['triangle','square','circle','star','heart','diamond','pentagon','hexagon','cross','arrow']
  const items=ur?['دائرہ','مربع','مثلث','ستارہ','دل','سیب','اسٹرابیری','بلی']:zh?['圓形','正方形','三角形','星形','心形','蘋果','士多啤梨','小貓']:
    ['circle','square','triangle','star','heart','apple','strawberry','cat']
  const group=(ur?['شکل','پھل','جانور']:zh?['形狀','水果','動物']:['a shape','a fruit','an animal'])[q.group]
  const object=ur?(custom?(q.target===1?'چیز':'چیزیں'):'سیب'):custom?(zh?'件物件':q.target===1?'item':'items'):(zh?'個蘋果':q.target===1?'apple':'apples')
  const amount=q.target+' '+object
  const request=q.sum?formula(q.sum,lang):amount
  switch(game){
    case 'panda-scales':
    case 'reef-rescue':
    case 'tile-bloom':
    case 'mirror-wings':return {...lesson(q.model!,lang,[],null),items}
    case 'moon-shop':return {
      goal:tr('Pay $'+q.answer,'付款 $'+q.answer,formula('$'+q.answer,lang)+' ادا کریں'),
      hint:tr('Pick coins to buy rocket fuel','選硬幣，買火箭燃料','ایندھن کے لیے سکے چنیں'),
      fact:tr('Exact change!','付得剛剛好！','بالکل صحیح رقم!'),items}
    case 'bee-pilot':return {
      goal:q.group===4?tr('Fly to ','飛到 ','یہاں جائیں ')+formula(coordinates(q.answer,q.group),lang):tr('Fly to the flower','飛到花朵上','پھول تک جائیں'),
      hint:tr('Move the bee with the arrows','用箭嘴移動蜜蜂','تیروں سے مکھی کو اڑائیں'),
      fact:tr('You found the flower!','蜜蜂找到了花朵！','پھول مل گیا!'),items}
    case 'star-trails':return {
      goal:tr('Link the stars in order','按順序連起星星','ستارے ترتیب سے ملائیں'),
      hint:tr('Pinch the smallest number first','由最小的數字開始，捏一下星星','پہلے سب سے چھوٹا عدد چنیں'),
      fact:[...q.values].sort((a,b)=>a-b).join(' → '),items}
    case 'apple-catcher':return {
      goal:tr('Catch '+request,'接住 '+request,request+' پکڑیں'),
      hint:tr('Pinch an object to catch it','捏一下就可以接住','انگوٹھا اور انگلی ملا کر پکڑیں'),
      fact:q.sum?q.sum+' = '+q.target:tr('You caught '+amount+'!','接到了 '+amount,amount+' پکڑ لیے!'),items}
    case 'arithmetic-rain':return {
      goal:q.sum+' = ?', hint:tr('Pinch the answer','捏一下正確的雨點','انگوٹھا اور انگلی ملا کر جواب چنیں'),
      fact:q.sum+' = '+q.answer,items}
    case 'bubble-popper':return {
      goal:q.hard?words[lang].clue[q.answer]:tr('Pop '+group,'找出'+group,group+' چنیں'),
      hint:tr('Pinch the matching bubble','捏一下合適的泡泡','انگوٹھا اور انگلی ملا کر بلبلا چنیں'),
      fact:q.hard?items[q.answer]+' · '+words[lang].clue[q.answer]:zh?items[q.answer]+'是'+group:items[q.answer][0].toUpperCase()+items[q.answer].slice(1)+' · '+group,items}
    case 'air-tracer':return {
      goal:tr('Trace the '+shapes[q.answer],'畫出'+shapes[q.answer],shapes[q.answer]+' بنائیں'),
      hint:tr('Follow the yellow dot','跟著黃色圓點移動','پیلے نقطے کے ساتھ چلیں'),
      fact:q.answer===2?tr('Circle · 0 straight sides','圓形沒有直邊','دائرے کی کوئی سیدھی لکیر نہیں'):
        shapes[q.answer]+' · '+traceProgress(q,q.target,lang).sides+tr(' sides',' 條邊',' ضلعے'),items}
    case 'counting-basket':return {
      goal:tr('Pack '+request,'放入 '+request,request+' رکھیں'),
      hint:tr('Pinch, move and release in the basket','捏住，移到籃子後放手','پکڑیں، ٹوکری تک لے جائیں اور چھوڑیں'),
      fact:q.sum?q.sum+' = '+q.target:tr(amount+' in the basket!','籃裏有 '+amount,'ٹوکری میں '+amount+'!'),items}
  }
}

// Mirrored coordinates must use the same crop as the full-screen video.
export function project(point:{x:number,y:number}, width:number,height:number,vw:number,vh:number) {
  const scale=Math.max(width/vw,height/vh)
  return {x:width/2+(.5-point.x)*vw*scale,y:height/2+(point.y-.5)*vh*scale}
}

export function coordinates(cell:number,side:number){
  return '('+cell%side+', '+(side-1-Math.floor(cell/side))+')'
}

export function beeMove(cell:number,side:number,direction:number) {
  const x=cell%side+[0,1,0,-1][direction]
  const y=Math.floor(cell/side)+[-1,0,1,0][direction]
  return x<0||x>=side||y<0||y>=side?cell:y*side+x
}

export function total(values:number[]) {
  return values.reduce((a,b)=>a+b,0)
}

export function solved(game:CameraGame,q:Task,picked:number[]) {
  if(q.model)return finished(q.model,picked)
  if(game==='moon-shop')return total(picked)===q.answer
  if(game==='bee-pilot')return picked[picked.length-1]===q.answer
  return picked.length===q.target
}
