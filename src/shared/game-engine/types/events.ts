/**
 * Game event type definitions for UNO game engine
 */

export enum GameEventType {
  GAME_CREATED = 'game_created',
  GAME_STARTED = 'game_started',
  CARD_PLAYED = 'card_played',
  CARD_DRAWN = 'card_drawn',
  TURN_CHANGED = 'turn_changed',
  UNO_CALLED = 'uno_called',
  UNO_CHALLENGED = 'uno_challenged',
  GAME_WON = 'game_won',
  PLAYER_JOINED = 'player_joined',
  PLAYER_LEFT = 'player_left',
  DIRECTION_REVERSED = 'direction_reversed',
  PENALTY_APPLIED = 'penalty_applied'
}

export interface GameEvent {
  type: GameEventType;
  gameId: string;
  playerId?: string;
  timestamp: Date;
  data: Record<string, any>;
}

export enum GameErrorType {
  INVALID_PLAYER = 'invalid_player',
  INVALID_CARD = 'invalid_card',
  INVALID_MOVE = 'invalid_move',
  GAME_NOT_ACTIVE = 'game_not_active',
  PLAYER_NOT_FOUND = 'player_not_found',
  INSUFFICIENT_CARDS = 'insufficient_cards',
  INVALID_STATE = 'invalid_state',
  DUPLICATE_PLAYER = 'duplicate_player',
  GAME_FULL = 'game_full',
  INVALID_COLOR_CHOICE = 'invalid_color_choice',
  CARD_NOT_IN_HAND = 'card_not_in_hand',
  INVALID_UNO_CALL = 'invalid_uno_call'
}

export interface GameError {
  type: GameErrorType;
  message: string;
  context?: Record<string, any>;
}

export type GameActionResult = {
  success: true;
  gameState: import('./game-state.js').GameState;
  events: GameEvent[];
} | {
  success: false;
  error: GameError;
  gameState: import('./game-state.js').GameState; // unchanged state
};