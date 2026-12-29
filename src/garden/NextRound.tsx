import { ArrowRight, RotateCcw } from 'lucide-react'
import type { Ref } from 'react'
import { translate } from './language'
import { labels, type Preferences } from './rounds'
import { useAutoNext } from './useAutoNext'

type Props={
  ref:Ref<HTMLButtonElement>
  prefs:Preferences
  last:boolean
  paused:boolean
  advance:()=>void
  gesture:'dwell'|'pinch'
}

export function NextRound({ref,prefs,last,paused,advance,gesture}:Props){
  const t=labels[prefs.lang]
  const automatic=prefs.autoNext&&!last
  const fill=useAutoNext(automatic&&!paused,prefs.calm,advance)
  const description=translate(prefs.lang)(
    'The next round starts when the bar fills.',
    '進度條填滿後會自動開始下一題。',
    'پٹی بھرنے پر اگلا سوال خود شروع ہو جائے گا۔')
  return <button ref={ref} type="button" className="primary next-round"
    data-dwell={gesture==='dwell'?'':undefined} data-advance={gesture==='pinch'?'':undefined}
    aria-description={automatic?description:undefined} onClick={advance}>
    {last?<><RotateCcw/>{t.again}</>:<>{t.next}<ArrowRight/></>}
    {automatic&&<span className="next-track" aria-hidden="true"><span ref={fill}/></span>}
  </button>
}
