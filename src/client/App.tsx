import { GameProvider } from './contexts/GameContext';
import { Router } from './components/Router';

export const App = () => {
  return (
    <GameProvider>
      <Router />
    </GameProvider>
  );
};
