import React from 'react';
import { useGame } from '../contexts/GameContext';
import { LobbyScreen } from '../components/screens/LobbyScreen';
import { GameScreen } from '../components/screens/GameScreen';
import { PostGameScreen } from '../components/screens/PostGameScreen';

export const Router: React.FC = () => {
  const { state } = useGame();
  const { currentScreen } = state;

  // Screen transition wrapper with fade effect
  const ScreenWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="transition-opacity duration-300 ease-in-out">
      {children}
    </div>
  );

  // Render current screen based on state
  const renderCurrentScreen = () => {
    switch (currentScreen) {
      case 'lobby':
        return (
          <ScreenWrapper>
            <LobbyScreen />
          </ScreenWrapper>
        );
      
      case 'game':
        return (
          <ScreenWrapper>
            <GameScreen />
          </ScreenWrapper>
        );
      
      case 'post-game':
        return (
          <ScreenWrapper>
            <PostGameScreen />
          </ScreenWrapper>
        );
      
      default:
        return (
          <ScreenWrapper>
            <LobbyScreen />
          </ScreenWrapper>
        );
    }
  };

  return (
    <div className="min-h-screen bg-game-background text-game-text">
      {renderCurrentScreen()}
    </div>
  );
};
