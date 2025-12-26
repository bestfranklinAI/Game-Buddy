/**
 * Utility to detect device type and capabilities.
 */
export const isMobile = () => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
};

export const isIPad = () => {
  // Check for iPad specifically, including newer iPads that report as Macintosh but have touch support
  return (
    /iPad/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
};

export const getOrientation = (): 'landscape' | 'portrait' => {
  return window.innerWidth > window.innerHeight ? 'landscape' : 'portrait';
};
