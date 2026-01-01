import React, { useState, useEffect } from 'react';
import { useStore } from '../../store/useStore';
import { useTranslation } from 'react-i18next';
import { Hand, MousePointer2, Play } from 'lucide-react';
import { HandButton } from './HandButton';
import { speechEngine } from '../../utils/speech';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface OnboardingProps {
  onComplete: () => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const { t } = useTranslation();
  const [countdown, setCountdown] = useState(3);
  const [isStarted, setIsStarted] = useState(false);
  
  const activeGameId = useStore(state => state.activeGameId);
  const onboardingEnabled = useStore(state => state.onboardingEnabled);
  const status = useStore(state => state.status);

  useEffect(() => {
    if (!onboardingEnabled) {
      onComplete();
      return;
    }

    if (isStarted && countdown > 0) {
      // Speak the initial countdown number
      speechEngine.speak(t(`numbers.${countdown}`));
      
      const timer = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          const next = prev - 1;
          speechEngine.speak(t(`numbers.${next}`));
          return next;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [isStarted, onboardingEnabled, onComplete]);

  // Separate effect for completion to avoid interval issues
  useEffect(() => {
    if (isStarted && countdown === 0) {
      onComplete();
    }
  }, [countdown, isStarted, onComplete]);

  if (!onboardingEnabled) return null;

  const getGameTitle = () => {
    if (!activeGameId) return '';
    // Convert kebab-case to camelCase for translation keys
    const camelCaseId = activeGameId.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
    return t(`games.${camelCaseId}.title`);
  };

  const getGameInstructions = () => {
    switch (activeGameId) {
      case 'apple-catcher':
        return t('games.appleCatcher.description');
      case 'arithmetic-rain':
        return t('games.arithmeticRain.description');
      case 'bubble-popper':
        return t('games.bubblePopper.description');
      case 'air-tracer':
        return t('games.airTracer.description');
      case 'counting-basket':
        return t('games.countingBasket.description');
      default:
        return '';
    }
  };

  const getGameSteps = () => {
    const common = [
      { icon: '📸', text: t('onboarding.steps.camera') },
    ];

    switch (activeGameId) {
      case 'counting-basket':
        return [
          ...common,
          { icon: '🤏', text: t('onboarding.steps.pinch') },
          { icon: '🧺', text: t('onboarding.steps.basket') },
          { icon: '👆', text: t('onboarding.steps.start') }
        ];
      case 'air-tracer':
        return [
          ...common,
          { icon: '☝️', text: t('onboarding.steps.pen') },
          { icon: '✍️', text: t('onboarding.steps.trace') },
          { icon: '👆', text: t('onboarding.steps.start') }
        ];
      default:
        return [
          ...common,
          { icon: '☝️', text: t('onboarding.steps.control') },
          { icon: '🍎', text: t('onboarding.steps.touch') },
          { icon: '👆', text: t('onboarding.steps.start') }
        ];
    }
  };

  const isPinchGame = activeGameId === 'counting-basket';

  // Speak instructions when onboarding appears
  useEffect(() => {
    if (onboardingEnabled && !isStarted) {
      const title = getGameTitle();
      const instructions = getGameInstructions();
      const steps = getGameSteps().map(s => s.text).join('. ');
      
      // Speak title and instructions with a slight delay to ensure engine is ready
      const timer = setTimeout(() => {
        speechEngine.speak(`${title}. ${instructions}. ${steps}`);
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [activeGameId, onboardingEnabled, isStarted]);

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/70 backdrop-blur-md p-4">
      <div className="text-center space-y-8 max-w-4xl w-full">
        <div className="space-y-4">
          <h2 className="text-5xl md:text-7xl font-black text-white font-nunito tracking-tight">
            {getGameTitle()}
          </h2>
          <p className="text-white/80 text-xl md:text-2xl font-medium max-w-2xl mx-auto">
            {getGameInstructions()}
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          {/* Hand Tracking Graphic - Transparent to see camera feed */}
          <div className="relative w-full aspect-square bg-transparent rounded-[3rem] flex flex-col items-center justify-center border-4 border-sen-green/50 overflow-hidden group shadow-[0_0_30px_rgba(34,197,94,0.2)]">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-48 h-48 border-4 border-sen-green/20 rounded-full animate-ping" />
            </div>
            
            <div className="relative scale-125">
              <Hand className={cn(
                "w-32 h-32 text-sen-green opacity-40 transition-all duration-500",
                isPinchGame ? "animate-pulse" : ""
              )} />
              
              {isPinchGame ? (
                <>
                  {/* Pinch Animation */}
                  <div className="absolute top-4 left-10 w-6 h-6 bg-sen-yellow rounded-full animate-[pinch_2s_infinite] shadow-[0_0_20px_rgba(255,215,0,0.8)] border-2 border-white" />
                  <div className="absolute top-16 left-4 w-6 h-6 bg-sen-yellow rounded-full animate-[pinch-thumb_2s_infinite] shadow-[0_0_20px_rgba(255,215,0,0.8)] border-2 border-white" />
                </>
              ) : (
                <>
                  {/* Index Finger Highlight with Movement */}
                  <div className="absolute top-4 left-10 w-6 h-6 bg-sen-yellow rounded-full animate-[finger-move_3s_infinite] shadow-[0_0_20px_rgba(255,215,0,0.8)] border-2 border-white" />
                  <MousePointer2 className="absolute top-2 left-6 w-10 h-10 text-sen-yellow animate-[finger-move_3s_infinite]" />
                </>
              )}
            </div>
            
            <div className="mt-12 space-y-2 px-6 bg-black/40 py-4 rounded-2xl backdrop-blur-sm">
              <p className="text-white font-bold text-xl">
                {isPinchGame ? t('onboarding.pinch_to_grab') : t('onboarding.tracking_index')}
              </p>
              <p className="text-white/60 text-lg">
                {isPinchGame ? t('onboarding.use_index_thumb') : t('onboarding.move_hand')}
              </p>
            </div>
          </div>

          {/* Action Area */}
          <div className="flex flex-col items-center justify-center space-y-12">
            {!isStarted ? (
              <div className="space-y-8 w-full">
                <div className="bg-white/10 p-6 rounded-2xl border-2 border-white/20 text-left space-y-4">
                  <h3 className="text-sen-yellow font-bold text-xl uppercase tracking-wider">{t('onboarding.how_to_play')}</h3>
                  <ul className="text-white/90 space-y-4 text-lg">
                    {getGameSteps().map((step, i) => (
                      <li key={i} className="flex items-start gap-4">
                        <span className="text-2xl bg-white/10 w-10 h-10 flex items-center justify-center rounded-lg shrink-0">
                          {step.icon}
                        </span>
                        <span className="pt-1">{step.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <HandButton 
                  onTrigger={() => {
                    if (status === 'idle') {
                      setIsStarted(true);
                    }
                  }} 
                  dwellTime={1500}
                >
                  <button 
                    onClick={() => {
                      if (status === 'idle') {
                        setIsStarted(true);
                      }
                    }}
                    disabled={status !== 'idle'}
                    className={cn(
                      "group relative bg-sen-green hover:bg-sen-green-dark text-white px-12 py-8 rounded-[2.5rem] shadow-2xl transition-all hover:scale-105 active:scale-95 border-b-8 border-black/20",
                      status !== 'idle' && "opacity-50 cursor-not-allowed"
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <Play className="w-10 h-10 fill-current" />
                      <span className="text-3xl font-black uppercase tracking-wider">
                        {t('onboarding.start_button')}
                      </span>
                    </div>
                  </button>
                </HandButton>
              </div>
            ) : (
              <div className="flex flex-col items-center space-y-4">
                <div className="text-[12rem] md:text-[15rem] font-black text-sen-green leading-none drop-shadow-[0_0_30px_rgba(34,197,94,0.5)]">
                  {countdown}
                </div>
                <p className="text-sen-yellow text-3xl font-bold animate-bounce">
                  {t('onboarding.get_ready')}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pinch {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(10px, 20px); }
        }
        @keyframes pinch-thumb {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(15px, -20px); }
        }
        @keyframes finger-move {
          0%, 100% { transform: translate(0, 0); }
          25% { transform: translate(30px, -20px); }
          50% { transform: translate(-30px, 20px); }
          75% { transform: translate(20px, 30px); }
        }
      `}</style>
    </div>
  );
};
