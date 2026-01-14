import React from 'react';
import { useStore } from '../../store/useStore';
import { Play, RotateCcw, Hand, Home } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { HandButton } from './HandButton';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const HUD: React.FC = () => {
  const { t } = useTranslation();
  const { 
    status, 
    currentCount, 
    targetCount, 
    setStatus, 
    resetGame, 
    handActive, 
    handX, 
    handY, 
    setActiveGameId,
    currentQuestion,
    totalQuestions,
    onboardingEnabled,
    isMobilePortrait
  } = useStore();

  return (
    <div className={cn(
      "absolute inset-0 pointer-events-none flex flex-col items-center justify-between",
      isMobilePortrait ? "p-4 pb-8" : "p-4 md:p-8"
    )}>
      {/* Top Bar: Score & Home */}
      <div className="w-full flex justify-between items-start">
        <div className="pointer-events-auto flex items-center gap-2 md:gap-4">
          <button
            onClick={() => setActiveGameId(null)}
            className="bg-white/90 border-2 md:border-4 border-blue-500 p-2 md:p-3 rounded-xl md:rounded-2xl shadow-xl hover:scale-110 transition-transform active:scale-95"
            aria-label={t('common.home')}
          >
            <Home className="w-5 h-5 md:w-8 md:h-8 text-blue-500" />
          </button>
        </div>
        
        <div className={cn(
          "bg-white/90 border-2 md:border-4 border-sen-green px-3 py-1 md:px-6 md:py-3 rounded-xl md:rounded-2xl shadow-xl flex flex-col items-center",
          isMobilePortrait ? "min-w-[100px]" : "min-w-[140px] md:min-w-[180px]"
        )}>
          <span className="text-[10px] md:text-sm font-bold text-sen-green/60 uppercase tracking-wider">
            {t('game.score')}
          </span>
          <span className="text-lg md:text-3xl font-bold text-sen-green font-nunito">
            {currentCount} / {targetCount}
          </span>
          {totalQuestions > 1 && (
            <span className="text-xs md:text-lg font-bold text-sen-green/70 whitespace-nowrap border-t border-sen-green/20 mt-0.5 pt-0.5 w-full text-center">
              {t('game.questionProgress', { current: currentQuestion, total: totalQuestions })}
            </span>
          )}
        </div>

        {/* Spacer to balance layout */}
        <div className="w-[40px] md:w-[56px]" />
      </div>

      {/* Debug Hand Position (React side) */}
      {handActive && (
        <div 
          className={cn(
            "fixed rounded-full pointer-events-none z-[200] border-2 border-white shadow-[0_0_15px_rgba(255,215,0,0.8)] bg-sen-yellow",
            isMobilePortrait ? "w-4 h-4" : "w-6 h-6"
          )}
          style={{ 
            left: handX, 
            top: handY,
            transform: 'translate(-50%, -50%)'
          }}
        />
      )}

      {/* Center: Action Buttons */}
      <div className="flex-1 flex items-center justify-center pointer-events-auto">
        {status === 'idle' && !onboardingEnabled && (
          <HandButton>
            <button
              onClick={() => setStatus('playing')}
              className={cn(
                "btn-touch bg-sen-green text-white flex items-center shadow-2xl hover:scale-105 transition-transform active:scale-95",
                isMobilePortrait 
                  ? "gap-2 px-6 py-3 rounded-2xl" 
                  : "gap-2 md:gap-4 px-8 py-4 md:px-12 md:py-6 rounded-full"
              )}
              aria-label={t('game.start_game')}
            >
              <Play className={cn(isMobilePortrait ? "w-6 h-6" : "w-8 h-8 md:w-12 md:h-12")} fill="currentColor" />
              <span className={cn(isMobilePortrait ? "text-xl" : "text-2xl md:text-4xl", "font-bold uppercase tracking-wider")}>
                {t('common.start')}
              </span>
            </button>
          </HandButton>
        )}

        {status === 'won' && (
          <div className={cn(
            "absolute left-1/2 transform -translate-x-1/2",
            isMobilePortrait ? "bottom-32" : "bottom-20"
          )}>
            <HandButton>
              <button
                onClick={resetGame}
                className={cn(
                  "btn-touch bg-sen-yellow text-black flex items-center shadow-2xl hover:scale-105 transition-transform active:scale-95 border-2 md:border-4 border-black",
                  isMobilePortrait
                    ? "gap-2 px-6 py-3 rounded-2xl"
                    : "gap-2 md:gap-4 px-8 py-4 md:px-12 md:py-6 rounded-full"
                )}
                aria-label={t('game.play_again')}
              >
                <RotateCcw className={cn(isMobilePortrait ? "w-6 h-6" : "w-8 h-8 md:w-12 md:h-12")} />
                <span className={cn(isMobilePortrait ? "text-xl" : "text-2xl md:text-4xl", "font-bold uppercase tracking-wider")}>
                  {t('common.playAgain')}
                </span>
              </button>
            </HandButton>
          </div>
        )}
      </div>

      {/* Bottom: Hand Status Indicator */}
      <div className="w-full flex justify-end">
        <div className={`transition-opacity duration-300 ${handActive ? 'opacity-100' : 'opacity-0'}`}>
          <div className="bg-sen-yellow border-2 md:border-4 border-black p-2 md:p-3 rounded-full shadow-lg">
            <Hand className="w-6 h-6 md:w-8 md:h-8 text-black" />
          </div>
        </div>
      </div>
    </div>
  );
};
