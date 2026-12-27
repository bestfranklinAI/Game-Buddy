import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import type { Language } from '../garden/rounds'
import { useStore } from '../store/useStore'
import { ObjectSelector } from '../components/Settings/ObjectSelector'
import { ROICalibrator } from '../components/Settings/ROICalibrator'

export default function CameraOptions({lang}:{lang:Language}) {
  const s=useStore()
  const {t,i18n}=useTranslation()
  useEffect(()=>{ void i18n.changeLanguage(lang) },[lang,i18n])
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
    <summary>{lang==='zh'?'鏡頭遊戲設定':'Camera game settings'}</summary>
    {controls.map(([key,val,set,min,max,step])=><label key={key}>
      {key==='motion'?(lang==='zh'?'手勢平滑度':'Hand smoothing'):t('settings.'+key)} · {val}
      <input type="range" value={val} min={min} max={max} step={step} onChange={e=>set(Number(e.target.value))}/>
    </label>)}
    <ObjectSelector/>
    <ROICalibrator/>
    <button className="game-link" onClick={()=>s.setROI(0,480)}>{lang==='zh'?'重設活動範圍':'Reset hand range'}</button>
  </details>
}
