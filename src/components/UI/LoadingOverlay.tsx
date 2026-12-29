import React from 'react';
import { useStore } from '../../store/useStore';
import { useTranslation } from 'react-i18next';

export const LoadingOverlay: React.FC = () => {
  const { loadingStage, loadingProgress, loadingError } = useStore();
  const { t } = useTranslation();

  // Show if we are in a loading stage OR if there is an error
  if (!loadingError && (loadingStage === 'idle' || loadingStage === 'ready')) return null;

  return (
    <div className="absolute inset-0 z-[200] flex flex-col items-center justify-center bg-black text-white p-8">
      <a href="./" className="absolute left-4 top-4 p-4 font-bold text-white">← Game Buddy</a>
      {/* Pulsing Apple Icon */}
      <div className="relative mb-8">
        <div className="w-32 h-32 bg-green-500 rounded-full animate-pulse flex items-center justify-center">
          <span className="text-6xl">🍎</span>
        </div>
        {/* Outer ring */}
        <div className="absolute inset-0 w-32 h-32 border-4 border-green-500 rounded-full animate-ping opacity-20"></div>
      </div>

      {/* Loading Text */}
      <h2 className="text-3xl font-bold mb-4 text-center">
        {loadingError ? t('loading.error') : t(`loading.stages.${loadingStage}`)}
      </h2>

      {/* Progress Bar */}
      {!loadingError && (
        <div className="w-full max-w-md h-4 bg-gray-800 rounded-full overflow-hidden border-2 border-white">
          <div 
            className="h-full bg-green-500 transition-all duration-300 ease-out"
            style={{ width: `${loadingProgress}%` }}
          />
        </div>
      )}

      {/* Error Message */}
      {loadingError && (
        <div className="mt-4 text-red-500 text-xl text-center max-w-md">
          {loadingError}
          <button 
            onClick={() => window.location.reload()}
            className="mt-6 px-8 py-4 bg-white text-black rounded-xl font-bold text-2xl hover:bg-green-500 transition-colors"
          >
            {t('common.retry')}
          </button>
        </div>
      )}

      {/* Stage Details */}
      {!loadingError && (
        <p className="mt-4 text-gray-400 text-xl">
          {loadingProgress}%
        </p>
      )}
    </div>
  );
};
