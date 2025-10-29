import React, { useEffect } from 'react';
import { useGame } from '../../contexts/GameContext';
import { useGameApi } from '../../hooks/useGameApi';
import { useServerStatus } from '../../hooks/useServerStatus';
import { CreateGameForm } from '../lobby/CreateGameForm';
import { GameLobbyList } from '../lobby/GameLobbyList';
import { PlayerList } from '../lobby/PlayerList';
import { GameSettings } from '../../../shared/types/api';

export const LobbyScreen: React.FC = () => {
  const { state } = useGame();
  const { availableGames, currentUser, isLoading, error } = state;

  const {
    loadAvailableGames,
    createGame,
    joinGame,
    startGame,
    clearError,
  } = useGameApi();

  const { isServerOnline, checkServerStatus } = useServerStatus();

  // Load available games on component mount
  useEffect(() => {
    loadAvailableGames();
  }, []); // Remove loadAvailableGames dependency to prevent infinite loops

  // Auto-refresh games every 60 seconds (reduced frequency)
  useEffect(() => {
    const interval = setInterval(() => {
      // Only refresh if server is online
      if (isServerOnline) {
        loadAvailableGames(true);
      }
    }, 60000);

    return () => clearInterval(interval);
  }, [isServerOnline]); // Remove loadAvailableGames dependency to prevent infinite loops

  // Handle creating a new game
  const handleCreateGame = async (settings: GameSettings) => {
    try {
      await createGame(settings);
      // Game creation success is handled by the hook
    } catch (error) {
      console.error('Failed to create game:', error);
      // Error is handled by the hook
    }
  };

  // Handle joining an existing game
  const handleJoinGame = async (gameId: string) => {
    try {
      await joinGame(gameId);
      // Join success is handled by the hook
    } catch (error) {
      console.error('Failed to join game:', error);
      // Error is handled by the hook
    }
  };

  // Handle spectating a game (placeholder for future implementation)
  const handleSpectateGame = (gameId: string) => {
    console.log('Spectating game:', gameId);
    // TODO: Implement spectating functionality
  };

  // Handle starting a game (for hosts)
  const handleStartGame = async (gameId: string) => {
    try {
      await startGame(gameId);
      // Start success is handled by the hook
    } catch (error) {
      console.error('Failed to start game:', error);
      // Error is handled by the hook
    }
  };

  // Handle refreshing the games list
  const handleRefreshGames = () => {
    loadAvailableGames(true);
  };

  // Check if user is in a lobby (for showing PlayerList)
  const currentLobby = availableGames.find(game =>
    game.players.some(player => player.id === currentUser?.id)
  );

  return (
    <div className="min-h-screen bg-game-background p-4">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-reddit-orange">
            UNO Game Lobby
          </h1>
          <p className="text-game-text-muted">
            Create a new game or join an existing one
          </p>

          {/* Server Status Indicator */}
          <div className="flex items-center justify-center gap-2 text-sm">
            <div className={`w-2 h-2 rounded-full ${isServerOnline === null ? 'bg-gray-400' :
              isServerOnline ? 'bg-green-500' : 'bg-red-500'
              }`}></div>
            <span className="text-game-text-muted">
              {isServerOnline === null ? 'Checking server...' :
                isServerOnline ? 'Server online' : 'Server offline'}
            </span>
            {isServerOnline === false && (
              <button
                onClick={checkServerStatus}
                className="text-reddit-orange hover:text-reddit-orange-dark text-xs underline ml-2"
              >
                Retry
              </button>
            )}
          </div>
        </div>

        {/* Server Offline Warning */}
        {isServerOnline === false && (
          <div className="bg-yellow-100 border border-yellow-400 text-yellow-800 px-4 py-3 rounded flex items-start gap-3">
            <svg className="w-5 h-5 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <div>
              <p className="font-medium">Server is not running</p>
              <p className="text-sm mt-1">
                Please start the development server by running <code className="bg-yellow-200 px-1 rounded">npm run dev</code> in your terminal.
              </p>
            </div>
          </div>
        )}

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

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-8">
            <div className="inline-flex items-center gap-3 text-game-text-muted">
              <div className="w-6 h-6 border-2 border-reddit-orange border-t-transparent rounded-full animate-spin"></div>
              <span>Loading...</span>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Create Game and Available Games */}
          <div className="lg:col-span-2 space-y-8">
            {/* Create Game Form */}
            {!currentLobby && (
              <CreateGameForm
                onCreateGame={handleCreateGame}
                isLoading={isLoading}
              />
            )}

            {/* Available Games List */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-game-text">Available Games</h2>
                <button
                  onClick={handleRefreshGames}
                  disabled={isLoading}
                  className="text-reddit-orange hover:text-reddit-orange-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 p-2 rounded focus-ring"
                  title="Refresh games list"
                >
                  <svg className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
              </div>

              <GameLobbyList
                games={availableGames}
                onJoinGame={handleJoinGame}
                onSpectateGame={handleSpectateGame}
                isLoading={isLoading}
              />
            </div>
          </div>

          {/* Right Column - Player List (if in a lobby) */}
          {currentLobby && (
            <div className="lg:col-span-1">
              <PlayerList
                players={currentLobby.players}
                hostId={currentLobby.hostId}
                currentUserId={currentUser?.id}
                maxPlayers={currentLobby.settings.maxPlayers}
                isLoading={isLoading}
                onStartGame={() => handleStartGame(currentLobby.id)}
              />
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
