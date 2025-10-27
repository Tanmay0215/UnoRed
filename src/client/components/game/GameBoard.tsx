import React from 'react';
import { useGame } from '../../contexts/GameContext';
import { DiscardPile } from './DiscardPile';
import { DrawPile } from './DrawPile';
import { PlayerIndicator } from './PlayerIndicator';
import { UnoGameState } from '../../../shared/types/api';

interface GameBoardProps {
  gameState?: UnoGameState;
  className?: string;
}

export const GameBoard: React.FC<GameBoardProps> = ({ 
  gameState: propGameState, 
  className = '' 
}) => {
  const { state } = useGame();
  
  // Use prop gameState if provided, otherwise use context
  const gameState = propGameState || state.gameState;
  
  if (!gameState) {
    return (
      <div className={`flex items-center justify-center p-8 ${className}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-reddit-orange mx-auto mb-4"></div>
          <p className="text-game-text-muted">Loading game...</p>
        </div>
      </div>
    );
  }

  const { discardPile, drawPileCount, currentColor, players, currentPlayerIndex, direction } = gameState;
  const topCard = discardPile[discardPile.length - 1];

  return (
    <div className={`relative bg-gradient-to-br from-green-600 to-green-800 rounded-xl p-3 sm:p-6 min-h-[300px] sm:min-h-[400px] ${className}`}>
      {/* Game Board Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="w-full h-full bg-repeat" style={{
          backgroundImage: `radial-gradient(circle at 25% 25%, white 2px, transparent 2px)`,
          backgroundSize: '30px 30px'
        }}></div>
      </div>

      {/* Central Game Area */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full space-y-4 sm:space-y-8">
        
        {/* Top Players */}
        <div className="flex justify-center space-x-4 sm:space-x-8">
          {players.map((player, index) => {
            // Position players around the board (top area)
            if (index === 1 || (players.length === 3 && index === 2)) {
              return (
                <PlayerIndicator
                  key={player.id}
                  player={player}
                  isCurrentPlayer={index === currentPlayerIndex}
                  position="top"
                  direction={direction}
                />
              );
            }
            return null;
          })}
        </div>

        {/* Middle Row - Left Player, Center Cards, Right Player */}
        <div className="flex items-center justify-between w-full max-w-4xl">
          
          {/* Left Player */}
          <div className="flex flex-col space-y-2 sm:space-y-4">
            {players.map((player, index) => {
              if (players.length >= 4 && index === 3) {
                return (
                  <PlayerIndicator
                    key={player.id}
                    player={player}
                    isCurrentPlayer={index === currentPlayerIndex}
                    position="left"
                    direction={direction}
                  />
                );
              }
              return null;
            })}
          </div>

          {/* Center - Discard and Draw Piles */}
          <div className="flex items-center space-x-4 sm:space-x-8">
            <DrawPile 
              cardCount={drawPileCount}
              onClick={() => {
                // This will be handled by ActionPanel component
                console.log('Draw pile clicked');
              }}
            />
            
            <div className="flex flex-col items-center space-y-2">
              <DiscardPile 
                topCard={topCard || undefined}
                currentColor={currentColor}
              />
              
              {/* Current Color Indicator */}
              <div className="flex items-center space-x-1 sm:space-x-2 bg-white/90 rounded-full px-2 sm:px-3 py-1 shadow-lg">
                <span className="text-xs sm:text-sm font-medium text-gray-700">Color:</span>
                <div 
                  className={`w-3 h-3 sm:w-4 sm:h-4 rounded-full border-2 border-gray-300 ${
                    currentColor === 'red' ? 'bg-uno-red' :
                    currentColor === 'blue' ? 'bg-uno-blue' :
                    currentColor === 'green' ? 'bg-uno-green' :
                    currentColor === 'yellow' ? 'bg-uno-yellow' :
                    'bg-gray-400'
                  }`}
                />
                <span className="text-xs sm:text-sm font-medium text-gray-700 capitalize">
                  {currentColor}
                </span>
              </div>
            </div>
          </div>

          {/* Right Player */}
          <div className="flex flex-col space-y-2 sm:space-y-4">
            {players.map((player, index) => {
              if (players.length >= 3 && index === 2 && players.length !== 3) {
                return (
                  <PlayerIndicator
                    key={player.id}
                    player={player}
                    isCurrentPlayer={index === currentPlayerIndex}
                    position="right"
                    direction={direction}
                  />
                );
              }
              return null;
            })}
          </div>
        </div>

        {/* Bottom Players */}
        <div className="flex justify-center space-x-4 sm:space-x-8">
          {players.map((player, index) => {
            // Current user is always at bottom (index 0)
            // For 3 players, show player at index 1 at bottom too
            if (index === 0 || (players.length === 3 && index === 1)) {
              return (
                <PlayerIndicator
                  key={player.id}
                  player={player}
                  isCurrentPlayer={index === currentPlayerIndex}
                  position="bottom"
                  direction={direction}
                />
              );
            }
            return null;
          })}
        </div>

        {/* Direction Indicator */}
        <div className="absolute top-2 right-2 sm:top-4 sm:right-4 bg-white/90 rounded-full p-1 sm:p-2 shadow-lg">
          <div className="flex items-center space-x-1 sm:space-x-2">
            <span className="text-xs sm:text-sm font-medium text-gray-700 hidden sm:inline">Direction:</span>
            <div className={`transform transition-transform duration-300 ${
              direction === 'counterclockwise' ? 'rotate-180' : ''
            }`}>
              <svg 
                className="w-4 h-4 sm:w-5 sm:h-5 text-gray-700" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M9 5l7 7-7 7" 
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
