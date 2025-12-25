import React, { useState, useRef, useEffect } from 'react';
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
  const [isPressing, setIsPressing] = useState(false);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<any>(null);
  const startTimeRef = useRef<number>(0);

  const isTouchRef = useRef(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    isTouchRef.current = true;
    console.log('Gate: Touch start, starting timer');
    
    if (isPressing) return;
    setIsPressing(true);
    startTimeRef.current = Date.now();
    
    if (timerRef.current) clearInterval(timerRef.current);

    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      const p = Math.min(elapsed / 2000, 1); // 2s hold for touch
      setProgress(p);
      if (p >= 1) {
        console.log('Gate: 2s reached, opening settings');
        handleEnd();
        onOpen();
      }
    }, 50);
  };

  const handleEnd = () => {
    console.log('Gate: Press ended');
    setIsPressing(false);
    setProgress(0);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    // Reset touch flag after a delay to prevent ghost clicks
    setTimeout(() => {
      isTouchRef.current = false;
    }, 500);
  };

  const handleClick = () => {
    if (isTouchRef.current) {
      console.log('Gate: Ignoring touch-generated click');
      return;
    }
    console.log('Gate: Mouse click, opening immediately');
    onOpen();
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  return (
    <div className="absolute top-4 right-4 z-40">
      <button
        onClick={handleClick}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleEnd}
        onMouseLeave={handleEnd} // Cancel if touch slides off? Or mouse leaves?
        // For touch, if they slide off, it might trigger touchcancel or just end.
        // We can add onTouchCancel={handleEnd}
        onTouchCancel={handleEnd}
        
        className="btn-touch bg-white/80 p-4 rounded-full shadow-lg hover:bg-white transition-colors relative overflow-hidden select-none touch-none"
        aria-label={t('open_settings_gate')}
        style={{ WebkitUserSelect: 'none', userSelect: 'none' }}
      >
        {/* Progress Ring */}
        {isPressing && (
          <svg className="absolute inset-0 w-full h-full -rotate-90">
            <circle
              cx="50%"
              cy="50%"
              r="45%"
              fill="none"
              stroke="#22C55E"
              strokeWidth="10%"
              strokeDasharray="283%"
              strokeDashoffset={`${283 * (1 - progress)}%`}
              className="transition-all duration-75"
            />
          </svg>
        )}
        <Settings size={32} className="text-slate-700 relative z-10" />
      </button>
    </div>
  );
};
