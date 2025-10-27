import React, { useEffect, useRef } from 'react';
import { UnoGameState, Player } from '../../../shared/types/api';
import { shouldShowUnoIndicator } from '../../../shared/utils/gameUtils';
import { useTurnAnimations } from '../../hooks/useTurnAnimations';

interface GameStatusProps {
  gameState: UnoGameState;
  currentUserId?: string;
  className?: string;
  previousGameState?: UnoGameState;
}

interface PlayerStatusProps {
  player: Player;
  isCurrentPlayer: boolean;
  isCurrentUser: boolean;
  position: number;
  totalPlayers: number;
  playerRef?: (element: HTMLElement | null) => void;
}

const PlayerStatus: React.FC<PlayerStatusProps> = ({
  player,
  isCurrentPlayer,
  isCurrentUser,
  position,
  totalPlayers,
  playerRef
}) => {
  const { username, cardCount } = player;
  const showUnoIndicator = shouldShowUnoIndicator(player);
  const initials = username.slice(0, 2).toUpperCase();

  // Calculate position around the status circle
  const angle = (position / totalPlayers) * 360;
  const radius = window.innerWidth < 640 ? 48 : 60; // Smaller radius on mobile
  const x = Math.cos((angle - 90) * Math.PI / 180) * radius;
  const y = Math.sin((angle - 90) * Math.PI / 180) * radius;

  return (
    <div 
      ref={playerRef}
      className="absolute transform -translate-x-1/2 -translate-y-1/2"
      style={{
        left: `calc(50% + ${x}px)`,
        top: `calc(50% + ${y}px)`
      }}
    >
      <div className={`relative flex flex-col items-center space-y-1 transition-all duration-300 ${
        isCurrentPlayer ? 'scale-110' : ''
      }`}>
        
        {/* Player Avatar */}
        <div className={`relative w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 transition-all duration-300 ${
          isCurrentPlayer 
            ? 'border-reddit-orange ring-2 ring-reddit-orange ring-opacity-50 animate-pulse' 
            : isCurrentUser
              ? 'border-reddit-blue'
              : 'border-gray-300 dark:border-gray-600'
        }`}>
          <div className={`w-full h-full rounded-full flex items-center justify-center text-white font-bold text-xs sm:text-sm ${
            isCurrentUser ? 'bg-reddit-blue' : 'bg-reddit-orange'
          }`}>
            {initials}
          </div>

          {/* Current Player Indicator */}
          {isCurrentPlayer && (
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-reddit-orange rounded-full border-2 border-white flex items-center justify-center">
              <div className="w-2 h-2 bg-white rounded-full animate-ping"></div>
            </div>
          )}

          {/* UNO Indicator */}
          {showUnoIndicator && (
            <div className="absolute -bottom-1 -right-1 bg-yellow-500 text-yellow-900 rounded-full px-1 py-0.5 text-xs font-bold border border-yellow-600 animate-bounce">
              UNO
            </div>
          )}
        </div>

        {/* Player Info */}
        <div className="text-center">
          <div className={`text-xs font-medium truncate max-w-12 sm:max-w-16 ${
            isCurrentUser ? 'text-reddit-blue' : 'text-gray-700 dark:text-gray-300'
          }`}>
            {isCurrentUser ? 'You' : username}
          </div>
          
          {/* Card Count */}
          <div className={`text-xs px-1.5 sm:px-2 py-0.5 rounded-full font-bold ${
            cardCount === 1 
              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' 
              : cardCount <= 3 
                ? 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
                : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
          }`}>
            {cardCount}
          </div>
        </div>

        {/* Status Indicators */}
        {!player.isActive && (
          <div className="absolute -top-2 -left-2 bg-gray-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-xs">
            💤
          </div>
        )}
      </div>
    </div>
  );
};

