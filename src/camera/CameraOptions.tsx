import '../i18n'
import { translate } from '../garden/language'
import { useLayoutEffect } from 'react'
import { useTranslation } from 'react-i18next'
import type { Language } from '../garden/rounds'
import { useStore } from '../store/useStore'
import { ObjectSelector } from '../components/Settings/ObjectSelector'
import { ROICalibrator } from '../components/Settings/ROICalibrator'

export default function CameraOptions({lang}:{lang:Language}) {
  const s=useStore()
  const tr=translate(lang)
  const {t,i18n}=useTranslation()
  useLayoutEffect(()=>{ void i18n.changeLanguage(lang) },[lang,i18n])
  const controls = [
    ['totalQuestions',s.questionCount,s.setQuestionCount,1,20,1],
    ['object_speed',s.objectSpeed,s.setObjectSpeed,1,10,1],
    ['apple_size',s.appleSize,s.setAppleSize,40,120,10],
    ['pinchThreshold',s.pinchThreshold,s.setPinchThreshold,10,100,1],
    ['grabRadius',s.grabRadius,s.setGrabRadius,20,150,5],
    ['soundVolume',s.soundVolume,s.setSoundVolume,0,100,5],
    ['motion',s.motionSensitivity,s.setMotionSensitivity,0,1,.1],
  ] as const
  return <details className="camera-options">
    <summary>{tr('Camera game settings','鏡頭遊戲設定','کیمرے کے کھیل کی ترتیبات')}</summary>
    {controls.map(([key,val,set,min,max,step])=><label key={key}>
      {key==='motion'?(tr('Hand smoothing','手勢平滑度','ہاتھ کی حرکت میں نرمی')):t('settings.'+key)} · {val}
      <input type="range" value={val} min={min} max={max} step={step} onChange={e=>set(Number(e.target.value))}/>
    </label>)}
    <ObjectSelector/>
    <ROICalibrator/>
    <button className="game-link" onClick={()=>s.setROI(0,480)}>{tr('Reset hand range','重設活動範圍','ہاتھ کی حد بحال کریں')}</button>
  </details>
}
