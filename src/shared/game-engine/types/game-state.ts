/**
 * Game state type definitions for UNO game engine
 */

import { Player, PlayerAction } from './player.js';
import { UnoCard } from './card.js';

export enum GameStatus {
  WAITING_FOR_PLAYERS = 'waiting_for_players',
  ACTIVE = 'active',
  COMPLETED = 'completed',
  PAUSED = 'paused'
}

export enum TurnDirection {
  CLOCKWISE = 'clockwise',
  COUNTERCLOCKWISE = 'counterclockwise'
}

export enum GameEffectType {
  SKIP_TURN = 'skip_turn',
  REVERSE_DIRECTION = 'reverse_direction',
  DRAW_CARDS = 'draw_cards',
  CHOOSE_COLOR = 'choose_color'
}

export interface GameEffect {
  type: GameEffectType;
  targetPlayerId?: string;
  cardCount?: number;
  chosenColor?: import('./card.js').CardColor;
}

export interface GameState {
  id: string;
  players: Player[];
  currentPlayerIndex: number;
  direction: TurnDirection;
  drawPile: UnoCard[];
  discardPile: UnoCard[];
  status: GameStatus;
  winner: string | null;
  lastAction: PlayerAction | null;
  pendingEffects: GameEffect[];
  createdAt: Date;
  updatedAt: Date;
}

export interface GameStatusInfo {
  status: GameStatus;
  currentPlayerId: string | null;
  playerCount: number;
  winner: string | null;
  topCard: UnoCard | null;
  direction: TurnDirection;
}