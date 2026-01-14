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

export const isSafari = () => {
  const ua = navigator.userAgent.toLowerCase();
  return ua.indexOf('safari') !== -1 && ua.indexOf('chrome') === -1 && ua.indexOf('android') === -1;
};

export const getOrientation = (): 'landscape' | 'portrait' => {
  // Use screen.orientation if available, fallback to aspect ratio
  if (typeof screen !== 'undefined' && screen.orientation && screen.orientation.type) {
    return screen.orientation.type.includes('portrait') ? 'portrait' : 'landscape';
  }
  return window.innerWidth > window.innerHeight ? 'landscape' : 'portrait';
};

export const isMobilePortrait = () => {
  return isMobile() && getOrientation() === 'portrait';
};
