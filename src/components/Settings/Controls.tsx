import React from 'react';
import { useStore } from '../../store/useStore';
import { X, Check, Volume2, VolumeX, Eye, EyeOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ObjectSelector } from './ObjectSelector';
import { ROICalibrator } from './ROICalibrator';

interface ControlsProps {
  onClose: () => void;
}

export const Controls: React.FC<ControlsProps> = ({ onClose }) => {
  const { t, i18n } = useTranslation();
  const {
    appleSpeed, setAppleSpeed,
    appleSize, setAppleSize,
    language, setLanguage,
    highContrast, setHighContrast,
    quietMode, setQuietMode,
    visualTrail, setVisualTrail,
    soundVolume, setSoundVolume,
    pinchThreshold, setPinchThreshold,
    grabRadius, setGrabRadius,
    totalQuestions, setTotalQuestions
  } = useStore();

  const handleLanguageChange = (lang: string) => {
    setLanguage(lang);
    i18n.changeLanguage(lang);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-8 border-8 border-sen-green">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-4xl font-bold text-sen-green font-nunito">{t('settings.title')}</h2>
          <button
            onClick={onClose}
            className="btn-touch bg-slate-100 p-4 rounded-full hover:bg-slate-200 transition-colors"
            aria-label={t('settings.close_settings')}
          >
            <X size={32} />
          </button>
        </div>

        <div className="space-y-8">
          {/* ROI Calibration */}
          <ROICalibrator />

          {/* Object Selector */}
          <ObjectSelector />

          {/* Apple Speed */}
          <div className="space-y-4">
            <label className="text-2xl font-bold block">{t('settings.apple_speed')}: {appleSpeed}</label>
            <input
              type="range"
              min="1"
              max="10"
              value={appleSpeed}
              onChange={(e) => setAppleSpeed(parseInt(e.target.value))}
              className="w-full h-8 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sen-green"
            />
          </div>

          {/* Apple Size */}
          <div className="space-y-4">
            <label className="text-2xl font-bold block">{t('settings.apple_size')}: {appleSize}px</label>
            <input
              type="range"
              min="40"
              max="120"
              step="10"
              value={appleSize}
              onChange={(e) => setAppleSize(parseInt(e.target.value))}
              className="w-full h-8 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sen-green"
            />
          </div>

          {/* Pinch Threshold */}
          <div className="space-y-4">
            <label className="text-2xl font-bold block">{t('settings.pinchThreshold')}: {pinchThreshold}</label>
            <input
              type="range"
              min="10"
              max="100"
              value={pinchThreshold}
              onChange={(e) => setPinchThreshold(parseInt(e.target.value))}
              className="w-full h-8 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sen-green"
            />
          </div>

          {/* Grab Radius */}
          <div className="space-y-4">
            <label className="text-2xl font-bold block">{t('settings.grabRadius')}: {grabRadius}px</label>
            <input
              type="range"
              min="20"
              max="150"
              step="5"
              value={grabRadius}
              onChange={(e) => setGrabRadius(parseInt(e.target.value))}
              className="w-full h-8 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sen-green"
            />
          </div>

          {/* Total Questions */}
          <div className="space-y-4">
            <label className="text-2xl font-bold block">{t('settings.totalQuestions')}: {totalQuestions}</label>
            <input
              type="range"
              min="1"
              max="20"
              value={totalQuestions}
              onChange={(e) => setTotalQuestions(parseInt(e.target.value))}
              className="w-full h-8 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sen-green"
            />
          </div>

          {/* Accessibility Toggles */}
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setQuietMode(!quietMode)}
              className={`flex items-center justify-center gap-3 p-4 rounded-2xl border-4 transition-all ${
                quietMode ? 'bg-gray-100 border-gray-300' : 'bg-blue-50 border-blue-500'
              }`}
            >
              {quietMode ? <VolumeX /> : <Volume2 />}
              <span className="font-bold">{t('settings.quietMode')}</span>
            </button>

            <button
              onClick={() => setVisualTrail(!visualTrail)}
              className={`flex items-center justify-center gap-3 p-4 rounded-2xl border-4 transition-all ${
                visualTrail ? 'bg-yellow-50 border-yellow-500' : 'bg-gray-100 border-gray-300'
              }`}
            >
              {visualTrail ? <Eye /> : <EyeOff />}
              <span className="font-bold">{t('settings.visualTrail')}</span>
            </button>
          </div>

          {/* Sound Volume */}
          {!quietMode && (
            <div className="space-y-4">
              <label className="text-2xl font-bold block flex items-center gap-2">
                <Volume2 /> {t('settings.soundVolume')}: {Math.round(soundVolume)}%
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={soundVolume}
                onChange={(e) => setSoundVolume(parseFloat(e.target.value))}
                className="w-full h-8 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sen-green"
              />
            </div>
          )}

          {/* Language */}
          <div className="space-y-4">
            <label className="text-2xl font-bold block">{t('settings.language')}</label>
            <div className="flex flex-wrap gap-4">
              {['en', 'fr', 'zh', 'zh-CN', 'hi'].map((lang) => (
                <button
                  key={lang}
                  onClick={() => handleLanguageChange(lang)}
                  className={`flex-1 min-w-[80px] py-4 rounded-xl text-xl font-bold border-4 transition-all ${
                    language === lang 
                      ? 'bg-sen-green text-white border-sen-green' 
                      : 'bg-white text-slate-600 border-slate-200 hover:border-sen-green'
                  }`}
                >
                  {lang === 'zh-CN' ? '简' : lang.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* High Contrast Toggle */}
          <div className="flex items-center justify-between py-4 border-t border-slate-100">
            <label className="text-2xl font-bold">{t('settings.high_contrast')}</label>
            <button
              onClick={() => setHighContrast(!highContrast)}
              className={`w-20 h-10 rounded-full transition-colors relative ${
                highContrast ? 'bg-sen-green' : 'bg-slate-300'
              }`}
            >
              <div className={`absolute top-1 w-8 h-8 bg-white rounded-full transition-all ${
                highContrast ? 'left-11' : 'left-1'
              }`} />
            </button>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-8 bg-sen-green text-white py-6 rounded-2xl text-3xl font-bold shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-4"
        >
          <Check size={32} />
          {t('common.close')}
        </button>
      </div>
    </div>
  );
};
