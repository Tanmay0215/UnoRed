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

// Mock data for development
const mockUser = {
  id: 'user-1',
  username: 'RedditUser123',
  avatar: 'https://www.redditstatic.com/avatars/defaults/v2/avatar_default_1.png'
};

const mockPlayerHand: Card[] = [
  { id: 'card-1', type: 'number', color: 'red', value: 7 },
  { id: 'card-2', type: 'number', color: 'blue', value: 3 },
  { id: 'card-3', type: 'skip', color: 'green' },
  { id: 'card-4', type: 'wild', color: null },
  { id: 'card-5', type: 'number', color: 'yellow', value: 9 },
];

const mockAvailableGames: GameLobby[] = [
  {
    id: 'game-1',
    hostId: 'host-1',
    hostUsername: 'GameMaster',
    players: [
      { id: 'host-1', username: 'GameMaster', avatar: '', cardCount: 0, hasCalledUno: false, isActive: true },
      { id: 'player-2', username: 'Player2', avatar: '', cardCount: 0, hasCalledUno: false, isActive: false },
    ],
    settings: { maxPlayers: 4, isPrivate: false, allowSpectators: true },
    status: 'waiting',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'game-2',
    hostId: 'host-2',
    hostUsername: 'UnoChamp',
    players: [
      { id: 'host-2', username: 'UnoChamp', avatar: '', cardCount: 0, hasCalledUno: false, isActive: true },
      { id: 'player-3', username: 'Player3', avatar: '', cardCount: 0, hasCalledUno: false, isActive: false },
      { id: 'player-4', username: 'Player4', avatar: '', cardCount: 0, hasCalledUno: false, isActive: false },
      { id: 'player-5', username: 'Player5', avatar: '', cardCount: 0, hasCalledUno: false, isActive: false },
    ],
    settings: { maxPlayers: 4, isPrivate: false, allowSpectators: true },
    status: 'full',
    createdAt: new Date().toISOString(),
  },
];

// Initial state
const initialState: GameContextState = {
  gameState: null,
  playerHand: mockPlayerHand,
  availableGames: mockAvailableGames,
  currentUser: mockUser,
  selectedCard: null,
  isLoading: false,
  error: null,
  currentScreen: 'lobby',
  isMyTurn: true, // Set to true for demo purposes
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
