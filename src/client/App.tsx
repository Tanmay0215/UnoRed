import { GameProvider } from './contexts/GameContext';

export const App = () => {
  return (
    <GameProvider>
      <div className="min-h-screen bg-game-background text-game-text">
        {/* UNO Game will be implemented in subsequent tasks */}
        <div className="flex flex-col items-center justify-center min-h-screen p-4">
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-bold text-reddit-orange">
              UNO Game
            </h1>
            <p className="text-game-text-muted">
              Game interface will be implemented in the next tasks
            </p>
            <div className="flex gap-4 mt-8">
              {/* Demo of UNO color palette */}
              <div className="w-16 h-24 bg-uno-red rounded-lg flex items-center justify-center text-white font-bold">
                RED
              </div>
              <div className="w-16 h-24 bg-uno-blue rounded-lg flex items-center justify-center text-white font-bold">
                BLUE
              </div>
              <div className="w-16 h-24 bg-uno-green rounded-lg flex items-center justify-center text-white font-bold">
                GREEN
              </div>
              <div className="w-16 h-24 bg-uno-yellow rounded-lg flex items-center justify-center text-black font-bold">
                YELLOW
              </div>
            </div>
          </div>
        </div>
      </div>
    </GameProvider>
  );
};
