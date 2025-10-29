/**
 * Player type definitions for UNO game engine
 */

import { UnoCard } from './card.js';

export interface Player {
  id: string;
  name: string;
  hand: UnoCard[];
  hasCalledUno: boolean;
  score: number;
}

export enum ActionType {
  PLAY_CARD = 'play_card',
  DRAW_CARD = 'draw_card',
  CALL_UNO = 'call_uno',
  CHALLENGE_UNO = 'challenge_uno'
}

export interface PlayerAction {
  playerId: string;
  type: ActionType;
  card?: UnoCard;
  chosenColor?: import('./card.js').CardColor;
}