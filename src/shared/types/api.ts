// UNO Game Types
export type UnoColor = 'red' | 'blue' | 'green' | 'yellow';

export interface Card {
  id: string;
  type: 'number' | 'skip' | 'reverse' | 'draw2' | 'wild' | 'wild_draw4';
  color: UnoColor | null;
  value?: number;
}

export interface Player {
  id: string;
  username: string;
  avatar: string;
  cardCount: number;
  hasCalledUno: boolean;
  isActive: boolean;
}

export interface GameSettings {
  maxPlayers: number;
  isPrivate: boolean;
  allowSpectators: boolean;
}

export interface GameLobby {
  id: string;
  hostId: string;
  hostUsername: string;
  players: Player[];
  settings: GameSettings;
  status: 'waiting' | 'starting' | 'full';
  createdAt: string;
}

export interface UnoGameState {
  id: string;
  players: Player[];
  currentPlayerIndex: number;
  direction: 'clockwise' | 'counterclockwise';
  discardPile: Card[];
  drawPileCount: number;
  currentColor: UnoColor;
  gamePhase: 'lobby' | 'playing' | 'finished';
  winner?: string;
  lastAction?: {
    playerId: string;
    action: string;
    timestamp: string;
  };
}

// API Response Types
export type GetAvailableGamesResponse = {
  type: 'available_games';
  games: GameLobby[];
};

export type CreateGameResponse = {
  type: 'game_created';
  gameId: string;
  game: GameLobby;
};

export type JoinGameResponse = {
  type: 'game_joined';
  gameId: string;
  playerId: string;
  gameState: UnoGameState;
};

export type GameStateResponse = {
  type: 'game_state';
  gameState: UnoGameState;
  playerHand?: Card[];
};

export type PlayCardResponse = {
  type: 'card_played';
  success: boolean;
  gameState: UnoGameState;
  playerHand: Card[];
  error?: string;
};

export type DrawCardResponse = {
  type: 'card_drawn';
  success: boolean;
  gameState: UnoGameState;
  playerHand: Card[];
  drawnCards: Card[];
  error?: string;
};

export type CallUnoResponse = {
  type: 'uno_called';
  success: boolean;
  gameState: UnoGameState;
  error?: string;
};

export type UserProfileResponse = {
  type: 'user_profile';
  user: {
    id: string;
    username: string;
    avatar: string;
  };
};

export type ErrorResponse = {
  type: 'error';
  message: string;
  code: string;
  details?: any;
  timestamp?: string;
  path?: string;
};

// Legacy response types (for backward compatibility)
export type InitResponse = {
  type: 'init';
  postId: string;
  count: number;
  username: string;
};

export type IncrementResponse = {
  type: 'increment';
  count: number;
  postId: string;
};

export type DecrementResponse = {
  type: 'decrement';
  count: number;
  postId: string;
};
