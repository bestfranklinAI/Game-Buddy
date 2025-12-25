import React from 'react';
import { useStore } from '../../store/useStore';
import { Play, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const HUD: React.FC = () => {
  const { t } = useTranslation();
  const { status, currentCount, targetCount, setStatus, resetGame } = useStore();

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-between p-8">
      {/* Top Bar: Score */}
      <div className="w-full flex justify-center">
        <div className="bg-white/90 border-4 border-sen-green px-8 py-4 rounded-2xl shadow-xl">
          <span className="text-4xl font-bold text-sen-green font-nunito">
            {currentCount} / {targetCount}
          </span>
        </div>
      </div>

      {/* Center: Action Buttons */}
      <div className="flex-1 flex items-center justify-center pointer-events-auto">
        {status === 'idle' && (
          <button
            onClick={() => setStatus('playing')}
            className="btn-touch bg-sen-green text-white flex items-center gap-4 px-12 py-6 rounded-full shadow-2xl hover:scale-105 transition-transform active:scale-95"
            aria-label={t('start_game')}
          >
            <Play size={48} fill="currentColor" />
            <span className="text-4xl font-bold uppercase tracking-wider">{t('start')}</span>
          </button>
        )}

        {status === 'won' && (
          <button
            onClick={resetGame}
            className="btn-touch bg-sen-yellow text-black flex items-center gap-4 px-12 py-6 rounded-full shadow-2xl hover:scale-105 transition-transform active:scale-95 border-4 border-black"
            aria-label={t('play_again')}
          >
            <RotateCcw size={48} />
            <span className="text-4xl font-bold uppercase tracking-wider">{t('play_again')}</span>
          </button>
        )}
      </div>

      {/* Bottom: Instructions or Feedback (Optional) */}
      <div className="h-20" />
    </div>
  );
};
