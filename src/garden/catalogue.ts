import { games, type CameraGame } from '../camera/tasks.ts'
import { worlds, type World, type Game } from './activities.ts'
import { translate } from './language.ts'
import type { Language } from './rounds'

export type CardId=World|CameraGame
export type PlayId=Game|CameraGame

export function catalogue(lang:Language){
  const tr=translate(lang)
  return [
    {title:tr('Numbers & counting','數字與計算','اعداد اور گنتی'),ids:['garden','apple-catcher','compare','counting-basket','star-trails','arithmetic-rain']},
    {title:tr('Shapes & patterns','形狀與規律','شکلیں اور ترتیب'),ids:['shapes','patterns','mirror-wings','air-tracer','bubble-popper','bee-pilot']},
    {title:tr('Maths adventures','數學探險','ریاضی کی مہمات'),ids:['fractions','time','moon-shop','tile-bloom','reef-rescue','panda-scales']},
  ] satisfies {title:string,ids:CardId[]}[]
}

export function isCameraGame(id:unknown):id is CameraGame{
  return games.some(([key])=>key===id)
}

export function isPlayId(id:unknown):id is PlayId{
  return isCameraGame(id)||worlds.some(key=>key!=='garden'&&key===id)||id==='count'||id==='add'||id==='subtract'
}

