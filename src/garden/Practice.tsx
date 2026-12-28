import { words } from './activities'
import { translate } from './language'
import type { Difficulty, Preferences } from './rounds'
import type { CSSProperties } from 'react'

const levels:Difficulty[]=['grow','gentle','standard','challenge']
export type ChangeLevel=(level:Difficulty)=>void

export function Practice({prefs,change}:{prefs:Preferences,change:ChangeLevel}){
  const {lang,difficulty}=prefs
  const tr=translate(lang),w=words[lang]
  const names=[tr('Step up','逐步升級','بتدریج'),w.easy,w.regular,tr('Challenge','挑戰','مشکل')]
  const value=levels.indexOf(difficulty)
  return <div className="practice" style={{'--level':value} as CSSProperties}>
    <span className="practice-label">{w.level}</span>
    <div className="practice-scale">
      <div className="level-line" aria-hidden="true">
        {levels.map((level,i)=><i key={level} className={i<=value?'filled':''}/>)}
      </div>
      <input type="range" min="0" max="3" step="1" value={value}
        onChange={e=>change(levels[e.currentTarget.valueAsNumber])}
        aria-label={w.level} aria-valuetext={names[value]}/>
      {levels.map((level,i)=><button key={level} type="button" tabIndex={-1}
        aria-pressed={value===i} onClick={()=>change(level)}>{names[i]}</button>)}
    </div>
  </div>
}
