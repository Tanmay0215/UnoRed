import { forwardRef } from 'react';

interface DirectionIndicatorProps {
  direction: 'clockwise' | 'counterclockwise';
  className?: string;
  showAnimation?: boolean;
}

export const DirectionIndicator = forwardRef<HTMLDivElement, DirectionIndicatorProps>(({
  direction,
  className = '',
  showAnimation = false
}, ref) => {
  return (
    <div 
      ref={ref}
      className={`flex items-center justify-center ${className} ${
        showAnimation ? 'animate-direction-change' : ''
      }`}
    >
      {/* Circular Arrow */}
      <div className="relative w-12 h-12">
        <svg 
          className={`w-full h-full transition-transform duration-500 ${
            direction === 'counterclockwise' ? 'rotate-180' : ''
          }`} 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor"
        >
          {/* Circular path */}
          <circle 
            cx="12" 
            cy="12" 
            r="8" 
            strokeWidth="2" 
            strokeDasharray="4 2"
            className="text-gray-400"
          />
          
          {/* Arrow */}
          <path 
            d="M16 12l-4-4v3H8v2h4v3l4-4z" 
            fill="currentColor"
            className="text-reddit-orange"
          />
        </svg>
        
        {/* Direction label */}
        <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs font-medium text-gray-600 dark:text-gray-400 whitespace-nowrap">
          {direction === 'clockwise' ? 'Clockwise' : 'Counter-clockwise'}
        </div>
      </div>
    </div>
  );
});

DirectionIndicator.displayName = 'DirectionIndicator';
