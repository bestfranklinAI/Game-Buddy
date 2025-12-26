import React from 'react';
import { Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface GateProps {
  onOpen: () => void;
}

/**
 * Teacher Gate component that requires a 3-second long-press to open settings.
 * This prevents students from accidentally changing settings.
 */
export const Gate: React.FC<GateProps> = ({ onOpen }) => {
  const { t } = useTranslation();

  return (
    <button
      onClick={onOpen}
      className="btn-touch bg-white/80 p-4 rounded-full shadow-lg hover:bg-white transition-colors relative overflow-hidden select-none touch-manipulation"
      aria-label={t('open_settings_gate')}
      style={{ WebkitUserSelect: 'none', userSelect: 'none', WebkitTouchCallout: 'none' }}
    >
      <Settings size={32} className="text-slate-700 relative z-10" />
    </button>
  );
};
