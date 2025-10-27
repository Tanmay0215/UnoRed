import React from 'react';
import { useGame, gameActions } from '../../contexts/GameContext';

export const LobbyScreen: React.FC = () => {
  const { state, dispatch } = useGame();
  const { availableGames, currentUser, isLoading, error } = state;

  // Mock function to simulate creating a game
  const handleCreateGame = () => {
    dispatch(gameActions.setLoading(true));
    // This will be connected to actual API in later tasks
    setTimeout(() => {
      dispatch(gameActions.setLoading(false));
      dispatch(gameActions.setCurrentScreen('game'));
    }, 1000);
  };

  // Mock function to simulate joining a game
  const handleJoinGame = (_gameId: string) => {
    dispatch(gameActions.setLoading(true));
    // This will be connected to actual API in later tasks
    setTimeout(() => {
      dispatch(gameActions.setLoading(false));
      dispatch(gameActions.setCurrentScreen('game'));
    }, 1000);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="max-w-4xl w-full space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-reddit-orange">
            UNO Game Lobby
          </h1>
          <p className="text-game-text-muted">
            Create a new game or join an existing one
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {/* Create Game Section */}
        <div className="bg-reddit-card rounded-lg p-6 shadow-lg">
          <h2 className="text-2xl font-semibold mb-4 text-reddit-orange">
            Create New Game
          </h2>
          <p className="text-game-text-muted mb-4">
            Start a new UNO game and invite other players to join
          </p>
          <button
            onClick={handleCreateGame}
            disabled={isLoading}
            className="bg-reddit-orange hover:bg-reddit-orange-dark text-white font-bold py-3 px-6 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Creating...' : 'Create Game'}
          </button>
        </div>

        {/* Available Games Section */}
        <div className="bg-reddit-card rounded-lg p-6 shadow-lg">
          <h2 className="text-2xl font-semibold mb-4 text-reddit-orange">
            Available Games
          </h2>
          
          {availableGames.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-game-text-muted">
                No games available. Create one to get started!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {availableGames.map((game) => (
                <div
                  key={game.id}
                  className="border border-reddit-border rounded-lg p-4 flex justify-between items-center"
                >
                  <div>
                    <h3 className="font-semibold">
                      Game by {game.hostUsername}
                    </h3>
                    <p className="text-sm text-game-text-muted">
                      Players: {game.players.length}/{game.settings.maxPlayers}
                    </p>
                    <p className="text-sm text-game-text-muted">
                      Status: {game.status}
                    </p>
                  </div>
                  <button
                    onClick={() => handleJoinGame(game.id)}
                    disabled={isLoading || game.status === 'full'}
                    className="bg-reddit-blue hover:bg-reddit-blue-dark text-white font-bold py-2 px-4 rounded transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {game.status === 'full' ? 'Full' : 'Join'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* User Info */}
        {currentUser && (
          <div className="text-center text-sm text-game-text-muted">
            Playing as: {currentUser.username}
          </div>
        )}
      </div>
    </div>
  );
};
