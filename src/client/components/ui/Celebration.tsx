import React, { useEffect, useState } from 'react';

export interface CelebrationProps {
  isVisible: boolean;
  message?: string;
  type?: 'win' | 'uno' | 'success';
  duration?: number;
  onComplete?: () => void;
}

export const Celebration: React.FC<CelebrationProps> = ({
  isVisible,
  message = 'Congratulations!',
  type = 'win',
  duration = 3000,
  onComplete
}) => {
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setShowConfetti(true);
      
      const timer = setTimeout(() => {
        setShowConfetti(false);
        onComplete?.();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [isVisible, duration, onComplete]);

  const createConfetti = () => {
    const colors = ['#ff4500', '#0079d3', '#e53e3e', '#3182ce', '#38a169', '#d69e2e'];
    const confettiElements = [];
    
    for (let i = 0; i < 50; i++) {
      confettiElements.push(
        <div
          key={i}
          className="absolute animate-confetti"
          style={{
            left: `${Math.random() * 100}%`,
            top: '-10px',
            width: '8px',
            height: '8px',
            backgroundColor: colors[Math.floor(Math.random() * colors.length)],
            borderRadius: '50%',
            animationDelay: `${Math.random() * 2}s`,
            animationDuration: `${Math.random() * 2 + 2}s`
          }}
        />
      );
    }
    
    return confettiElements;
  };

  const getTypeStyles = () => {
    switch (type) {
      case 'win':
        return {
          bgColor: 'bg-gradient-to-r from-yellow-400 via-red-500 to-pink-500',
          textColor: 'text-white',
          emoji: '🎉'
        };
      case 'uno':
        return {
          bgColor: 'bg-gradient-to-r from-yellow-400 to-orange-500',
          textColor: 'text-yellow-900',
          emoji: '🎯'
        };
      case 'success':
        return {
          bgColor: 'bg-gradient-to-r from-green-400 to-blue-500',
          textColor: 'text-white',
          emoji: '✅'
        };
      default:
        return {
          bgColor: 'bg-gradient-to-r from-purple-400 to-pink-400',
          textColor: 'text-white',
          emoji: '🎊'
        };
    }
  };

  if (!isVisible) return null;

  const { bgColor, textColor, emoji } = getTypeStyles();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      {/* Confetti */}
      {showConfetti && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {createConfetti()}
        </div>
      )}
      
      {/* Main celebration content */}
      <div className={`${bgColor} rounded-2xl p-8 shadow-2xl transform animate-win-celebration max-w-md mx-4`}>
        <div className="text-center">
          {/* Emoji */}
          <div className="text-6xl mb-4 animate-bounce-custom">
            {emoji}
          </div>
          
          {/* Message */}
          <h2 className={`text-3xl font-bold mb-4 ${textColor}`}>
            {message}
          </h2>
          
          {/* Additional content based on type */}
          {type === 'win' && (
            <div className={`text-lg ${textColor} opacity-90`}>
              You are the UNO champion! 🏆
            </div>
          )}
          
          {type === 'uno' && (
            <div className={`text-lg ${textColor} opacity-90`}>
              One card left! You're so close! 🔥
            </div>
          )}
          
          {type === 'success' && (
            <div className={`text-lg ${textColor} opacity-90`}>
              Great move! Keep it up! 💪
            </div>
          )}
        </div>
      </div>
      
      {/* Floating elements */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Floating cards */}
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute w-8 h-12 bg-gradient-to-br from-red-500 to-blue-500 rounded opacity-70 animate-float"
            style={{
              left: `${10 + i * 10}%`,
              top: `${20 + (i % 3) * 20}%`,
              animationDelay: `${i * 0.2}s`,
              animationDuration: `${2 + (i % 3)}s`
            }}
          />
        ))}
        
        {/* Floating stars */}
        {[...Array(12)].map((_, i) => (
          <div
            key={`star-${i}`}
            className="absolute text-yellow-300 text-2xl animate-float"
            style={{
              left: `${5 + i * 8}%`,
              top: `${10 + (i % 4) * 15}%`,
              animationDelay: `${i * 0.3}s`,
              animationDuration: `${1.5 + (i % 2)}s`
            }}
          >
            ⭐
          </div>
        ))}
      </div>
    </div>
  );
};
