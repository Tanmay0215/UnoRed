import React, { useState } from 'react';
import { useGame, gameActions } from '../../contexts/GameContext';
import { WinnerDisplay } from '../game/WinnerDisplay';
import { Player, GameSettings } from '../../../shared/types/api';
import { apiService } from '../../services/apiService';

export const PostGameScreen: React.FC = () => {
  const { state, dispatch } = useGame();
  const { currentUser } = state;
  const [showWinnerDisplay, setShowWinnerDisplay] = useState(true);

  // Mock game results data
  const mockWinner: Player = {
    id: currentUser?.id || 'player1',
    username: currentUser?.username || 'Player 1',
    avatar: currentUser?.avatar || '/snoo.png',
    cardCount: 0,
    hasCalledUno: false,
    isActive: false
  };

  const mockPlayerRankings = [
    {
      player: mockWinner,
      finalScore: 0,
      place: 1,
      cardsRemaining: 0
    },
    {
      player: {
        id: 'player2',
        username: 'Opponent',
        avatar: '/snoo.png',
        cardCount: 3,
        hasCalledUno: false,
        isActive: false
      },
      finalScore: 25,
      place: 2,
      cardsRemaining: 3
    }
  ];

  const mockGameStats = {
    duration: '5:32',
    totalCardsPlayed: 47,
    specialCardsPlayed: 12,
    totalTurns: 28,
    longestTurn: '45s',
    fastestWin: '3:21'
  };

  // Navigation functions
  const handlePlayAgain = async () => {
    if (!state.gameState) return;
    
    dispatch(gameActions.setLoading(true));
    dispatch(gameActions.setError(null));
    
    try {
      // Requirement 5.5: Preserve the same player group if possible for rematch
      const currentPlayers = state.gameState.players;
      const gameSettings: GameSettings = {
        maxPlayers: currentPlayers.length,
        isPrivate: false, // Keep it open for the same players to rejoin
        allowSpectators: true
      };
      
      // Create a new game with the same settings
      const response = await apiService.createGame(gameSettings);
      
      if (response.type === 'game_created') {
        // Navigate to lobby and show the new game
        // This allows players to see who's joining the rematch
        dispatch(gameActions.setCurrentScreen('lobby'));
        
        // Update available games to include the new rematch game
        const currentGames = state.availableGames;
        const newGame = response.game;
        dispatch(gameActions.setAvailableGames([newGame, ...currentGames]));
        
        // Show success message about rematch with game ID
        dispatch(gameActions.setError(`Rematch created! Game ID: ${response.gameId}. Share this with other players to join.`));
      } else {
        throw new Error('Failed to create rematch game');
      }
    } catch (error) {
      dispatch(gameActions.setError(
        error instanceof Error ? error.message : 'Failed to create rematch. Please try again.'
      ));
    } finally {
      dispatch(gameActions.setLoading(false));
    }
  };

  const handleReturnToLobby = () => {
    // Requirement 5.4: Show options to return to lobby
    dispatch(gameActions.setCurrentScreen('lobby'));
    dispatch(gameActions.resetGameState());
    dispatch(gameActions.setError(null));
  };

  const handleCreateNewGame = () => {
    // Requirement 5.4: Show options to create new game
    dispatch(gameActions.setCurrentScreen('lobby'));
    dispatch(gameActions.resetGameState());
    dispatch(gameActions.setError(null));
    
    // Could potentially pre-fill create game form or show create game modal
    // For now, navigate to lobby where user can create a new game
  };

  const handleWinnerDisplayComplete = () => {
    setShowWinnerDisplay(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      {/* Winner Display Overlay */}
      {showWinnerDisplay && (
        <WinnerDisplay
          winner={mockWinner}
          playerRankings={mockPlayerRankings}
          gameStats={mockGameStats}
          {...(currentUser?.id && { currentUserId: currentUser.id })}
          onAnimationComplete={handleWinnerDisplayComplete}
        />
      )}

      <div className="max-w-2xl w-full space-y-8">
        {/* Previous Game Players - for rematch context */}
        {state.gameState && state.gameState.players.length > 1 && (
          <div className="bg-reddit-card rounded-lg p-4 shadow-lg">
            <h3 className="text-lg font-semibold mb-3 text-reddit-text">
              Previous Game Players
            </h3>
            <div className="flex flex-wrap gap-2">
              {state.gameState.players.map((player) => (
                <div
                  key={player.id}
                  className="flex items-center space-x-2 bg-reddit-surface px-3 py-2 rounded-lg"
                >
                  <img
                    src={player.avatar || '/snoo.png'}
                    alt={`${player.username}'s avatar`}
                    className="w-6 h-6 rounded-full"
                  />
                  <span className="text-sm font-medium text-reddit-text">
                    {player.username}
                  </span>
                  {player.id === currentUser?.id && (
                    <span className="text-xs text-reddit-orange">(You)</span>
                  )}
                </div>
              ))}
            </div>
            <p className="text-xs text-reddit-text-secondary mt-2">
              These players can join your rematch
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="bg-reddit-card rounded-lg p-6 shadow-lg">
          <h2 className="text-xl font-semibold mb-4 text-reddit-orange">
            What's Next?
          </h2>
          
          {/* Error display */}
          {state.error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
              {state.error}
            </div>
          )}
          
          <div className="space-y-3">
            {/* Requirement 5.3: "Play Again" button for rematch */}
            <button
              onClick={handlePlayAgain}
              disabled={state.isLoading}
              className="w-full bg-reddit-orange hover:bg-reddit-orange-dark disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center"
            >
              {state.isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Creating Rematch...
                </>
              ) : (
                <>
                  🔄 Play Again
                  {state.gameState && (
                    <span className="ml-2 text-sm opacity-90">
                      (with same players)
                    </span>
                  )}
                </>
              )}
            </button>
            
            {/* Requirement 5.4: Create new game option */}
            <button
              onClick={handleCreateNewGame}
              disabled={state.isLoading}
              className="w-full bg-reddit-blue hover:bg-reddit-blue-dark disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg transition-colors duration-200"
            >
              ➕ Create New Game
            </button>
            
            {/* Requirement 5.4: Return to lobby option */}
            <button
              onClick={handleReturnToLobby}
              disabled={state.isLoading}
              className="w-full bg-gray-500 hover:bg-gray-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg transition-colors duration-200"
            >
              🏠 Return to Lobby
            </button>
          </div>
          
          {/* Help text for rematch functionality */}
          {state.gameState && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>💡 Tip:</strong> "Play Again" will create a rematch game. 
                Share the game ID with the same players so they can join and continue playing together.
              </p>
            </div>
          )}
          
          {/* Additional context for post-game actions */}
          <div className="mt-4 text-center">
            <p className="text-xs text-reddit-text-secondary">
              Choose your next action to continue your UNO experience
            </p>
          </div>
        </div>

        {/* Show Winner Display Again Button */}
        {!showWinnerDisplay && (
          <div className="text-center">
            <button
              onClick={() => setShowWinnerDisplay(true)}
              className="bg-game-surface hover:bg-reddit-orange text-game-text hover:text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200"
            >
              🏆 Show Results Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
