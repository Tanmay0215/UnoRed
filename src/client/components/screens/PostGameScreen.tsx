import React from 'react';
import { useGame, gameActions } from '../../contexts/GameContext';

export const PostGameScreen: React.FC = () => {
  const { state, dispatch } = useGame();
  const { currentUser } = state;

  // Mock game results data
  const mockGameResults = {
    winner: currentUser?.username || 'Player 1',
    rankings: [
      { username: currentUser?.username || 'Player 1', score: 0, place: 1 },
      { username: 'Opponent', score: 25, place: 2 },
    ],
    gameStats: {
      duration: '5:32',
      totalCards: 47,
      specialCards: 12,
    }
  };

  // Navigation functions
  const handlePlayAgain = () => {
    dispatch(gameActions.setLoading(true));
    // This will be connected to actual API in later tasks
    setTimeout(() => {
      dispatch(gameActions.setLoading(false));
      dispatch(gameActions.setCurrentScreen('game'));
      dispatch(gameActions.resetGameState());
    }, 1000);
  };

  const handleReturnToLobby = () => {
    dispatch(gameActions.setCurrentScreen('lobby'));
    dispatch(gameActions.resetGameState());
  };

  const handleCreateNewGame = () => {
    dispatch(gameActions.setCurrentScreen('lobby'));
    dispatch(gameActions.resetGameState());
  };

  const isWinner = mockGameResults.winner === currentUser?.username;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="max-w-2xl w-full space-y-8">
        {/* Winner Announcement */}
        <div className="text-center space-y-4">
          <div className="text-6xl mb-4">
            {isWinner ? '🎉' : '🎮'}
          </div>
          <h1 className={`text-4xl font-bold ${isWinner ? 'text-green-500' : 'text-reddit-orange'}`}>
            {isWinner ? 'Congratulations!' : 'Game Over'}
          </h1>
          <p className="text-xl text-game-text-muted">
            {isWinner 
              ? 'You won the game!' 
              : `${mockGameResults.winner} won the game!`
            }
          </p>
        </div>

        {/* Game Results */}
        <div className="bg-reddit-card rounded-lg p-6 shadow-lg">
          <h2 className="text-2xl font-semibold mb-4 text-reddit-orange">
            Final Results
          </h2>
          
          {/* Player Rankings */}
          <div className="space-y-3 mb-6">
            {mockGameResults.rankings.map((player) => (
              <div
                key={player.username}
                className={`flex justify-between items-center p-3 rounded-lg ${
                  player.username === currentUser?.username 
                    ? 'bg-reddit-orange bg-opacity-20 border border-reddit-orange' 
                    : 'bg-gray-100'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                    player.place === 1 ? 'bg-yellow-500' :
                    player.place === 2 ? 'bg-gray-400' :
                    'bg-orange-400'
                  }`}>
                    {player.place}
                  </div>
                  <span className="font-semibold">{player.username}</span>
                  {player.username === currentUser?.username && (
                    <span className="text-sm text-reddit-orange">(You)</span>
                  )}
                </div>
                <div className="text-right">
                  <div className="font-semibold">{player.score} points</div>
                </div>
              </div>
            ))}
          </div>

          {/* Game Statistics */}
          <div className="border-t pt-4">
            <h3 className="text-lg font-semibold mb-3">Game Statistics</h3>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-reddit-orange">
                  {mockGameResults.gameStats.duration}
                </div>
                <div className="text-sm text-game-text-muted">Duration</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-reddit-orange">
                  {mockGameResults.gameStats.totalCards}
                </div>
                <div className="text-sm text-game-text-muted">Cards Played</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-reddit-orange">
                  {mockGameResults.gameStats.specialCards}
                </div>
                <div className="text-sm text-game-text-muted">Special Cards</div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-reddit-card rounded-lg p-6 shadow-lg">
          <h2 className="text-xl font-semibold mb-4 text-reddit-orange">
            What's Next?
          </h2>
          
          <div className="space-y-3">
            <button
              onClick={handlePlayAgain}
              className="w-full bg-reddit-orange hover:bg-reddit-orange-dark text-white font-bold py-3 px-6 rounded-lg transition-colors duration-200"
            >
              Play Again
            </button>
            
            <button
              onClick={handleCreateNewGame}
              className="w-full bg-reddit-blue hover:bg-reddit-blue-dark text-white font-bold py-3 px-6 rounded-lg transition-colors duration-200"
            >
              Create New Game
            </button>
            
            <button
              onClick={handleReturnToLobby}
              className="w-full bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg transition-colors duration-200"
            >
              Return to Lobby
            </button>
          </div>
        </div>

        {/* Celebration Animation for Winners */}
        {isWinner && (
          <div className="text-center">
            <div className="animate-bounce text-4xl">
              🏆
            </div>
            <p className="text-sm text-game-text-muted mt-2">
              Great job! You're a UNO champion!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
