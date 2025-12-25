import React, { useState } from 'react';
import { Bridge } from '../Game/Bridge';
import { sketch } from '../Game/Sketch';
import { HUD } from './HUD';
import { Gate } from '../Settings/Gate';
import { Controls } from '../Settings/Controls';
import { Home } from './Catalog/Home';
import { useStore } from '../../store/useStore';
import { CameraOff, Hand } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const Layout: React.FC = () => {
  const { t } = useTranslation();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const { status, activeGameId } = useStore();

  return (
    <div className="relative w-screen h-screen bg-black overflow-hidden">
      {activeGameId ? (
        <>
          {/* Game Canvas */}
          <Bridge sketch={sketch} />

          {/* UI Overlay */}
          <HUD />
        </>
      ) : (
        <Home />
      )}

      {/* Teacher Gate - Always available via long-press on top-right */}
      <div className="absolute top-8 right-8 z-[100]">
        <Gate onOpen={() => setIsSettingsOpen(true)} />
      </div>

      {/* Settings Controls Overlay */}
      {isSettingsOpen && (
        <Controls onClose={() => setIsSettingsOpen(false)} />
      )}
    </div>
  );
};
