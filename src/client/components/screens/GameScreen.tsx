import React, { useEffect } from 'react';
import { useGame, gameActions } from '../../contexts/GameContext';
import { useGameApi } from '../../hooks/useGameApi';
import { GameBoard } from '../game/GameBoard';
import { PlayerHand } from '../game/PlayerHand';
import { ActionPanel } from '../game/ActionPanel';
import { GameStatus } from '../game/GameStatus';
import { getPlayableCards } from '../../../shared/utils/gameUtils';
import { useOrientation } from '../../hooks/useOrientation';
import { Card, UnoColor } from '../../../shared/types/api';

export const GameScreen: React.FC = () => {
  const { state, dispatch } = useGame();
  const orientation = useOrientation();
  const { 
    gameState, 
    playerHand, 
    isMyTurn, 
    selectedCard, 
    currentUser, 
    isLoading,
    playableCards,
    error 
  } = state;

  const {
    playCard,
    drawCard,
    callUno,
    leaveGame,
    refreshGameState,
    clearError,
  } = useGameApi();

  // Handle playing a card
  const handlePlayCard = async (card: Card, selectedColor?: UnoColor) => {
    if (!card || !gameState) return;
    
    try {
      await playCard(card, selectedColor);
    } catch (error) {
      console.error('Failed to play card:', error);
    }
  };

  // Handle drawing a card
  const handleDrawCard = async () => {
    if (!gameState) return;
    
    try {
      await drawCard();
    } catch (error) {
      console.error('Failed to draw card:', error);
    }
  };

  // Handle calling UNO
  const handleCallUno = async () => {
    if (!gameState) return;
    
    try {
      await callUno();
    } catch (error) {
      console.error('Failed to call UNO:', error);
    }
  };

  // Handle leaving the game
  const handleReturnToLobby = async () => {
    if (!gameState) {
      dispatch(gameActions.setCurrentScreen('lobby'));
      return;
    }
    
    try {
      await leaveGame(gameState.id);
    } catch (error) {
      console.error('Failed to leave game:', error);
      // Force return to lobby even if API call fails
      dispatch(gameActions.setCurrentScreen('lobby'));
      dispatch(gameActions.resetGameState());
    }
  };

  // Handle game ending (when game phase is finished)
  const handleGameEnd = () => {
    dispatch(gameActions.setCurrentScreen('post-game'));
  };

  // Check if game has ended
  useEffect(() => {
    if (gameState?.gamePhase === 'finished') {
      handleGameEnd();
    }
  }, [gameState?.gamePhase]);

  // Handle card selection
  const handleCardSelect = (card: Card) => {
    dispatch(gameActions.setSelectedCard(card));
  };

  // Calculate playable cards
  const topCard = gameState?.discardPile[gameState.discardPile.length - 1];
  const currentPlayableCards = playableCards.length > 0 
    ? playableCards 
    : (topCard && gameState)
      ? getPlayableCards(playerHand, topCard, gameState.currentColor)
      : [];

  // Update playable cards when game state changes
  useEffect(() => {
    if (gameState && topCard) {
      const newPlayableCards = getPlayableCards(playerHand, topCard, gameState.currentColor);
      dispatch(gameActions.setPlayableCards(newPlayableCards));
    }
  }, [gameState, playerHand, topCard, dispatch]);

  // Show loading screen if no game state
  if (!gameState) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-game-background">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-reddit-orange border-t-transparent rounded-full animate-spin mx-auto"></div>
          <h2 className="text-xl font-semibold text-game-text">Loading Game...</h2>
          <p className="text-game-text-muted">Please wait while we load your game</p>
          <button
            onClick={handleReturnToLobby}
            className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200"
          >
            Return to Lobby
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col transition-all duration-300 ${
      orientation === 'landscape' ? 'p-2 space-y-2' : 'p-4 space-y-4'
    }`}>
      {/* Game Header */}
      <div className="bg-reddit-card rounded-lg shadow-lg">
        <div className={`flex justify-between items-center ${
          orientation === 'landscape' ? 'p-2' : 'p-4'
        }`}>
          <h1 className={`font-bold text-reddit-orange ${
            orientation === 'landscape' ? 'text-lg' : 'text-2xl'
          }`}>
            UNO Game
          </h1>
          <div className="flex gap-2">
            <button
              onClick={refreshGameState}
              disabled={isLoading}
              className={`bg-blue-500 hover:bg-blue-600 text-white font-bold rounded transition-colors duration-200 touch-target disabled:opacity-50 ${
                orientation === 'landscape' ? 'py-1 px-2 text-sm' : 'py-2 px-4'
              }`}
              style={{ minHeight: '44px' }}
              title="Refresh game state"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                'Refresh'
              )}
            </button>
            <button
              onClick={handleReturnToLobby}
              disabled={isLoading}
              className={`bg-gray-500 hover:bg-gray-600 text-white font-bold rounded transition-colors duration-200 touch-target disabled:opacity-50 ${
                orientation === 'landscape' ? 'py-1 px-2 text-sm' : 'py-2 px-4'
              }`}
              style={{ minHeight: '44px' }}
            >
              Leave
            </button>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded animate-shake flex items-center justify-between">
          <span>{error}</span>
          <button
            onClick={clearError}
            className="text-red-700 hover:text-red-900 ml-4"
            aria-label="Dismiss error"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {/* Responsive Layout Based on Orientation and Screen Size */}
      {orientation === 'landscape' ? (
        /* Landscape Mobile Layout */
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-2">
          {/* Game Board - Takes most space */}
          <div className="md:col-span-2 lg:col-span-2">
            <GameBoard gameState={gameState} />
          </div>

          {/* Side Panel - Game Status + Actions */}
          <div className="md:col-span-1 lg:col-span-2 space-y-2">
            <div className="lg:grid lg:grid-cols-2 lg:gap-2 space-y-2 lg:space-y-0">
              <GameStatus 
                gameState={gameState}
                {...(currentUser?.id && { currentUserId: currentUser.id })}
              />
              <ActionPanel
                selectedCard={selectedCard}
                isMyTurn={isMyTurn}
                isLoading={isLoading}
                playerHandCount={playerHand.length}
                hasCalledUno={currentUser ? gameState.players.find(p => p.id === currentUser.id)?.hasCalledUno || false : false}
                canDrawCard={isMyTurn && !selectedCard}
                onPlayCard={handlePlayCard}
                onDrawCard={handleDrawCard}
                onCallUno={handleCallUno}
              />
            </div>
          </div>
        </div>
      ) : (
        /* Portrait Layout */
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-4">
          
          {/* Left Sidebar - Game Status (Desktop) */}
          <div className="hidden lg:block">
            <GameStatus 
              gameState={gameState}
              {...(currentUser?.id && { currentUserId: currentUser.id })}
            />
          </div>

          {/* Center - Game Board */}
          <div className="lg:col-span-2">
            <GameBoard gameState={gameState} />
          </div>

          {/* Right Sidebar - Action Panel (Desktop) */}
          <div className="hidden lg:block">
            <ActionPanel
              selectedCard={selectedCard}
              isMyTurn={isMyTurn}
              isLoading={isLoading}
              playerHandCount={playerHand.length}
              hasCalledUno={currentUser ? gameState.players.find(p => p.id === currentUser.id)?.hasCalledUno || false : false}
              canDrawCard={isMyTurn && !selectedCard}
              onPlayCard={handlePlayCard}
              onDrawCard={handleDrawCard}
              onCallUno={handleCallUno}
            />
          </div>
        </div>
      )}

      {/* Mobile Portrait Layout - Bottom Sections */}
      {orientation === 'portrait' && (
        <div className="lg:hidden space-y-4">
          {/* Game Status (Mobile Portrait) */}
          <GameStatus 
            gameState={gameState}
            {...(currentUser?.id && { currentUserId: currentUser.id })}
          />

          {/* Action Panel (Mobile Portrait) */}
          <ActionPanel
            selectedCard={selectedCard}
            isMyTurn={isMyTurn}
            isLoading={isLoading}
            playerHandCount={playerHand.length}
            hasCalledUno={currentUser ? gameState.players.find(p => p.id === currentUser.id)?.hasCalledUno || false : false}
            canDrawCard={isMyTurn && !selectedCard}
            onPlayCard={handlePlayCard}
            onDrawCard={handleDrawCard}
            onCallUno={handleCallUno}
          />
        </div>
      )}

      {/* Player Hand - Always at Bottom */}
      <div className={orientation === 'landscape' ? 'mt-2' : 'mt-4'}>
        <PlayerHand
          cards={playerHand}
          playableCards={currentPlayableCards}
          selectedCard={selectedCard}
          onCardSelect={handleCardSelect}
          isMyTurn={isMyTurn}
          {...(topCard && { topCard })}
          currentColor={gameState.currentColor}
        />
      </div>
    </div>
  );
};
