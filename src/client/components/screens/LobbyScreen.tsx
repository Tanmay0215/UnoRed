import React from 'react';
import { useGame, gameActions } from '../../contexts/GameContext';
import { CreateGameForm } from '../lobby/CreateGameForm';
import { GameLobbyList } from '../lobby/GameLobbyList';
import { PlayerList } from '../lobby/PlayerList';
import { GameSettings } from '../../../shared/types/api';

export const LobbyScreen: React.FC = () => {
  const { state, dispatch } = useGame();
  const { availableGames, currentUser, isLoading, error } = state;

  // Mock function to simulate creating a game
  const handleCreateGame = (settings: GameSettings) => {
    console.log('Creating game with settings:', settings);
    dispatch(gameActions.setLoading(true));
    // This will be connected to actual API in later tasks
    setTimeout(() => {
      dispatch(gameActions.setLoading(false));
      dispatch(gameActions.setCurrentScreen('game'));
    }, 1000);
  };

  // Mock function to simulate joining a game
  const handleJoinGame = (gameId: string) => {
    console.log('Joining game:', gameId);
    dispatch(gameActions.setLoading(true));
    // This will be connected to actual API in later tasks
    setTimeout(() => {
      dispatch(gameActions.setLoading(false));
      dispatch(gameActions.setCurrentScreen('game'));
    }, 1000);
  };

  // Mock function to simulate spectating a game
  const handleSpectateGame = (gameId: string) => {
    console.log('Spectating game:', gameId);
    dispatch(gameActions.setLoading(true));
    // This will be connected to actual API in later tasks
    setTimeout(() => {
      dispatch(gameActions.setLoading(false));
      dispatch(gameActions.setCurrentScreen('game'));
    }, 1000);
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
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded animate-shake">
            {error}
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
            <GameLobbyList
              games={availableGames}
              onJoinGame={handleJoinGame}
              onSpectateGame={handleSpectateGame}
              isLoading={isLoading}
            />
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
