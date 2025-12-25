import React, { useEffect, useRef } from 'react';
import p5 from 'p5';
import { useStore } from '../../store/useStore';

interface BridgeProps {
  sketch: (p: p5) => void;
}

/**
 * Bridge component that hosts the p5.js canvas.
 * It initializes p5 in instance mode and attaches it to a DOM element.
 */
export const Bridge: React.FC<BridgeProps> = ({ sketch }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const p5InstanceRef = useRef<p5 | null>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    // Guard against double initialization (React StrictMode or HMR)
    if (containerRef.current && !p5InstanceRef.current && !initializedRef.current) {
      initializedRef.current = true;
      // Initialize p5 in instance mode
      p5InstanceRef.current = new p5(sketch, containerRef.current);
    }

    // Cleanup on unmount
    return () => {
      if (p5InstanceRef.current) {
        p5InstanceRef.current.remove();
        p5InstanceRef.current = null;
      }
    };
  }, [sketch]);

  return (
    <div 
      ref={containerRef} 
      className="w-full h-full flex items-center justify-center overflow-hidden bg-black"
      aria-label="Game Canvas"
    />
  );
};
