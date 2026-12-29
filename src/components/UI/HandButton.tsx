import React, { useState, useEffect, useRef } from 'react';
import { usePointer } from '../../store/useStore';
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
  const { handX, handY, handActive } = usePointer();
  const handleClick = children.props.onClick;
  const [progress, setProgress] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  // Use a ref to keep track of the current hover state to avoid useEffect closure issues
  const isInsideRef = useRef(false);

  useEffect(() => {
    if (!handActive || !containerRef.current) {
      isInsideRef.current = false;
      return;
    }

    const rect = containerRef.current.getBoundingClientRect();
    
    // Add a small buffer to make it easier to hit
    const buffer = 10;
    const isInside = 
      handX >= rect.left - buffer && 
      handX <= rect.right + buffer && 
      handY >= rect.top - buffer && 
      handY <= rect.bottom + buffer;

    if (isInside !== isInsideRef.current) {
      console.log(`HandButton: ${isInside ? 'ENTERED' : 'EXITED'}`, { handX, handY, rect });
    }
    isInsideRef.current = isInside;
  }, [handX, handY, handActive]);

  useEffect(() => {
    const checkDwell = (now: number) => {
      if (isInsideRef.current) {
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
          } else if (handleClick) {
            handleClick();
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
  }, [dwellTime, onTrigger, handleClick]);

  return (
    <div ref={containerRef} className={cn("relative inline-block overflow-visible", className)}>
      {children}
      
      {/* Horizontal Progress Bar Overlay */}
      {isHovered && (
        <div className="absolute -bottom-4 left-0 w-full h-4 bg-black/20 rounded-full overflow-hidden z-[210] border-2 border-white/30">
          <div 
            className="h-full bg-buddy-yellow transition-all duration-75 ease-linear"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      )}
    </div>
  );
};
