import React from 'react';
import { useGame, gameActions } from '../../contexts/GameContext';
import { GameBoard } from '../game/GameBoard';
import { PlayerHand } from '../game/PlayerHand';
import { ActionPanel } from '../game/ActionPanel';
import { GameStatus } from '../game/GameStatus';
import { getPlayableCards } from '../../../shared/utils/gameUtils';

export const GameScreen: React.FC = () => {
  const { state, dispatch } = useGame();
  const { 
    gameState, 
    playerHand, 
    isMyTurn, 
    selectedCard, 
    currentUser, 
    isLoading,
    playableCards 
  } = state;

  // Mock function to simulate playing a card
  const handlePlayCard = (card: any, _selectedColor?: any) => {
    if (!card) return;
    
    dispatch(gameActions.setLoading(true));
    // This will be connected to actual API in later tasks
    setTimeout(() => {
      dispatch(gameActions.setLoading(false));
      dispatch(gameActions.setSelectedCard(null));
    }, 500);
  };

  // Mock function to simulate drawing a card
  const handleDrawCard = () => {
    dispatch(gameActions.setLoading(true));
    // This will be connected to actual API in later tasks
    setTimeout(() => {
      dispatch(gameActions.setLoading(false));
    }, 500);
  };

  // Mock function to simulate calling UNO
  const handleCallUno = () => {
    dispatch(gameActions.setLoading(true));
    // This will be connected to actual API in later tasks
    setTimeout(() => {
      dispatch(gameActions.setLoading(false));
    }, 500);
  };

  // Mock function to return to lobby
  const handleReturnToLobby = () => {
    dispatch(gameActions.setCurrentScreen('lobby'));
    dispatch(gameActions.resetGameState());
  };

  // Mock function to simulate game ending
  const handleEndGame = () => {
    dispatch(gameActions.setCurrentScreen('post-game'));
  };

  // Handle card selection
  const handleCardSelect = (card: any) => {
    dispatch(gameActions.setSelectedCard(card));
  };

  // Create mock game state if none exists
  const mockGameState = gameState || {
    id: 'mock-game',
    players: [
      { 
        id: currentUser?.id || 'user-1', 
        username: currentUser?.username || 'You', 
        avatar: currentUser?.avatar || '', 
        cardCount: playerHand.length, 
        hasCalledUno: false, 
        isActive: true 
      },
      { 
        id: 'opponent-1', 
        username: 'Opponent', 
        avatar: '', 
        cardCount: 5, 
        hasCalledUno: false, 
        isActive: true 
      }
    ],
    currentPlayerIndex: isMyTurn ? 0 : 1,
    direction: 'clockwise' as const,
    discardPile: [{ id: 'top-card', type: 'number' as const, color: 'red' as const, value: 7 }],
    drawPileCount: 42,
    currentColor: 'red' as const,
    gamePhase: 'playing' as const
  };

  // Calculate playable cards if not already set
  const topCard = mockGameState.discardPile[mockGameState.discardPile.length - 1];
  const currentPlayableCards = playableCards.length > 0 
    ? playableCards 
    : topCard
      ? getPlayableCards(playerHand, topCard, mockGameState.currentColor)
      : playerHand;

  return (
    <div className="min-h-screen flex flex-col p-4 space-y-4">
      {/* Game Header */}
      <div className="bg-reddit-card rounded-lg p-4 shadow-lg">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-reddit-orange">
            UNO Game
          </h1>
          <div className="flex gap-2">
            <button
              onClick={handleReturnToLobby}
              className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded transition-colors duration-200"
            >
              Leave Game
            </button>
            <button
              onClick={handleEndGame}
              className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded transition-colors duration-200"
            >
              End Game (Demo)
            </button>
          </div>
        </div>
      </div>

      {/* Main Game Layout */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-4">
        
        {/* Left Sidebar - Game Status (Desktop) */}
        <div className="hidden lg:block">
          <GameStatus 
            gameState={mockGameState}
            {...(currentUser?.id && { currentUserId: currentUser.id })}
          />
        </div>

        {/* Center - Game Board */}
        <div className="lg:col-span-2">
          <GameBoard gameState={mockGameState} />
        </div>

        {/* Right Sidebar - Action Panel (Desktop) */}
        <div className="hidden lg:block">
          <ActionPanel
            selectedCard={selectedCard}
            isMyTurn={isMyTurn}
            isLoading={isLoading}
            playerHandCount={playerHand.length}
            hasCalledUno={false}
            canDrawCard={true}
            onPlayCard={handlePlayCard}
            onDrawCard={handleDrawCard}
            onCallUno={handleCallUno}
          />
        </div>
      </div>

      {/* Mobile Layout - Bottom Sections */}
      <div className="lg:hidden space-y-4">
        {/* Game Status (Mobile) */}
        <GameStatus 
          gameState={mockGameState}
          {...(currentUser?.id && { currentUserId: currentUser.id })}
        />

        {/* Action Panel (Mobile) */}
        <ActionPanel
          selectedCard={selectedCard}
          isMyTurn={isMyTurn}
          isLoading={isLoading}
          playerHandCount={playerHand.length}
          hasCalledUno={false}
          canDrawCard={true}
          onPlayCard={handlePlayCard}
          onDrawCard={handleDrawCard}
          onCallUno={handleCallUno}
        />
      </div>

      {/* Player Hand - Always at Bottom */}
      <div className="mt-4">
        <PlayerHand
          cards={playerHand}
          playableCards={currentPlayableCards}
          selectedCard={selectedCard}
          onCardSelect={handleCardSelect}
          isMyTurn={isMyTurn}
          {...(topCard && { topCard })}
          currentColor={mockGameState.currentColor}
        />
      </div>
    </div>
  );
};
