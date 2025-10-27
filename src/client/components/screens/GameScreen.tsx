import React from 'react';
import { useGame, gameActions } from '../../contexts/GameContext';

export const GameScreen: React.FC = () => {
  const { state, dispatch } = useGame();
  const { playerHand, isMyTurn, selectedCard, currentUser, isLoading } = state;

  // Mock function to simulate playing a card
  const handlePlayCard = () => {
    if (!selectedCard) return;
    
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

  return (
    <div className="min-h-screen flex flex-col p-4">
      {/* Game Header */}
      <div className="bg-reddit-card rounded-lg p-4 mb-4 shadow-lg">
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

      {/* Game Board Area */}
      <div className="flex-1 flex flex-col lg:flex-row gap-4">
        {/* Left Side - Game Board */}
        <div className="flex-1 bg-reddit-card rounded-lg p-6 shadow-lg">
          <h2 className="text-xl font-semibold mb-4 text-reddit-orange">
            Game Board
          </h2>
          
          {/* Mock Game Board */}
          <div className="flex flex-col items-center space-y-6">
            {/* Discard Pile */}
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-2">Discard Pile</h3>
              <div className="w-20 h-28 bg-uno-red rounded-lg flex items-center justify-center text-white font-bold shadow-lg">
                7
              </div>
              <p className="text-sm text-game-text-muted mt-2">
                Current Color: Red
              </p>
            </div>

            {/* Draw Pile */}
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-2">Draw Pile</h3>
              <div className="w-20 h-28 bg-gray-800 rounded-lg flex items-center justify-center text-white font-bold shadow-lg">
                ?
              </div>
              <p className="text-sm text-game-text-muted mt-2">
                Cards Left: 42
              </p>
            </div>

            {/* Players Status */}
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-2">Players</h3>
              <div className="flex gap-4">
                <div className="text-center">
                  <div className="w-12 h-12 bg-reddit-orange rounded-full flex items-center justify-center text-white font-bold">
                    {currentUser?.username?.[0]?.toUpperCase() || 'P'}
                  </div>
                  <p className="text-sm mt-1">You</p>
                  <p className="text-xs text-game-text-muted">{playerHand.length} cards</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-gray-500 rounded-full flex items-center justify-center text-white font-bold">
                    O
                  </div>
                  <p className="text-sm mt-1">Opponent</p>
                  <p className="text-xs text-game-text-muted">5 cards</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Player Hand and Actions */}
        <div className="lg:w-80 space-y-4">
          {/* Turn Status */}
          <div className="bg-reddit-card rounded-lg p-4 shadow-lg">
            <div className={`text-center p-3 rounded-lg ${isMyTurn ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
              {isMyTurn ? "It's your turn!" : "Waiting for opponent..."}
            </div>
          </div>

          {/* Player Hand */}
          <div className="bg-reddit-card rounded-lg p-4 shadow-lg">
            <h3 className="text-lg font-semibold mb-3 text-reddit-orange">
              Your Cards ({playerHand.length})
            </h3>
            
            {playerHand.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-game-text-muted">No cards in hand</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {playerHand.map((card) => (
                  <div
                    key={card.id}
                    onClick={() => dispatch(gameActions.setSelectedCard(
                      selectedCard?.id === card.id ? null : card
                    ))}
                    className={`w-full h-16 rounded-lg flex items-center justify-center text-white font-bold cursor-pointer transition-all duration-200 ${
                      selectedCard?.id === card.id 
                        ? 'ring-2 ring-reddit-orange scale-105' 
                        : 'hover:scale-105'
                    } ${
                      card.color === 'red' ? 'bg-uno-red' :
                      card.color === 'blue' ? 'bg-uno-blue' :
                      card.color === 'green' ? 'bg-uno-green' :
                      card.color === 'yellow' ? 'bg-uno-yellow' :
                      'bg-gray-800'
                    }`}
                  >
                    {card.type === 'number' ? card.value : 
                     card.type === 'skip' ? 'S' :
                     card.type === 'reverse' ? 'R' :
                     card.type === 'draw2' ? '+2' :
                     card.type === 'wild' ? 'W' :
                     '+4'}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="bg-reddit-card rounded-lg p-4 shadow-lg space-y-3">
            <h3 className="text-lg font-semibold text-reddit-orange">
              Actions
            </h3>
            
            <button
              onClick={handlePlayCard}
              disabled={!selectedCard || !isMyTurn || isLoading}
              className="w-full bg-reddit-orange hover:bg-reddit-orange-dark text-white font-bold py-3 px-4 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Playing...' : 'Play Card'}
            </button>
            
            <button
              onClick={handleDrawCard}
              disabled={!isMyTurn || isLoading}
              className="w-full bg-reddit-blue hover:bg-reddit-blue-dark text-white font-bold py-3 px-4 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Drawing...' : 'Draw Card'}
            </button>
            
            <button
              onClick={handleCallUno}
              disabled={playerHand.length !== 1 || !isMyTurn || isLoading}
              className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 px-4 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              UNO!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
