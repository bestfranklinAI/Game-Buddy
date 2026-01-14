import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../../store/useStore';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface HandButtonProps {
  children: React.ReactElement<{ onClick?: () => void }>;
  onTrigger?: () => void;
  dwellTime?: number; // in milliseconds
  className?: string;
}

export const HandButton: React.FC<HandButtonProps> = ({ 
  children, 
  onTrigger, 
  dwellTime = 1000,
  className 
}) => {
  const { handX, handY, handActive, interactionSettings } = useStore();
  const [progress, setProgress] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  const handleClick = () => {
    if (interactionSettings.enableTapFallback) {
      if (onTrigger) {
        onTrigger();
      } else if (children.props.onClick) {
        children.props.onClick();
      }
    }
  };

  // Use a ref to keep track of the current hover state to avoid useEffect closure issues
  const isInsideRef = useRef(false);
  const lastInsideTimeRef = useRef(0);

  useEffect(() => {
    if (!containerRef.current) {
      isInsideRef.current = false;
      return;
    }

    const rect = containerRef.current.getBoundingClientRect();
    const { isMobilePortrait } = useStore.getState();
    const buffer = isMobilePortrait ? 20 : 10;
    
    const isActuallyInside = 
      handActive && 
      handX >= rect.left - buffer && 
      handX <= rect.right + buffer && 
      handY >= rect.top - buffer && 
      handY <= rect.bottom + buffer;

    if (isActuallyInside !== isInsideRef.current) {
      if (isActuallyInside) {
        console.log(`HandButton: ENTERED`, { handX, handY });
        lastInsideTimeRef.current = performance.now();
      } else {
        console.log(`HandButton: EXITED`);
      }
      isInsideRef.current = isActuallyInside;
    } else if (isActuallyInside) {
      lastInsideTimeRef.current = performance.now();
    }
  }, [handX, handY, handActive]);

  useEffect(() => {
    const checkDwell = (now: number) => {
      // A hand is considered "inside" if it's currently inside OR it was recently inside (grace period)
      // This helps with detection flickers
      const gracePeriod = 400; // ms
      const hasRecentInside = (now - lastInsideTimeRef.current < gracePeriod);
      const isEffectivelyInside = isInsideRef.current || hasRecentInside;

      if (isEffectivelyInside) {
        if (!startTimeRef.current) {
          startTimeRef.current = now;
          setIsHovered(true);
        }

        const elapsed = now - startTimeRef.current;
        const newProgress = Math.min(elapsed / dwellTime, 1);
        setProgress(newProgress);

        if (newProgress >= 1) {
          if (onTrigger) {
            onTrigger();
          } else if (children.props.onClick) {
            children.props.onClick();
          }
          // Reset
          startTimeRef.current = null;
          setProgress(0);
          setIsHovered(false);
        }
      } else {
        if (startTimeRef.current) {
          startTimeRef.current = null;
          setProgress(0);
          setIsHovered(false);
        }
      }
      timerRef.current = requestAnimationFrame(checkDwell);
    };

    timerRef.current = requestAnimationFrame(checkDwell);

    return () => {
      if (timerRef.current) {
        cancelAnimationFrame(timerRef.current);
      }
    };
  }, [dwellTime, onTrigger, children.props.onClick, handActive]);

  return (
    <div 
      ref={containerRef} 
      className={cn("relative inline-block overflow-visible cursor-pointer", className)}
      onClick={handleClick}
    >
      {children}
      
      {/* Horizontal Progress Bar Overlay */}
      {isHovered && (
        <div className="absolute -bottom-4 left-0 w-full h-4 bg-black/20 rounded-full overflow-hidden z-[210] border-2 border-white/30">
          <div 
            className="h-full bg-sen-yellow transition-all duration-75 ease-linear"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      )}
    </div>
  );
};
