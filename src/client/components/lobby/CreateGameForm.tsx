import React, { useState } from 'react';
import { GameSettings } from '../../../shared/types/api';

interface CreateGameFormProps {
  onCreateGame: (settings: GameSettings) => void;
  isLoading?: boolean;
}

interface FormData {
  maxPlayers: number;
  isPrivate: boolean;
  allowSpectators: boolean;
}

export const CreateGameForm: React.FC<CreateGameFormProps> = ({
  onCreateGame,
  isLoading = false
}) => {
  const [formData, setFormData] = useState<FormData>({
    maxPlayers: 4,
    isPrivate: false,
    allowSpectators: true
  });

  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [isExpanded, setIsExpanded] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: Partial<FormData> = {};

    if (formData.maxPlayers < 2) {
      newErrors.maxPlayers = 2;
    } else if (formData.maxPlayers > 10) {
      newErrors.maxPlayers = 10;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    onCreateGame(formData);
  };

  const handleMaxPlayersChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    setFormData(prev => ({ ...prev, maxPlayers: value }));
    
    // Clear error when user starts typing
    if (errors.maxPlayers) {
      const { maxPlayers, ...rest } = errors;
      setErrors(rest);
    }
  };

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="bg-reddit-card rounded-lg p-6 shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold text-reddit-orange">Create New Game</h2>
        <button
          onClick={toggleExpanded}
          className="text-game-text-muted hover:text-game-text transition-colors duration-200 focus-ring rounded p-1"
          aria-label={isExpanded ? "Hide game settings" : "Show game settings"}
        >
          <svg 
            className={`w-5 h-5 transform transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      <p className="text-game-text-muted mb-6">
        Start a new UNO game and invite other players to join
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Quick Create Button */}
        {!isExpanded && (
          <div className="text-center">
            <button
              type="submit"
              disabled={isLoading}
              className="bg-reddit-orange hover:bg-reddit-orange-dark text-white font-bold py-3 px-8 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed touch-target focus-ring"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Creating Game...</span>
                </div>
              ) : (
                'Create Game (Default Settings)'
              )}
            </button>
            <p className="text-xs text-game-text-muted mt-2">
              4 players • Public • Spectators allowed
            </p>
          </div>
        )}

        {/* Expanded Settings */}
        {isExpanded && (
          <>
            {/* Max Players */}
            <div className="space-y-2">
              <label htmlFor="maxPlayers" className="block text-sm font-medium text-game-text">
                Maximum Players
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  id="maxPlayers"
                  name="maxPlayers"
                  min="2"
                  max="10"
                  value={formData.maxPlayers}
                  onChange={handleMaxPlayersChange}
                  className="flex-1 h-2 bg-game-surface rounded-lg appearance-none cursor-pointer focus-ring"
                  style={{
                    background: `linear-gradient(to right, var(--reddit-orange) 0%, var(--reddit-orange) ${((formData.maxPlayers - 2) / 8) * 100}%, var(--game-surface) ${((formData.maxPlayers - 2) / 8) * 100}%, var(--game-surface) 100%)`
                  }}
                />
                <div className="bg-game-surface border border-reddit-border rounded-lg px-3 py-2 min-w-[60px] text-center">
                  <span className="text-game-text font-semibold">{formData.maxPlayers}</span>
                </div>
              </div>
              <div className="flex justify-between text-xs text-game-text-muted">
                <span>2 players</span>
                <span>10 players</span>
              </div>
              {errors.maxPlayers && (
                <p className="text-red-400 text-sm animate-shake">
                  Please select between 2 and 10 players
                </p>
              )}
            </div>

            {/* Privacy Settings */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-game-text">Game Settings</h3>
              
              <div className="space-y-3">
                {/* Private Game Toggle */}
                <label className="flex items-center justify-between p-3 bg-game-surface rounded-lg border border-reddit-border hover:border-reddit-orange transition-colors duration-200 cursor-pointer">
                  <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-game-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    <div>
                      <div className="text-game-text font-medium">Private Game</div>
                      <div className="text-sm text-game-text-muted">Only invited players can join</div>
                    </div>
                  </div>
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={formData.isPrivate}
                      onChange={(e) => setFormData(prev => ({ ...prev, isPrivate: e.target.checked }))}
                      className="sr-only"
                    />
                    <div className={`w-12 h-6 rounded-full transition-colors duration-200 ${formData.isPrivate ? 'bg-reddit-orange' : 'bg-gray-600'}`}>
                      <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-200 ${formData.isPrivate ? 'translate-x-6' : 'translate-x-0.5'} translate-y-0.5`}></div>
                    </div>
                  </div>
                </label>

                {/* Allow Spectators Toggle */}
                <label className="flex items-center justify-between p-3 bg-game-surface rounded-lg border border-reddit-border hover:border-reddit-orange transition-colors duration-200 cursor-pointer">
                  <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-game-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    <div>
                      <div className="text-game-text font-medium">Allow Spectators</div>
                      <div className="text-sm text-game-text-muted">Others can watch the game</div>
                    </div>
                  </div>
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={formData.allowSpectators}
                      onChange={(e) => setFormData(prev => ({ ...prev, allowSpectators: e.target.checked }))}
                      className="sr-only"
                    />
                    <div className={`w-12 h-6 rounded-full transition-colors duration-200 ${formData.allowSpectators ? 'bg-reddit-orange' : 'bg-gray-600'}`}>
                      <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-200 ${formData.allowSpectators ? 'translate-x-6' : 'translate-x-0.5'} translate-y-0.5`}></div>
                    </div>
                  </div>
                </label>
              </div>
            </div>

            {/* Create Button */}
            <div className="pt-4 border-t border-reddit-border">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-reddit-orange hover:bg-reddit-orange-dark text-white font-bold py-3 px-6 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed touch-target focus-ring"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Creating Game...</span>
                  </div>
                ) : (
                  'Create Game'
                )}
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  );
};
