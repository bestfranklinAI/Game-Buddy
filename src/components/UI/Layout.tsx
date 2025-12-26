import React, { useState } from 'react';
import { Bridge } from '../Game/Bridge';
import { sketch } from '../Game/Sketch';
import { HUD } from './HUD';
import { Gate } from '../Settings/Gate';
import { Controls } from '../Settings/Controls';
import { Home } from './Catalog/Home';
import { useStore } from '../../store/useStore';
import { LoadingOverlay } from './LoadingOverlay';

export const Layout: React.FC = () => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const { activeGameId } = useStore();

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