export const GameStatus: React.FC<GameStatusProps> = ({
  gameState,
  currentUserId,
  className = '',
  previousGameState
}) => {
  const { players, currentPlayerIndex, direction, currentColor, discardPile, drawPileCount } = gameState;
  const currentPlayer = players[currentPlayerIndex];
  const topCard = discardPile[discardPile.length - 1];
  
  const { highlightPlayer, animateDirectionChange, animateColorChange, showTurnIndicator } = useTurnAnimations();
  const playerRefs = useRef<Map<string, HTMLElement>>(new Map());
  const directionRef = useRef<HTMLElement>(null);
  const colorRef = useRef<HTMLElement>(null);
  
  // Handle turn changes and animations
  useEffect(() => {
    if (!previousGameState) return;
    
    const prevCurrentPlayerIndex = previousGameState.currentPlayerIndex;
    const prevDirection = previousGameState.direction;
    const prevColor = previousGameState.currentColor;
    
    // Animate turn change
    if (prevCurrentPlayerIndex !== currentPlayerIndex) {
      const currentPlayerElement = currentPlayer ? playerRefs.current.get(currentPlayer.id) : null;
      if (currentPlayerElement && currentPlayer) {
        highlightPlayer(currentPlayerElement);
        showTurnIndicator(currentPlayerElement, currentPlayer.username);
      }
    }
    
    // Animate direction change
    if (prevDirection !== direction && directionRef.current) {
      animateDirectionChange(directionRef.current);
    }
    
    // Animate color change
    if (prevColor !== currentColor && colorRef.current) {
      animateColorChange(colorRef.current, currentColor);
    }
  }, [currentPlayerIndex, direction, currentColor, previousGameState, currentPlayer, highlightPlayer, animateDirectionChange, animateColorChange, showTurnIndicator]);
  
  const setPlayerRef = (playerId: string, element: HTMLElement | null) => {
    if (element) {
      playerRefs.current.set(playerId, element);
    } else {
      playerRefs.current.delete(playerId);
    }
  };

  return (
    <div className={`bg-reddit-card rounded-lg shadow-lg ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-reddit-orange">
          Game Status
        </h3>
      </div>

      <div className="p-4 space-y-6">
        
        {/* Current Turn */}
        <div className="text-center">
          <div className="bg-gradient-to-r from-reddit-orange/10 to-reddit-blue/10 rounded-lg p-4 border border-reddit-orange/20">
            <div className="flex items-center justify-center space-x-2 mb-2">
              <div className="w-3 h-3 bg-reddit-orange rounded-full animate-pulse"></div>
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Current Turn
              </span>
            </div>
            <div className="text-xl font-bold text-reddit-orange">
              {currentPlayer?.id === currentUserId ? 'Your Turn!' : currentPlayer?.username}
            </div>
            {currentPlayer?.id !== currentUserId && (
              <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Waiting for their move...
              </div>
            )}
          </div>
        </div>

        {/* Players Circle */}
        <div className="relative">
          <div className="w-32 h-32 sm:w-40 sm:h-40 mx-auto relative">
            {/* Center Circle */}
            <div className="absolute inset-0 rounded-full border-2 border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center">
              <div className="text-center">
                <div className="text-xl sm:text-2xl mb-1">🎮</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {players.length} Players
                </div>
              </div>
            </div>

            {/* Players positioned around circle */}
            {players.map((player, index) => (
              <PlayerStatus
                key={player.id}
                player={player}
                isCurrentPlayer={index === currentPlayerIndex}
                isCurrentUser={player.id === currentUserId}
                position={index}
                totalPlayers={players.length}
                playerRef={(el) => setPlayerRef(player.id, el)}
              />
            ))}
          </div>
        </div>

        {/* Game Info Grid */}
        <div className="grid grid-cols-2 gap-2 sm:gap-4">
          
          {/* Current Color */}
          <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-2 sm:p-3 text-center">
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-1 sm:mb-2">Color</div>
            <div className="flex items-center justify-center space-x-1 sm:space-x-2">
              <div 
                className={`w-4 h-4 sm:w-6 sm:h-6 rounded-full border-2 border-gray-300 transition-all duration-300 ${
                  currentColor === 'red' ? 'bg-uno-red' :
                  currentColor === 'blue' ? 'bg-uno-blue' :
                  currentColor === 'green' ? 'bg-uno-green' :
                  currentColor === 'yellow' ? 'bg-uno-yellow' :
                  'bg-gray-400'
                }`}
              />
              <span className="text-xs sm:text-sm font-medium capitalize text-gray-700 dark:text-gray-300">
                {currentColor}
              </span>
            </div>
          </div>

          {/* Direction */}
          <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3 text-center">
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">Direction</div>
            <div className="flex items-center justify-center space-x-2">
              <div 
                ref={directionRef as React.RefObject<HTMLDivElement>}
                className={`transform transition-transform duration-300 ${
                  direction === 'counterclockwise' ? 'rotate-180' : ''
                }`}
              >
                <svg className="w-6 h-6 text-gray-700 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {direction === 'clockwise' ? 'Clockwise' : 'Counter-clockwise'}
              </span>
            </div>
          </div>

          {/* Cards Left */}
          <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3 text-center">
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">Draw Pile</div>
            <div className="flex items-center justify-center space-x-2">
              <svg className="w-5 h-5 text-gray-700 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {drawPileCount} cards
              </span>
            </div>
            {drawPileCount <= 10 && drawPileCount > 0 && (
              <div className="text-xs text-orange-600 dark:text-orange-400 mt-1">
                Running low!
              </div>
            )}
          </div>

          {/* Last Card */}
          <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3 text-center">
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">Top Card</div>
            {topCard ? (
              <div className="flex items-center justify-center space-x-2">
                <div 
                  className={`w-5 h-5 rounded border ${
                    topCard.color === 'red' ? 'bg-uno-red' :
                    topCard.color === 'blue' ? 'bg-uno-blue' :
                    topCard.color === 'green' ? 'bg-uno-green' :
                    topCard.color === 'yellow' ? 'bg-uno-yellow' :
                    'bg-gray-800'
                  }`}
                />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {topCard.type === 'number' ? topCard.value :
                   topCard.type === 'skip' ? 'Skip' :
                   topCard.type === 'reverse' ? 'Reverse' :
                   topCard.type === 'draw2' ? '+2' :
                   topCard.type === 'wild' ? 'Wild' :
                   '+4'}
                </span>
              </div>
            ) : (
              <span className="text-sm text-gray-500 dark:text-gray-400">None</span>
            )}
          </div>
        </div>

        {/* Special Status Messages */}
        <div className="space-y-2">
          {/* UNO Players */}
          {players.filter(shouldShowUnoIndicator).length > 0 && (
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
              <div className="flex items-center space-x-2">
                <span className="text-yellow-600 dark:text-yellow-400">🎯</span>
                <div>
                  <div className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                    UNO Called!
                  </div>
                  <div className="text-xs text-yellow-600 dark:text-yellow-400">
                    {players.filter(shouldShowUnoIndicator).map(p => p.username).join(', ')} {players.filter(shouldShowUnoIndicator).length === 1 ? 'has' : 'have'} one card left
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Low Cards Warning */}
          {players.filter(p => p.cardCount <= 3 && p.cardCount > 1).length > 0 && (
            <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-3">
              <div className="flex items-center space-x-2">
                <span className="text-orange-600 dark:text-orange-400">⚠️</span>
                <div>
                  <div className="text-sm font-medium text-orange-800 dark:text-orange-200">
                    Players with few cards
                  </div>
                  <div className="text-xs text-orange-600 dark:text-orange-400">
                    Watch out for {players.filter(p => p.cardCount <= 3 && p.cardCount > 1).map(p => p.username).join(', ')}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
