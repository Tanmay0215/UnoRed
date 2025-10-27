import React, { forwardRef } from 'react';

interface DrawPileProps {
  cardCount: number;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  animationClass?: string;
}

export const DrawPile = forwardRef<HTMLDivElement, DrawPileProps>(({ 
  cardCount, 
  onClick, 
  className = '',
  disabled = false,
  animationClass = ''
}, ref) => {
  const handleClick = () => {
    if (!disabled && onClick) {
      onClick();
    }
  };

  return (
    <div ref={ref} className={`relative ${className}`}>
      {/* Card Stack Effect - Multiple cards to show pile depth */}
      <div className="absolute top-2 left-2 w-20 h-28 bg-gray-800 rounded-lg opacity-40"></div>
      <div className="absolute top-1 left-1 w-20 h-28 bg-gray-700 rounded-lg opacity-60"></div>
      
      {/* Top Card */}
      <div 
        className={`relative w-20 h-28 bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg border-2 border-gray-600 flex flex-col items-center justify-center text-white shadow-xl transition-all duration-200 ${animationClass} ${
          onClick && !disabled 
            ? 'cursor-pointer hover:scale-105 hover:border-reddit-orange hover:shadow-2xl' 
            : disabled 
              ? 'opacity-50 cursor-not-allowed'
              : 'cursor-default'
        }`}
        onClick={handleClick}
        role={onClick ? "button" : "img"}
        aria-label={`Draw pile with ${cardCount} cards remaining`}
        tabIndex={onClick && !disabled ? 0 : -1}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && onClick && !disabled) {
            e.preventDefault();
            handleClick();
          }
        }}
      >
        {/* UNO Logo/Pattern */}
        <div className="text-center">
          <div className="text-lg font-bold mb-1">UNO</div>
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-uno-red rounded-full"></div>
            <div className="w-2 h-2 bg-uno-blue rounded-full"></div>
            <div className="w-2 h-2 bg-uno-green rounded-full"></div>
            <div className="w-2 h-2 bg-uno-yellow rounded-full"></div>
          </div>
        </div>

        {/* Card Back Pattern */}
        <div className="absolute inset-2 border border-gray-500 rounded opacity-30"></div>
        <div className="absolute inset-3 border border-gray-400 rounded opacity-20"></div>

        {/* Hover Effect Overlay */}
        {onClick && !disabled && (
          <div className="absolute inset-0 bg-reddit-orange opacity-0 hover:opacity-10 rounded-lg transition-opacity duration-200"></div>
        )}
      </div>

      {/* Card Count Indicator */}
      <div className="text-center mt-2 space-y-1">
        <div className="bg-white/90 rounded-full px-2 py-1 inline-block shadow-sm">
          <span className="text-xs font-bold text-gray-800">{cardCount}</span>
        </div>
        <div>
          <span className="text-xs text-white/80 font-medium">Draw Pile</span>
        </div>
      </div>

      {/* Low Card Warning */}
      {cardCount <= 10 && cardCount > 0 && (
        <div className="absolute -top-2 -right-2 bg-yellow-500 text-yellow-900 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold animate-pulse">
          !
        </div>
      )}

      {/* Empty Pile Indicator */}
      {cardCount === 0 && (
        <div className="absolute inset-0 bg-red-500/20 rounded-lg border-2 border-red-500 border-dashed flex items-center justify-center">
          <span className="text-red-200 text-xs font-bold">EMPTY</span>
        </div>
      )}
    </div>
  );
});
