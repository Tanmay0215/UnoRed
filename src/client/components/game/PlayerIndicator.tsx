import React from 'react';
import { Player } from '../../../shared/types/api';
import { shouldShowUnoIndicator } from '../../../shared/utils/gameUtils';

interface PlayerIndicatorProps {
  player: Player;
  isCurrentPlayer: boolean;
  position: 'top' | 'bottom' | 'left' | 'right';
  direction: 'clockwise' | 'counterclockwise';
  className?: string;
}

export const PlayerIndicator: React.FC<PlayerIndicatorProps> = ({
  player,
  isCurrentPlayer,
  position,
  direction,
  className = ''
}) => {
  const { username, avatar, cardCount } = player;
  const showUnoIndicator = shouldShowUnoIndicator(player);
  
  // Get initials for fallback avatar
  const initials = username.slice(0, 2).toUpperCase();

  // Determine layout based on position
  const isVertical = position === 'left' || position === 'right';
  const flexDirection = isVertical ? 'flex-col' : 'flex-row';
  const alignItems = isVertical ? 'items-center' : 'items-center';
  const spacing = isVertical ? 'space-y-2' : 'space-x-3';

  // Turn indicator animation
  const turnIndicatorClass = isCurrentPlayer 
    ? 'ring-4 ring-reddit-orange ring-opacity-75 animate-pulse' 
    : '';

  return (
    <div className={`relative ${className}`}>
      <div className={`flex ${flexDirection} ${alignItems} ${spacing} p-3 bg-white/10 backdrop-blur-sm rounded-lg border border-white/20 transition-all duration-300 ${
        isCurrentPlayer ? 'bg-white/20 border-reddit-orange/50' : ''
      }`}>
        
        {/* Player Avatar */}
        <div className="relative">
          <div className={`w-12 h-12 rounded-full overflow-hidden border-2 transition-all duration-300 ${
            isCurrentPlayer ? 'border-reddit-orange' : 'border-white/30'
          } ${turnIndicatorClass}`}>
            {avatar ? (
              <img 
                src={avatar} 
                alt={`${username}'s avatar`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  // Fallback to initials if image fails to load
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const parent = target.parentElement;
                  if (parent) {
                    parent.innerHTML = `<div class="w-full h-full bg-reddit-orange flex items-center justify-center text-white font-bold text-sm">${initials}</div>`;
                  }
                }}
              />
            ) : (
              <div className="w-full h-full bg-reddit-orange flex items-center justify-center text-white font-bold text-sm">
                {initials}
              </div>
            )}
          </div>

          {/* Current Player Indicator */}
          {isCurrentPlayer && (
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-reddit-orange rounded-full border-2 border-white flex items-center justify-center">
              <div className="w-2 h-2 bg-white rounded-full animate-ping"></div>
            </div>
          )}

          {/* UNO Indicator */}
          {showUnoIndicator && (
            <div className="absolute -bottom-1 -right-1 bg-yellow-500 text-yellow-900 rounded-full px-1.5 py-0.5 text-xs font-bold border border-yellow-600 animate-bounce">
              UNO!
            </div>
          )}
        </div>

        {/* Player Info */}
        <div className={`text-center ${isVertical ? '' : 'flex-1'}`}>
          <div className="text-white font-medium text-sm truncate max-w-20">
            {username}
          </div>
          
          {/* Card Count */}
          <div className="flex items-center justify-center space-x-1 mt-1">
            <div className={`bg-white/20 rounded-full px-2 py-1 text-xs font-bold transition-colors duration-300 ${
              cardCount === 1 ? 'bg-yellow-500/80 text-yellow-900' :
              cardCount <= 3 ? 'bg-orange-500/80 text-orange-900' :
              'text-white'
            }`}>
              {cardCount}
            </div>
            <span className="text-white/70 text-xs">
              {cardCount === 1 ? 'card' : 'cards'}
            </span>
          </div>
        </div>

        {/* Direction Arrow (only show for current player) */}
        {isCurrentPlayer && (
          <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
            <div className={`w-0 h-0 border-l-4 border-r-4 border-b-4 border-transparent border-b-reddit-orange transition-transform duration-300 ${
              direction === 'counterclockwise' ? 'rotate-180' : ''
            }`}></div>
          </div>
        )}
      </div>

      {/* Player Status Indicators */}
      <div className="absolute top-0 right-0 flex flex-col space-y-1">
        {/* Away/Inactive Indicator */}
        {!player.isActive && (
          <div className="bg-gray-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
            <span>💤</span>
          </div>
        )}
        
        {/* Low Cards Warning */}
        {cardCount <= 3 && cardCount > 1 && (
          <div className="bg-orange-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
            !
          </div>
        )}
      </div>
    </div>
  );
};
