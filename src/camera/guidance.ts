import { formula, translate } from '../garden/language.ts'
import type { Language } from '../garden/rounds'
import { lesson } from './maths.ts'
import { total, type CameraGame, type Task } from './tasks.ts'

// Travel along one axis at a time. The origin on the labelled grid is bottom left.
export function beeStep(q:Task,picked:number[]){
  const from=picked.at(-1)??q.values[0]
  const dx=q.answer%q.group-from%q.group
  const dy=Math.floor(q.answer/q.group)-Math.floor(from/q.group)
  return {direction:dx?(dx>0?1:3):(dy>0?2:0),distance:Math.abs(dx||dy)}
}

export function nextCoin(q:Task,picked:number[]){
  const left=q.answer-total(picked)
  return Math.max(...q.values.filter(v=>v<=left))
}

export function guide(game:CameraGame,q:Task,picked:number[],lang:Language,trial:number|null){
  const tr=translate(lang)
  if(q.model)return lesson(q.model,lang,picked,trial).retry
  switch(game){
    case 'bee-pilot':{
      const {direction,distance}=beeStep(q,picked)
      const way=tr(['up','right','down','left'][direction],['上','右','下','左'][direction],['اوپر','دائیں','نیچے','بائیں'][direction])
      return tr('Move '+distance+(distance===1?' square ':' squares ')+way,'向'+way+'移動 '+distance+' 格',distance+' خانے '+way+' جائیں')
    }
    case 'moon-shop':{
      const left=q.answer-total(picked)
      return tr('Which coin fits $'+left+' or less?','哪個硬幣不超過 $'+left+'？',formula('$'+left,lang)+' یا اس سے کم کا سکہ چنیں')
    }
    case 'star-trails':{
      const values=[...q.values].sort((a,b)=>a-b)
      const step=values[1]-values[0]
      return picked.length?tr('Add '+step+' to the last star','上一顆星加 '+step,'پچھلے ستارے میں '+step+' جمع کریں'):
        tr('Start with the smallest number','由最小的數字開始','سب سے چھوٹے عدد سے شروع کریں')
    }
    case 'bubble-popper':return q.hard?tr('Trace the outline and count the corners','沿外框數一數角','شکل کے کنارے پر کونے گنیں'):[
      tr('Look for a circle, corners or points','找找圓形、有角或尖頂的圖形','دائرہ، کونے یا نوکیں تلاش کریں'),
      tr('Which one grows on a plant?','哪一個在植物上生長？','کون سا پودے پر اگتا ہے؟'),
      tr('Which one has whiskers?','哪一個有鬍鬚？','کس کی مونچھیں ہیں؟'),
    ][q.group]
    case 'arithmetic-rain':{
      const start=q.sum.split(' ')[0]
      return tr('Start at '+start+'. Count on the orange dots.','從 '+start+' 開始，接着數橙點',start+' سے شروع کریں، نارنجی نقطے آگے گنیں')
    }
    case 'air-tracer':return q.answer===2?tr('Follow the curve. No corners!','沿着曲線畫，圓形沒有角','گول لکیر پر چلیں۔ کوئی کونا نہیں!'):
      tr('Count one side between each pair of dots','每連接兩點，數一條邊','ہر دو نقطوں کے درمیان ایک ضلع گنیں')
    default:return formula(picked.length+' + ? = '+q.target,lang)+'  '+tr('How many more?','還差多少個？','مزید کتنے؟')
  }
}
