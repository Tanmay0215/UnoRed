import React, { forwardRef } from 'react';
import { Card, UnoColor } from '../../../shared/types/api';
import { getCardDisplayText, getCardDisplayName } from '../../../shared/utils/gameUtils';

interface DiscardPileProps {
  topCard?: Card;
  currentColor: UnoColor;
  className?: string;
  animationClass?: string;
}

export const DiscardPile = forwardRef<HTMLDivElement, DiscardPileProps>(({ 
  topCard, 
  currentColor, 
  className = '',
  animationClass = ''
}, ref) => {
  if (!topCard) {
    return (
      <div ref={ref} className={`relative ${className}`}>
        <div className="w-20 h-28 bg-gray-300 rounded-lg border-2 border-gray-400 flex items-center justify-center shadow-lg">
          <span className="text-gray-500 text-xs font-medium">Empty</span>
        </div>
        <div className="text-center mt-2">
          <span className="text-xs text-white/80 font-medium">Discard Pile</span>
        </div>
      </div>
    );
  }

  // Determine card color - use currentColor for wild cards
  const displayColor = topCard.type === 'wild' || topCard.type === 'wild_draw4' 
    ? currentColor 
    : topCard.color;

  const cardColorClass = 
    displayColor === 'red' ? 'bg-uno-red' :
    displayColor === 'blue' ? 'bg-uno-blue' :
    displayColor === 'green' ? 'bg-uno-green' :
    displayColor === 'yellow' ? 'bg-uno-yellow' :
    'bg-gray-800';

  const cardText = getCardDisplayText(topCard);
  const cardName = getCardDisplayName(topCard);

  return (
    <div ref={ref} className={`relative ${className}`}>
      {/* Card Stack Effect - Multiple cards underneath */}
      <div className="absolute top-1 left-1 w-20 h-28 bg-gray-600 rounded-lg opacity-60"></div>
      <div className="absolute top-0.5 left-0.5 w-20 h-28 bg-gray-700 rounded-lg opacity-80"></div>
      
      {/* Top Card */}
      <div 
        className={`relative w-20 h-28 ${cardColorClass} rounded-lg border-2 border-white/20 flex flex-col items-center justify-center text-white font-bold shadow-xl transform hover:scale-105 transition-transform duration-200 ${animationClass}`}
        role="img"
        aria-label={`Top card: ${cardName}`}
      >
        {/* Card Content */}
        <div className="text-center">
          {topCard.type === 'number' ? (
            <span className="text-2xl">{cardText}</span>
          ) : (
            <div className="flex flex-col items-center">
              <span className="text-lg">{cardText}</span>
              {(topCard.type === 'wild' || topCard.type === 'wild_draw4') && (
                <div className="flex space-x-1 mt-1">
                  <div className="w-2 h-2 bg-uno-red rounded-full"></div>
                  <div className="w-2 h-2 bg-uno-blue rounded-full"></div>
                  <div className="w-2 h-2 bg-uno-green rounded-full"></div>
                  <div className="w-2 h-2 bg-uno-yellow rounded-full"></div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Corner Numbers for Number Cards */}
        {topCard.type === 'number' && (
          <>
            <span className="absolute top-1 left-1 text-xs">{cardText}</span>
            <span className="absolute bottom-1 right-1 text-xs transform rotate-180">{cardText}</span>
          </>
        )}

        {/* Special Card Indicators */}
        {topCard.type !== 'number' && topCard.type !== 'wild' && topCard.type !== 'wild_draw4' && (
          <>
            <span className="absolute top-1 left-1 text-xs">{cardText}</span>
            <span className="absolute bottom-1 right-1 text-xs transform rotate-180">{cardText}</span>
          </>
        )}
      </div>

      {/* Label */}
      <div className="text-center mt-2">
        <span className="text-xs text-white/80 font-medium">Discard Pile</span>
      </div>

      {/* Glow effect for prominence */}
      <div className={`absolute inset-0 ${cardColorClass} rounded-lg opacity-20 blur-lg -z-10 scale-110`}></div>
    </div>
  );
});
