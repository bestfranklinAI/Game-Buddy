import { defaultShapes } from '../assets/shapes.ts'
import type { Range, Language } from '../garden/rounds'

export const games = [
  ['apple-catcher','Apple Catcher','接蘋果','#ed6466'],
  ['arithmetic-rain','Maths Rain','算術雨','#408cde'],
  ['bubble-popper','Bubble Pop','泡泡樂','#8e72e9'],
  ['air-tracer','Air Tracer','空中畫畫','#22a69b'],
  ['counting-basket','Counting Basket','數數籃子','#ed9037'],
  ['star-trails','Star Trails','星星連線','#7362dc'],
] as const

export type CameraGame=typeof games[number][0]

export function title(game:CameraGame, lang:Language) {
  return games.find(([id])=>game===id)![lang==='zh'?2:1]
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

export function task(game:CameraGame, level:Range, index:number) {
  const easy=level===3
  const base={target:1, values:[] as number[], path:[] as number[][], answer:0, sum:'', group:0}
  if(game==='star-trails'){
    const step=easy?1:[1,1,2,2,5][index%5]
    const target=easy?3:index===0?4:5
    const start=easy?1:[1,6,2,1,5][index%5]
    return {...base,target,values:mix(Array.from({length:target},(_,i)=>start+i*step))}
  }
  if(game==='air-tracer'){
    const answer=easy?[0,1,5][index%3]:[0,1,2,6,3,5,4,7,9,8][index%10]
    const path=tracePath(answer)
    return {...base,answer,path,target:path.length}
  }
  if(game==='arithmetic-rain'){
    const answer=2+Math.floor(Math.random()*(easy?2:9))
    const a=Math.max(1,answer-5)+Math.floor(Math.random()*(Math.min(5,answer-1)-Math.max(1,answer-5)+1))
    const values=mix(easy?[2,3]:[answer,answer-1,answer===10?8:answer+1])
    return {...base,answer,values,sum:a+' + '+(answer-a)}
  }
  if(game==='bubble-popper'){
    const groups=[[0,1,2,3,4],[5,6],[7]]
    const group=index%3
    const answer=mix(groups[group])[0]
    const others=mix(groups.flatMap((g,i)=>i===group?[]:g))
    return {...base,group,answer,values:mix([answer,...others.slice(0,easy?1:2)])}
  }
  const target=easy?[2,1,3][index%3]:[3,2,4,5,6][index%5]
  return {...base,target,values:Array.from({length:game==='counting-basket'?level:target},(_,i)=>i)}
}

export type Task=ReturnType<typeof task>

export function copy(game:CameraGame, q:Task, lang:Language, custom:boolean) {
  const zh=lang==='zh'
  const shapes=zh?['三角形','正方形','圓形','星形','心形','菱形','五邊形','六邊形','十字形','箭嘴']:
    ['triangle','square','circle','star','heart','diamond','pentagon','hexagon','cross','arrow']
  const items=zh?['圓形','正方形','三角形','星形','心形','蘋果','士多啤梨','小貓']:
    ['circle','square','triangle','star','heart','apple','strawberry','cat']
  const group=(zh?['形狀','水果','動物']:['a shape','a fruit','an animal'])[q.group]
  const object=custom?(zh?'件物件':q.target===1?'item':'items'):(zh?'個蘋果':q.target===1?'apple':'apples')
  const amount=q.target+' '+object
  switch(game){
    case 'star-trails':return {
      goal:zh?'按順序連起星星':'Link the stars in order',
      hint:zh?'由最小的數字開始，捏一下星星':'Pinch the smallest number first',
      fact:[...q.values].sort((a,b)=>a-b).join(' → '),items}
    case 'apple-catcher':return {
      goal:zh?'接住 '+amount:'Catch '+amount,
      hint:zh?'指著物件就可以接住':'Point at an object to catch it',
      fact:zh?'接到了 '+amount:'You caught '+amount+'!',items}
    case 'arithmetic-rain':return {
      goal:q.sum+' = ?', hint:zh?'指著正確的雨點':'Point at the answer',
      fact:q.sum+' = '+q.answer,items}
    case 'bubble-popper':return {
      goal:zh?'找出'+group:'Pop '+group, hint:zh?'指著合適的泡泡':'Point at the matching bubble',
      fact:zh?items[q.answer]+'是'+group:items[q.answer][0].toUpperCase()+items[q.answer].slice(1)+' · '+group,items}
    case 'air-tracer':return {
      goal:zh?'畫出'+shapes[q.answer]:'Trace the '+shapes[q.answer],
      hint:zh?'跟著黃色圓點移動':'Follow the yellow dot',
      fact:zh?'畫好了'+shapes[q.answer]:'You traced the '+shapes[q.answer]+'!',items}
    case 'counting-basket':return {
      goal:zh?'放入 '+amount:'Pack '+amount,
      hint:zh?'捏住，移到籃子後放手':'Pinch, move and release in the basket',
      fact:zh?'籃裏有 '+amount:amount+' in the basket!',items}
  }
}

// Mirrored coordinates must use the same crop as the full-screen video.
export function project(point:{x:number,y:number}, width:number,height:number,vw:number,vh:number) {
  const scale=Math.max(width/vw,height/vh)
  return {x:width/2+(.5-point.x)*vw*scale,y:height/2+(point.y-.5)*vh*scale}
}
