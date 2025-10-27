import React from 'react';
import { GameLobby } from '../../../shared/types/api';

interface GameLobbyListProps {
  games: GameLobby[];
  onJoinGame: (gameId: string) => void;
  onSpectateGame: (gameId: string) => void;
  isLoading?: boolean;
}

export const GameLobbyList: React.FC<GameLobbyListProps> = ({
  games,
  onJoinGame,
  onSpectateGame,
  isLoading = false
}) => {
  const getStatusBadge = (status: GameLobby['status']) => {
    const baseClasses = "px-2 py-1 text-xs font-semibold rounded-full";
    
    switch (status) {
      case 'waiting':
        return `${baseClasses} bg-green-100 text-green-800 border border-green-200`;
      case 'starting':
        return `${baseClasses} bg-yellow-100 text-yellow-800 border border-yellow-200`;
      case 'full':
        return `${baseClasses} bg-red-100 text-red-800 border border-red-200`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800 border border-gray-200`;
    }
  };

  const getStatusText = (status: GameLobby['status']) => {
    switch (status) {
      case 'waiting':
        return 'Waiting for players';
      case 'starting':
        return 'Starting soon';
      case 'full':
        return 'Game full';
      default:
        return status;
    }
  };

  const canJoinGame = (game: GameLobby) => {
    return game.status === 'waiting' && game.players.length < game.settings.maxPlayers;
  };

  const canSpectateGame = (game: GameLobby) => {
    return game.settings.allowSpectators && (game.status === 'starting' || game.status === 'full');
  };

  if (games.length === 0) {
    return (
      <div className="bg-reddit-card rounded-lg p-8 shadow-lg">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-game-surface rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-game-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-game-text mb-2">No games available</h3>
          <p className="text-game-text-muted">
            Be the first to create a game and invite others to join!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-reddit-card rounded-lg p-6 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-reddit-orange">Available Games</h2>
        <div className="text-sm text-game-text-muted">
          {games.length} game{games.length !== 1 ? 's' : ''} available
        </div>
      </div>

      <div className="space-y-4 max-h-96 overflow-y-auto">
        {games.map((game) => (
          <div
            key={game.id}
            className="border border-reddit-border rounded-lg p-4 hover:border-reddit-orange transition-colors duration-200"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              {/* Game Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-semibold text-game-text truncate">
                    {game.hostUsername}'s Game
                  </h3>
                  <span className={getStatusBadge(game.status)}>
                    {getStatusText(game.status)}
                  </span>
                </div>
                
                <div className="flex flex-wrap items-center gap-4 text-sm text-game-text-muted">
                  <div className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                    </svg>
                    <span>
                      {game.players.length}/{game.settings.maxPlayers} players
                    </span>
                  </div>
                  
                  {game.settings.isPrivate && (
                    <div className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      <span>Private</span>
                    </div>
                  )}
                  
                  {game.settings.allowSpectators && (
                    <div className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      <span>Spectators allowed</span>
                    </div>
                  )}
                  
                  <div className="text-xs">
                    Created {new Date(game.createdAt).toLocaleTimeString()}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 flex-shrink-0">
                {canJoinGame(game) && (
                  <button
                    onClick={() => onJoinGame(game.id)}
                    disabled={isLoading}
                    className="bg-reddit-blue hover:bg-reddit-blue-dark text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed touch-target focus-ring"
                  >
                    {isLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Joining...</span>
                      </div>
                    ) : (
                      'Join Game'
                    )}
                  </button>
                )}
                
                {canSpectateGame(game) && (
                  <button
                    onClick={() => onSpectateGame(game.id)}
                    disabled={isLoading}
                    className="bg-gray-600 hover:bg-gray-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed touch-target focus-ring"
                  >
                    Spectate
                  </button>
                )}
                
                {!canJoinGame(game) && !canSpectateGame(game) && (
                  <button
                    disabled
                    className="bg-gray-400 text-gray-600 font-semibold py-2 px-4 rounded-lg cursor-not-allowed touch-target"
                  >
                    {game.status === 'full' ? 'Game Full' : 'Unavailable'}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
