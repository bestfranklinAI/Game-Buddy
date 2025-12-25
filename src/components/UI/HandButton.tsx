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
  const { handX, handY, handActive } = useStore();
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
  }, [dwellTime, onTrigger, children.props.onClick]);

  return (
    <div ref={containerRef} className={cn("relative inline-block", className)}>
      {children}
      
      {/* Progress Ring Overlay */}
      {isHovered && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <svg className="w-full h-full -rotate-90 scale-110">
            <circle
              cx="50%"
              cy="50%"
              r="45%"
              fill="none"
              stroke="white"
              strokeWidth="8"
              strokeDasharray="283"
              strokeDashoffset={283 - (283 * progress)}
              strokeLinecap="round"
              className="transition-all duration-75 ease-linear opacity-80"
            />
          </svg>
        </div>
      )}
    </div>
  );
};
