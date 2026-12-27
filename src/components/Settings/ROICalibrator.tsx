import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore, usePointer } from '../../store/useStore';
import { Target, ArrowUp, ArrowDown, Check } from 'lucide-react';

export const ROICalibrator: React.FC = () => {
  const { t } = useTranslation();
  const { roiHigh, roiLow, setROIHigh, setROILow } = useStore();
  const { handY, handActive } = usePointer();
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
    <div className="bg-slate-50 p-4 md:p-6 rounded-3xl border-2 md:border-4 border-slate-200 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg md:text-xl font-bold text-slate-700 flex items-center gap-2">
          <Target className="text-blue-500 w-5 h-5 md:w-6 md:h-6" />
          {t('settings.roiCalibration')}
        </h3>
        {step === 'idle' ? (
          <button
            onClick={startCalibration}
            className="bg-blue-500 text-white px-3 py-1.5 md:px-4 md:py-2 rounded-xl font-bold hover:bg-blue-600 transition-colors text-sm md:text-base"
          >
            {t('settings.calibrate')}
          </button>
        ) : (
          <div className="flex items-center gap-2 text-blue-600 font-bold animate-pulse text-sm md:text-base">
            {step === 'high' ? <ArrowUp className="w-4 h-4 md:w-6 md:h-6" /> : <ArrowDown className="w-4 h-4 md:w-6 md:h-6" />}
            {t(`settings.step_${step}`)}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 md:gap-4">
        <div className="bg-white p-3 md:p-4 rounded-2xl border-2 border-slate-100">
          <div className="text-[10px] md:text-xs text-slate-400 uppercase font-bold">{t('settings.roiHigh')}</div>
          <div className="text-lg md:text-2xl font-black text-slate-700">{Math.round(roiHigh)}px</div>
        </div>
        <div className="bg-white p-3 md:p-4 rounded-2xl border-2 border-slate-100">
          <div className="text-[10px] md:text-xs text-slate-400 uppercase font-bold">{t('settings.roiLow')}</div>
          <div className="text-lg md:text-2xl font-black text-slate-700">{Math.round(roiLow)}px</div>
        </div>
      </div>

      {step !== 'idle' && (
        <button
          onClick={step === 'high' ? captureHigh : captureLow}
          disabled={!handActive}
          className={`w-full py-3 md:py-4 rounded-2xl text-lg md:text-xl font-bold shadow-lg transition-all flex items-center justify-center gap-2 md:gap-3 ${
            handActive 
              ? 'bg-green-500 text-white hover:scale-[1.02]' 
              : 'bg-slate-300 text-slate-500 cursor-not-allowed'
          }`}
        >
          <Check className="w-5 h-5 md:w-6 md:h-6" />
          {t('settings.capture')}
        </button>
      )}

      <p className="text-xs md:text-sm text-slate-500 italic">
        {t('settings.roiDescription')}
      </p>
    </div>
  );
};
