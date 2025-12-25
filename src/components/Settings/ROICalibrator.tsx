import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore } from '../../store/useStore';
import { Target, ArrowUp, ArrowDown, Check } from 'lucide-react';

export const ROICalibrator: React.FC = () => {
  const { t } = useTranslation();
  const { roiHigh, roiLow, setROIHigh, setROILow, handY, handActive } = useStore();
  const [step, setStep] = useState<'idle' | 'high' | 'low'>('idle');

  const startCalibration = () => setStep('high');

  const captureHigh = () => {
    if (handActive) {
      setROIHigh(handY);
      setStep('low');
    }
  };

  const captureLow = () => {
    if (handActive) {
      setROILow(handY);
      setStep('idle');
    }
  };

  return (
    <div className="bg-slate-50 p-6 rounded-3xl border-4 border-slate-200 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold text-slate-700 flex items-center gap-2">
          <Target className="text-blue-500" />
          {t('settings.roiCalibration')}
        </h3>
        {step === 'idle' ? (
          <button
            onClick={startCalibration}
            className="bg-blue-500 text-white px-4 py-2 rounded-xl font-bold hover:bg-blue-600 transition-colors"
          >
            {t('settings.calibrate')}
          </button>
        ) : (
          <div className="flex items-center gap-2 text-blue-600 font-bold animate-pulse">
            {step === 'high' ? <ArrowUp /> : <ArrowDown />}
            {t(`settings.step_${step}`)}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-2xl border-2 border-slate-100">
          <div className="text-xs text-slate-400 uppercase font-bold">{t('settings.roiHigh')}</div>
          <div className="text-2xl font-black text-slate-700">{Math.round(roiHigh)}px</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border-2 border-slate-100">
          <div className="text-xs text-slate-400 uppercase font-bold">{t('settings.roiLow')}</div>
          <div className="text-2xl font-black text-slate-700">{Math.round(roiLow)}px</div>
        </div>
      </div>

      {step !== 'idle' && (
        <button
          onClick={step === 'high' ? captureHigh : captureLow}
          disabled={!handActive}
          className={`w-full py-4 rounded-2xl text-xl font-bold shadow-lg transition-all flex items-center justify-center gap-3 ${
            handActive 
              ? 'bg-green-500 text-white hover:scale-[1.02]' 
              : 'bg-slate-300 text-slate-500 cursor-not-allowed'
          }`}
        >
          <Check />
          {t('settings.capture')}
        </button>
      )}

      <p className="text-sm text-slate-500 italic">
        {t('settings.roiDescription')}
      </p>
    </div>
  );
};
