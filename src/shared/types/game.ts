// Core game engine types and interfaces
export interface GameEngineState {
  players: string[];
  currentPlayerIndex: number;
  direction: 'clockwise' | 'counterclockwise';
  hands: Record<string, string[]>; // playerId -> cardIds
  discardPile: string[];
  drawPile: string[];
  currentColor: string;
  lastPlayedCard?: string;
  gamePhase: 'setup' | 'playing' | 'finished';
  winner?: string;
}

export interface GameAction {
  type: 'play_card' | 'draw_card' | 'call_uno' | 'skip_turn';
  playerId: string;
  cardId?: string;
  chosenColor?: string;
  timestamp: number;
}

export interface GameEvent {
  type: 'player_joined' | 'player_left' | 'game_started' | 'card_played' | 'card_drawn' | 'uno_called' | 'game_ended';
  playerId: string;
  data?: any;
  timestamp: number;
}

export type EndGameReason = 'completed' | 'cancelled' | 'abandoned' | 'error';

export interface GameResult {
  gameId: string;
  winner?: string;
  players: string[];
  endReason: EndGameReason;
  duration: number;
  finalScores?: Record<string, number>;
}

export interface PlayerGameResult {
  gameId: string;
  playerId: string;
  won: boolean;
  finalPosition: number;
  cardsRemaining: number;
  score: number;
}
