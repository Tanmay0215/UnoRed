import { useState, useEffect } from 'react';

export type Orientation = 'portrait' | 'landscape';

export const useOrientation = () => {
  const [orientation, setOrientation] = useState<Orientation>(() => {
    if (typeof window !== 'undefined') {
      return window.innerHeight > window.innerWidth ? 'portrait' : 'landscape';
    }
    return 'portrait';
  });

  useEffect(() => {
    const handleOrientationChange = () => {
      const newOrientation = window.innerHeight > window.innerWidth ? 'portrait' : 'landscape';
      setOrientation(newOrientation);
    };

    // Listen for resize events (covers orientation changes)
    window.addEventListener('resize', handleOrientationChange);
    
    // Also listen for orientation change events if available
    if ('orientation' in window) {
      window.addEventListener('orientationchange', () => {
        // Small delay to ensure dimensions are updated
        setTimeout(handleOrientationChange, 100);
      });
    }

    return () => {
      window.removeEventListener('resize', handleOrientationChange);
      if ('orientation' in window) {
        window.removeEventListener('orientationchange', handleOrientationChange);
      }
    };
  }, []);

  return orientation;
};
