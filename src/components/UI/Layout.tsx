import React, { useState } from 'react';
import { Bridge } from '../Game/Bridge';
import { sketch } from '../Game/Sketch';
import { HUD } from './HUD';
import { Gate } from '../Settings/Gate';
import { Controls } from '../Settings/Controls';
import { Home } from './Catalog/Home';
import { useStore } from '../../store/useStore';
import { LoadingOverlay } from './LoadingOverlay';
import { Onboarding } from './Onboarding';
import { speechEngine } from '../../utils/speech';

export const Layout: React.FC = () => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isOnboardingComplete, setIsOnboardingComplete] = useState(false);
  
  const activeGameId = useStore(state => state.activeGameId);
  const loadingStage = useStore(state => state.loadingStage);
  const status = useStore(state => state.status);
  const setStatus = useStore(state => state.setStatus);
  const language = useStore(state => state.language);

  // Preload speech engine when language changes
  React.useEffect(() => {
    speechEngine.preload();
  }, [language]);

  const handleOnboardingComplete = React.useCallback(() => {
    setIsOnboardingComplete(true);
    setStatus('playing');
  }, [setStatus]);

  // Reset onboarding when game changes or returns to home or status is idle
  React.useEffect(() => {
    if (!activeGameId || status === 'idle') {
      setIsOnboardingComplete(false);
      if (!activeGameId) setStatus('idle');
    }
  }, [activeGameId, status, setStatus]);

  return (
    <div className={`relative w-full h-[100dvh] bg-black ${activeGameId ? 'overflow-hidden' : 'overflow-y-auto'}`}>
      {activeGameId ? (
        <>
          {/* Game Canvas */}
          <Bridge sketch={sketch} />

          {/* UI Overlay */}
          <HUD />
          
          {/* Loading Overlay */}
          <LoadingOverlay />

          {/* Onboarding Overlay - only show when loading is done */}
          {!isOnboardingComplete && loadingStage === 'ready' && (
            <Onboarding onComplete={handleOnboardingComplete} />
          )}
        </>
      ) : (
        <Home />
      )}

      {/* Teacher Gate - Always available via top-right */}
      <div className="fixed top-4 right-4 md:top-8 md:right-8 z-[100]">
        <Gate onOpen={() => setIsSettingsOpen(true)} />
      </div>

      {/* Settings Controls Overlay */}
      {isSettingsOpen && (
        <Controls onClose={() => setIsSettingsOpen(false)} />
      )}
    </div>
  );
};
