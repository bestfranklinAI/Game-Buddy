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
    objectSpeed, setObjectSpeed,
    appleSize, setAppleSize,
    language, setLanguage,
    highContrast, setHighContrast,
    quietMode, setQuietMode,
    visualTrail, setVisualTrail,
    soundVolume, setSoundVolume,
    pinchThreshold, setPinchThreshold,
    grabRadius, setGrabRadius,
    questionCount, setQuestionCount,
    motionSensitivity, setMotionSensitivity,
    onboardingEnabled, setOnboardingEnabled,
    voiceEnabled, setVoiceEnabled
  } = useStore();

  const handleLanguageChange = (lang: string) => {
    setLanguage(lang);
    i18n.changeLanguage(lang);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-2 md:p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[95vh] overflow-y-auto p-4 md:p-8 border-4 md:border-8 border-buddy-green">
        <div className="flex justify-between items-center mb-6 md:mb-8">
          <h2 className="text-2xl md:text-4xl font-bold text-buddy-green font-nunito">{t('settings.title')}</h2>
          <button
            onClick={onClose}
            className="btn-touch bg-slate-100 p-2 md:p-4 rounded-full hover:bg-slate-200 transition-colors"
            aria-label={t('settings.close_settings')}
          >
            <X className="w-6 h-6 md:w-8 md:h-8" />
          </button>
        </div>

        <div className="space-y-6 md:space-y-8">
          {/* ROI Calibration */}
          <ROICalibrator />

          {/* Object Selector */}
          <ObjectSelector />

          {/* Object Speed */}
          <div className="space-y-2 md:space-y-4">
            <label className="text-xl md:text-2xl font-bold block">{t('settings.object_speed')}: {objectSpeed}</label>
            <input
              type="range"
              min="1"
              max="10"
              value={objectSpeed}
              onChange={(e) => setObjectSpeed(parseInt(e.target.value))}
              className="w-full h-6 md:h-8 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-buddy-green"
            />
          </div>


          <div className="space-y-2 md:space-y-4">
            <label className="text-xl md:text-2xl font-bold block">{t('settings.motion_sensitivity')}: {Math.round(motionSensitivity * 100)}%</label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={motionSensitivity}
              onChange={(e) => setMotionSensitivity(parseFloat(e.target.value))}
              className="w-full h-6 md:h-8 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-buddy-green"
            />
          </div>

          {/* Apple Size */}
          <div className="space-y-2 md:space-y-4">
            <label className="text-xl md:text-2xl font-bold block">{t('settings.apple_size')}: {appleSize}px</label>
            <input
              type="range"
              min="40"
              max="120"
              step="10"
              value={appleSize}
              onChange={(e) => setAppleSize(parseInt(e.target.value))}
              className="w-full h-6 md:h-8 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-buddy-green"
            />
          </div>




          {/* Pinch Threshold */}
          <div className="space-y-2 md:space-y-4">
            <label className="text-xl md:text-2xl font-bold block">{t('settings.pinchThreshold')}: {pinchThreshold}</label>
            <input
              type="range"
              min="10"
              max="100"
              value={pinchThreshold}
              onChange={(e) => setPinchThreshold(parseInt(e.target.value))}
              className="w-full h-6 md:h-8 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-buddy-green"
            />
          </div>

          {/* Grab Radius */}
          <div className="space-y-2 md:space-y-4">
            <label className="text-xl md:text-2xl font-bold block">{t('settings.grabRadius')}: {grabRadius}px</label>
            <input
              type="range"
              min="20"
              max="150"
              step="5"
              value={grabRadius}
              onChange={(e) => setGrabRadius(parseInt(e.target.value))}
              className="w-full h-6 md:h-8 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-buddy-green"
            />
          </div>

          {/* Total Questions */}
          <div className="space-y-2 md:space-y-4">
            <label className="text-xl md:text-2xl font-bold block">{t('settings.totalQuestions')}: {questionCount}</label>
            <input
              type="range"
              min="1"
              max="20"
              value={questionCount}
              onChange={(e) => setQuestionCount(parseInt(e.target.value))}
              className="w-full h-6 md:h-8 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-buddy-green"
            />
          </div>

          {/* Accessibility Toggles */}
          <div className="grid grid-cols-2 gap-2 md:gap-4">
            <button
              onClick={() => setQuietMode(!quietMode)}
              className={`flex items-center justify-center gap-2 md:gap-3 p-3 md:p-4 rounded-2xl border-2 md:border-4 transition-all ${
                quietMode ? 'bg-gray-100 border-gray-300' : 'bg-blue-50 border-blue-500'
              }`}
            >
              {quietMode ? <VolumeX className="w-5 h-5 md:w-6 md:h-6" /> : <Volume2 className="w-5 h-5 md:w-6 md:h-6" />}
              <span className="font-bold text-sm md:text-base">{t('settings.quietMode')}</span>
            </button>

            <button
              onClick={() => setVisualTrail(!visualTrail)}
              className={`flex items-center justify-center gap-2 md:gap-3 p-3 md:p-4 rounded-2xl border-2 md:border-4 transition-all ${
                visualTrail ? 'bg-yellow-50 border-yellow-500' : 'bg-gray-100 border-gray-300'
              }`}
            >
              {visualTrail ? <Eye className="w-5 h-5 md:w-6 md:h-6" /> : <EyeOff className="w-5 h-5 md:w-6 md:h-6" />}
              <span className="font-bold text-sm md:text-base">{t('settings.visualTrail')}</span>
            </button>

            <button
              onClick={() => setOnboardingEnabled(!onboardingEnabled)}
              className={`flex items-center justify-center gap-2 md:gap-3 p-3 md:p-4 rounded-2xl border-2 md:border-4 transition-all ${
                onboardingEnabled ? 'bg-green-50 border-green-500' : 'bg-gray-100 border-gray-300'
              }`}
            >
              <Check className={`w-5 h-5 md:w-6 md:h-6 ${onboardingEnabled ? 'text-green-600' : 'text-gray-400'}`} />
              <span className="font-bold text-sm md:text-base">{t('settings.onboarding')}</span>
            </button>

            <button
              onClick={() => setVoiceEnabled(!voiceEnabled)}
              className={`flex items-center justify-center gap-2 md:gap-3 p-3 md:p-4 rounded-2xl border-2 md:border-4 transition-all ${
                voiceEnabled ? 'bg-purple-50 border-purple-500' : 'bg-gray-100 border-gray-300'
              }`}
            >
              <Volume2 className={`w-5 h-5 md:w-6 md:h-6 ${voiceEnabled ? 'text-purple-600' : 'text-gray-400'}`} />
              <span className="font-bold text-sm md:text-base">{t('settings.voice_feedback')}</span>
            </button>
          </div>

          {/* Sound Volume */}
          {!quietMode && (
            <div className="space-y-2 md:space-y-4">
              <label className="text-xl md:text-2xl font-bold block flex items-center gap-2">
                <Volume2 className="w-5 h-5 md:w-6 md:h-6" /> {t('settings.soundVolume')}: {Math.round(soundVolume)}%
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={soundVolume}
                onChange={(e) => setSoundVolume(parseFloat(e.target.value))}
                className="w-full h-6 md:h-8 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-buddy-green"
              />
            </div>
          )}

          {/* Language */}
          <div className="space-y-2 md:space-y-4">
            <label className="text-xl md:text-2xl font-bold block">{t('settings.language')}</label>
            <div className="flex flex-wrap gap-2 md:gap-4">
              {['en', 'fr', 'zh', 'zh-CN', 'hi'].map((lang) => (
                <button
                  key={lang}
                  onClick={() => handleLanguageChange(lang)}
                  className={`flex-1 min-w-[60px] md:min-w-[80px] py-2 md:py-4 rounded-xl text-lg md:text-xl font-bold border-2 md:border-4 transition-all ${
                    language === lang 
                      ? 'bg-buddy-green text-white border-buddy-green'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-buddy-green'
                  }`}
                >
                  {lang === 'zh-CN' ? '简' : lang === 'zh' ? '繁體' : lang.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* High Contrast Toggle */}
          <div className="flex items-center justify-between py-3 md:py-4 border-t border-slate-100">
            <label className="text-xl md:text-2xl font-bold">{t('settings.high_contrast')}</label>
            <button
              onClick={() => setHighContrast(!highContrast)}
              className={`w-16 md:w-20 h-8 md:h-10 rounded-full transition-colors relative ${
                highContrast ? 'bg-buddy-green' : 'bg-slate-300'
              }`}
            >
              <div className={`absolute top-1 w-6 md:w-8 h-6 md:h-8 bg-white rounded-full transition-all ${
                highContrast ? 'left-9 md:left-11' : 'left-1'
              }`} />
            </button>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full mt-6 md:mt-8 bg-buddy-green text-white py-4 md:py-6 rounded-2xl text-xl md:text-3xl font-bold shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 md:gap-4"
        >
          <Check className="w-6 h-6 md:w-8 md:h-8" />
          {t('common.close')}
        </button>
      </div>
    </div>
  );
};
