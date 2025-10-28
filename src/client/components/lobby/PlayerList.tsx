import React from 'react';
import { Player } from '../../../shared/types/api';

interface PlayerListProps {
  players: Player[];
  hostId: string;
  currentUserId: string | undefined;
  maxPlayers: number;
  isLoading?: boolean;
  onStartGame?: () => void;
}

export const PlayerList: React.FC<PlayerListProps> = ({
  players,
  hostId,
  currentUserId,
  maxPlayers,
  isLoading = false,
  onStartGame
}) => {
  const getPlayerAvatar = (player: Player) => {
    // Use Reddit avatar if available, otherwise use default
    return player.avatar || `https://www.redditstatic.com/avatars/defaults/v2/avatar_default_${Math.floor(Math.random() * 8) + 1}.png`;
  };

  const isHost = (playerId: string) => playerId === hostId;
  const isCurrentUser = (playerId: string) => playerId === currentUserId;

  const emptySlots = Math.max(0, maxPlayers - players.length);

  return (
    <div className="bg-reddit-card rounded-lg p-6 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-reddit-orange">Players</h3>
        <div className="text-sm text-game-text-muted">
          {players.length}/{maxPlayers} players
        </div>
      </div>

      <div className="space-y-3">
        {/* Current Players */}
        {players.map((player, index) => (
          <div
            key={player.id}
            className={`flex items-center gap-4 p-3 rounded-lg border transition-all duration-200 ${
              isCurrentUser(player.id)
                ? 'bg-reddit-orange bg-opacity-10 border-reddit-orange'
                : 'bg-game-surface border-reddit-border hover:border-reddit-orange'
            }`}
          >
            {/* Player Avatar */}
            <div className="relative flex-shrink-0">
              <img
                src={getPlayerAvatar(player)}
                alt={`${player.username}'s avatar`}
                className="w-12 h-12 rounded-full border-2 border-reddit-border"
                onError={(e) => {
                  // Fallback to default Reddit avatar on error
                  const target = e.target as HTMLImageElement;
                  target.src = `https://www.redditstatic.com/avatars/defaults/v2/avatar_default_${(index % 8) + 1}.png`;
                }}
              />
              
              {/* Host Crown */}
              {isHost(player.id) && (
                <div className="absolute -top-1 -right-1 w-6 h-6 bg-reddit-orange rounded-full flex items-center justify-center border-2 border-reddit-card">
                  <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2 17.5 9.134a1 1 0 010 1.732L14.146 12.8l-1.179 4.456a1 1 0 01-1.934 0L9.854 12.8 6.5 10.866a1 1 0 010-1.732L9.854 7.2l1.179-4.456A1 1 0 0112 2z" clipRule="evenodd" />
                  </svg>
                </div>
              )}

              {/* Online Status */}
              <div className={`absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 border-reddit-card ${
                player.isActive ? 'bg-green-500' : 'bg-gray-400'
              }`}></div>
            </div>

            {/* Player Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="font-semibold text-game-text truncate">
                  {player.username}
                </h4>
                {isCurrentUser(player.id) && (
                  <span className="text-xs bg-reddit-blue text-white px-2 py-1 rounded-full">
                    You
                  </span>
                )}
              </div>
              
              <div className="flex items-center gap-3 text-sm text-game-text-muted">
                {isHost(player.id) && (
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2 17.5 9.134a1 1 0 010 1.732L14.146 12.8l-1.179 4.456a1 1 0 01-1.934 0L9.854 12.8 6.5 10.866a1 1 0 010-1.732L9.854 7.2l1.179-4.456A1 1 0 0112 2z" clipRule="evenodd" />
                    </svg>
                    Host
                  </span>
                )}
                
                <span className={`flex items-center gap-1 ${
                  player.isActive ? 'text-green-500' : 'text-gray-400'
                }`}>
                  <div className={`w-2 h-2 rounded-full ${
                    player.isActive ? 'bg-green-500' : 'bg-gray-400'
                  }`}></div>
                  {player.isActive ? 'Online' : 'Away'}
                </span>
              </div>
            </div>

            {/* Player Actions (for host) */}
            {isHost(currentUserId || '') && !isCurrentUser(player.id) && (
              <div className="flex-shrink-0">
                <button
                  className="text-game-text-muted hover:text-red-400 transition-colors duration-200 p-1 rounded focus-ring"
                  title="Remove player"
                  disabled={isLoading}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        ))}

        {/* Empty Slots */}
        {emptySlots > 0 && (
          <>
            {Array.from({ length: emptySlots }, (_, index) => (
              <div
                key={`empty-${index}`}
                className="flex items-center gap-4 p-3 rounded-lg border-2 border-dashed border-reddit-border bg-game-surface bg-opacity-50"
              >
                <div className="w-12 h-12 rounded-full bg-game-surface border-2 border-reddit-border flex items-center justify-center">
                  <svg className="w-6 h-6 text-game-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                </div>
                <div className="flex-1">
                  <div className="text-game-text-muted font-medium">
                    Waiting for player...
                  </div>
                  <div className="text-sm text-game-text-muted">
                    Slot {players.length + index + 1}
                  </div>
                </div>
              </div>
            ))}
          </>
        )}
      </div>

      {/* Game Status */}
      <div className="mt-6 pt-4 border-t border-reddit-border">
        <div className="flex items-center justify-between text-sm">
          <span className="text-game-text-muted">
            {players.length < 2 ? 'Need at least 2 players to start' : 'Ready to start!'}
          </span>
          
          {isHost(currentUserId || '') && players.length >= 2 && onStartGame && (
            <button
              onClick={onStartGame}
              disabled={isLoading}
              className="bg-reddit-orange hover:bg-reddit-orange-dark text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed touch-target focus-ring"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Starting...</span>
                </div>
              ) : (
                'Start Game'
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
