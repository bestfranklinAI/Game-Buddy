import React, { useState } from 'react';
import { Bridge } from '../Game/Bridge';
import { sketch } from '../Game/Sketch';
import { HUD } from './HUD';
import { Gate } from '../Settings/Gate';
import { Controls } from '../Settings/Controls';
import { useStore } from '../../store/useStore';
import { CameraOff, Hand } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const Layout: React.FC = () => {
  const { t } = useTranslation();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const { status } = useStore();

  React.useEffect(() => {
    console.log('Layout: isSettingsOpen changed to', isSettingsOpen);
  }, [isSettingsOpen]);

  return (
    <div className="relative w-screen h-screen bg-black overflow-hidden">
      {/* Game Canvas */}
      <Bridge sketch={sketch} />

      {/* UI Overlay */}
      <HUD />

      {/* Settings Gate */}
      <Gate onOpen={() => setIsSettingsOpen(true)} />

      {/* Settings Controls */}
      {isSettingsOpen && (
        <Controls onClose={() => setIsSettingsOpen(false)} />
      )}

      {/* Error States (Placeholder for now, will be connected to VisionEngine state) */}
      {/* In a real app, we'd pass a callback to Bridge to report errors back to Layout */}
    </div>
  );
};
