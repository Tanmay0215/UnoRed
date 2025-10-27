import React, { useEffect, useState } from 'react';
import { Player } from '../../../shared/types/api';

interface GameStats {
  duration: string;
  totalCardsPlayed: number;
  specialCardsPlayed: number;
  totalTurns: number;
  longestTurn?: string;
  fastestWin?: string;
}

interface PlayerRanking {
  player: Player;
  finalScore: number;
  place: number;
  cardsRemaining: number;
}

interface WinnerDisplayProps {
  winner: Player;
  playerRankings: PlayerRanking[];
  gameStats: GameStats;
  currentUserId?: string;
  onAnimationComplete?: () => void;
}

export const WinnerDisplay: React.FC<WinnerDisplayProps> = ({
  winner,
  playerRankings,
  gameStats,
  currentUserId,
  onAnimationComplete
}) => {
  const [showCelebration, setShowCelebration] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [animationPhase, setAnimationPhase] = useState<'entrance' | 'celebration' | 'stats' | 'complete'>('entrance');

  const isCurrentUserWinner = currentUserId === winner.id;

  useEffect(() => {
    // Animation sequence
    const timer1 = setTimeout(() => {
      setShowCelebration(true);
      setAnimationPhase('celebration');
    }, 500);

    const timer2 = setTimeout(() => {
      setShowStats(true);
      setAnimationPhase('stats');
    }, 2000);

    const timer3 = setTimeout(() => {
      setAnimationPhase('complete');
      onAnimationComplete?.();
    }, 3500);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [onAnimationComplete]);

  const getPlaceIcon = (place: number) => {
    switch (place) {
      case 1:
        return '🏆';
      case 2:
        return '🥈';
      case 3:
        return '🥉';
      default:
        return '🎮';
    }
  };

  const getPlaceColor = (place: number) => {
    switch (place) {
      case 1:
        return 'bg-gradient-to-r from-yellow-400 to-yellow-600';
      case 2:
        return 'bg-gradient-to-r from-gray-300 to-gray-500';
      case 3:
        return 'bg-gradient-to-r from-orange-400 to-orange-600';
      default:
        return 'bg-gradient-to-r from-gray-400 to-gray-600';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4">
      <div className="max-w-2xl w-full space-y-6">
        
        {/* Winner Announcement */}
        <div 
          className={`text-center space-y-4 transform transition-all duration-1000 ${
            animationPhase === 'entrance' ? 'scale-0 opacity-0' : 'scale-100 opacity-100'
          }`}
        >
          <div className="text-8xl mb-4 animate-bounce-custom">
            {isCurrentUserWinner ? '🎉' : '👑'}
          </div>
          
          <h1 className={`text-5xl font-bold mb-2 ${
            isCurrentUserWinner 
              ? 'text-yellow-400 animate-glow' 
              : 'text-reddit-orange'
          }`}>
            {isCurrentUserWinner ? 'Victory!' : `${winner.username} Wins!`}
          </h1>
          
          <p className="text-xl text-game-text-muted">
            {isCurrentUserWinner 
              ? 'Congratulations! You are the UNO Champion!' 
              : `${winner.username} is the UNO Champion!`
            }
          </p>
        </div>

        {/* Celebration Effects */}
        {showCelebration && (
          <div className="absolute inset-0 pointer-events-none">
            {/* Confetti Animation */}
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className={`absolute w-2 h-2 animate-confetti ${
                  i % 4 === 0 ? 'bg-uno-red' :
                  i % 4 === 1 ? 'bg-uno-blue' :
                  i % 4 === 2 ? 'bg-uno-green' : 'bg-uno-yellow'
                }`}
                style={{
                  left: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 2}s`,
                  animationDuration: `${3 + Math.random() * 2}s`
                }}
              />
            ))}
          </div>
        )}

        {/* Player Rankings */}
        <div 
          className={`bg-reddit-card rounded-lg p-6 shadow-2xl transform transition-all duration-1000 ${
            showStats ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
          }`}
        >
          <h2 className="text-2xl font-semibold mb-6 text-reddit-orange flex items-center">
            <span className="mr-2">🏁</span>
            Final Rankings
          </h2>
          
          <div className="space-y-3">
            {playerRankings.map((ranking) => (
              <div
                key={ranking.player.id}
                className={`flex items-center justify-between p-4 rounded-lg transition-all duration-300 ${
                  ranking.player.id === currentUserId 
                    ? 'bg-reddit-orange bg-opacity-20 border-2 border-reddit-orange animate-glow' 
                    : 'bg-game-surface border border-game-border'
                } ${
                  ranking.place === 1 ? 'ring-2 ring-yellow-400' : ''
                }`}
              >
                <div className="flex items-center space-x-4">
                  {/* Place Badge */}
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg ${getPlaceColor(ranking.place)}`}>
                    <span className="text-2xl">{getPlaceIcon(ranking.place)}</span>
                  </div>
                  
                  {/* Player Info */}
                  <div className="flex items-center space-x-3">
                    <img 
                      src={ranking.player.avatar} 
                      alt={ranking.player.username}
                      className="w-10 h-10 rounded-full border-2 border-game-border"
                    />
                    <div>
                      <div className="font-semibold text-game-text flex items-center">
                        {ranking.player.username}
                        {ranking.player.id === currentUserId && (
                          <span className="ml-2 text-sm text-reddit-orange">(You)</span>
                        )}
                        {ranking.place === 1 && (
                          <span className="ml-2 animate-float">👑</span>
                        )}
                      </div>
                      <div className="text-sm text-game-text-muted">
                        {ranking.cardsRemaining} cards remaining
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Score */}
                <div className="text-right">
                  <div className="text-2xl font-bold text-reddit-orange">
                    {ranking.finalScore}
                  </div>
                  <div className="text-sm text-game-text-muted">points</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Game Statistics */}
        <div 
          className={`bg-reddit-card rounded-lg p-6 shadow-2xl transform transition-all duration-1000 delay-300 ${
            showStats ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
          }`}
        >
          <h3 className="text-xl font-semibold mb-4 text-reddit-orange flex items-center">
            <span className="mr-2">📊</span>
            Game Statistics
          </h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-game-surface rounded-lg">
              <div className="text-2xl font-bold text-reddit-orange mb-1">
                {gameStats.duration}
              </div>
              <div className="text-sm text-game-text-muted">Game Duration</div>
            </div>
            
            <div className="text-center p-3 bg-game-surface rounded-lg">
              <div className="text-2xl font-bold text-reddit-orange mb-1">
                {gameStats.totalCardsPlayed}
              </div>
              <div className="text-sm text-game-text-muted">Cards Played</div>
            </div>
            
            <div className="text-center p-3 bg-game-surface rounded-lg">
              <div className="text-2xl font-bold text-reddit-orange mb-1">
                {gameStats.specialCardsPlayed}
              </div>
              <div className="text-sm text-game-text-muted">Special Cards</div>
            </div>
            
            <div className="text-center p-3 bg-game-surface rounded-lg">
              <div className="text-2xl font-bold text-reddit-orange mb-1">
                {gameStats.totalTurns}
              </div>
              <div className="text-sm text-game-text-muted">Total Turns</div>
            </div>
          </div>

          {/* Additional Stats */}
          {(gameStats.longestTurn || gameStats.fastestWin) && (
            <div className="mt-4 pt-4 border-t border-game-border">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-center">
                {gameStats.longestTurn && (
                  <div className="p-3 bg-game-surface rounded-lg">
                    <div className="text-lg font-semibold text-yellow-400 mb-1">
                      {gameStats.longestTurn}
                    </div>
                    <div className="text-sm text-game-text-muted">Longest Turn</div>
                  </div>
                )}
                
                {gameStats.fastestWin && (
                  <div className="p-3 bg-game-surface rounded-lg">
                    <div className="text-lg font-semibold text-green-400 mb-1">
                      {gameStats.fastestWin}
                    </div>
                    <div className="text-sm text-game-text-muted">Fastest Win</div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Winner Badge for Current User */}
        {isCurrentUserWinner && animationPhase === 'complete' && (
          <div className="text-center animate-slide-in-top">
            <div className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-full text-black font-bold text-lg shadow-lg">
              <span className="mr-2">🏆</span>
              UNO Champion
              <span className="ml-2">🏆</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
