import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { UnoGameState, Card, GameLobby } from '../../shared/types/api';

// Game Context State
interface GameContextState {
  // Current game state
  gameState: UnoGameState | null;
  playerHand: Card[];
  availableGames: GameLobby[];
  currentUser: {
    id: string;
    username: string;
    avatar: string;
  } | null;
  
  // UI state
  selectedCard: Card | null;
  isLoading: boolean;
  error: string | null;
  currentScreen: 'lobby' | 'game' | 'post-game';
  
  // Game actions state
  isMyTurn: boolean;
  playableCards: Card[];
  showColorPicker: boolean;
  showUnoButton: boolean;
}

// Action types
type GameAction =
  | { type: 'SET_GAME_STATE'; payload: UnoGameState }
  | { type: 'SET_PLAYER_HAND'; payload: Card[] }
  | { type: 'SET_AVAILABLE_GAMES'; payload: GameLobby[] }
  | { type: 'SET_CURRENT_USER'; payload: { id: string; username: string; avatar: string } }
  | { type: 'SET_SELECTED_CARD'; payload: Card | null }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_CURRENT_SCREEN'; payload: 'lobby' | 'game' | 'post-game' }
  | { type: 'SET_PLAYABLE_CARDS'; payload: Card[] }
  | { type: 'SET_SHOW_COLOR_PICKER'; payload: boolean }
  | { type: 'SET_SHOW_UNO_BUTTON'; payload: boolean }
  | { type: 'RESET_GAME_STATE' };

// Initial state - no mock data, will be populated by API
const initialState: GameContextState = {
  gameState: null,
  playerHand: [],
  availableGames: [],
  currentUser: null,
  selectedCard: null,
  isLoading: false,
  error: null,
  currentScreen: 'lobby',
  isMyTurn: false,
  playableCards: [],
  showColorPicker: false,
  showUnoButton: false,
};

// Reducer function
function gameReducer(state: GameContextState, action: GameAction): GameContextState {
  switch (action.type) {
    case 'SET_GAME_STATE':
      const gameState = action.payload;
      const isMyTurn = state.currentUser 
        ? gameState.players[gameState.currentPlayerIndex]?.id === state.currentUser.id
        : false;
      
      return {
        ...state,
        gameState,
        isMyTurn,
        currentScreen: gameState.gamePhase === 'finished' ? 'post-game' : 'game',
        showUnoButton: isMyTurn && state.playerHand.length === 2, // Show UNO button when about to have 1 card
      };

    case 'SET_PLAYER_HAND':
      return {
        ...state,
        playerHand: action.payload,
        showUnoButton: state.isMyTurn && action.payload.length === 2,
      };

    case 'SET_AVAILABLE_GAMES':
      return {
        ...state,
        availableGames: action.payload,
      };

    case 'SET_CURRENT_USER':
      return {
        ...state,
        currentUser: action.payload,
      };

    case 'SET_SELECTED_CARD':
      return {
        ...state,
        selectedCard: action.payload,
        showColorPicker: action.payload?.type === 'wild' || action.payload?.type === 'wild_draw4',
      };

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };

    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };

    case 'SET_CURRENT_SCREEN':
      return {
        ...state,
        currentScreen: action.payload,
      };

    case 'SET_PLAYABLE_CARDS':
      return {
        ...state,
        playableCards: action.payload,
      };

    case 'SET_SHOW_COLOR_PICKER':
      return {
        ...state,
        showColorPicker: action.payload,
      };

    case 'SET_SHOW_UNO_BUTTON':
      return {
        ...state,
        showUnoButton: action.payload,
      };

    case 'RESET_GAME_STATE':
      return {
        ...initialState,
        currentUser: state.currentUser, // Preserve user info
      };

    default:
      return state;
  }
}

// Context creation
const GameContext = createContext<{
  state: GameContextState;
  dispatch: React.Dispatch<GameAction>;
} | null>(null);

// Provider component
interface GameProviderProps {
  children: ReactNode;
}

export function GameProvider({ children }: GameProviderProps) {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  return (
    <GameContext.Provider value={{ state, dispatch }}>
      {children}
    </GameContext.Provider>
  );
}

// Custom hook to use the game context
export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}

// Helper functions for common actions
export const gameActions = {
  setGameState: (gameState: UnoGameState) => ({ type: 'SET_GAME_STATE' as const, payload: gameState }),
  setPlayerHand: (cards: Card[]) => ({ type: 'SET_PLAYER_HAND' as const, payload: cards }),
  setAvailableGames: (games: GameLobby[]) => ({ type: 'SET_AVAILABLE_GAMES' as const, payload: games }),
  setCurrentUser: (user: { id: string; username: string; avatar: string }) => ({ type: 'SET_CURRENT_USER' as const, payload: user }),
  setSelectedCard: (card: Card | null) => ({ type: 'SET_SELECTED_CARD' as const, payload: card }),
  setLoading: (loading: boolean) => ({ type: 'SET_LOADING' as const, payload: loading }),
  setError: (error: string | null) => ({ type: 'SET_ERROR' as const, payload: error }),
  setCurrentScreen: (screen: 'lobby' | 'game' | 'post-game') => ({ type: 'SET_CURRENT_SCREEN' as const, payload: screen }),
  setPlayableCards: (cards: Card[]) => ({ type: 'SET_PLAYABLE_CARDS' as const, payload: cards }),
  setShowColorPicker: (show: boolean) => ({ type: 'SET_SHOW_COLOR_PICKER' as const, payload: show }),
  setShowUnoButton: (show: boolean) => ({ type: 'SET_SHOW_UNO_BUTTON' as const, payload: show }),
  resetGameState: () => ({ type: 'RESET_GAME_STATE' as const }),
};
