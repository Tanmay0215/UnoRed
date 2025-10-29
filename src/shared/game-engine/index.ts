/**
 * UNO Game Engine - Public API
 * 
 * This module provides a complete UNO game logic engine that can be integrated
 * into any platform. It handles all game rules, state management, and turn logic
 * independent of UI or platform-specific implementations.
 */

// Type definitions and enums
export type { UnoCard } from './types/card.js';
export type { Player, PlayerAction } from './types/player.js';
export type { 
  GameState, 
  GameEffect, 
  GameStatusInfo 
} from './types/game-state.js';
export type { 
  GameEvent, 
  GameError, 
  GameActionResult,
  EnhancedGameActionResult 
} from './types/events.js';

// Enums (re-export for runtime access)
export {
  CardColor,
  CardType
} from './types/card.js';

export {
  ActionType
} from './types/player.js';

export {
  GameStatus,
  TurnDirection,
  GameEffectType
} from './types/game-state.js';

export {
  GameEventType,
  GameErrorType,
  GameErrorFactory,
  GameResultHelper
} from './types/events.js';

// Core functionality
export { UnoGameEngine } from './engine/uno-engine.js';
export * from './core/deck.js';
export * from './core/rules.js';
export * from './core/turn-manager.js';
export * from './core/game-state-manager.js';
export * from './core/player-manager.js';
export * from './core/scoring.js';
export * from './utils/card-utils.js';
export * from './utils/serialization.js';
export * from './utils/validation.js';

// Card factory functions
export {
  createNumberCard,
  createActionCard,
  createWildCard,
  createStandardCard,
  createNumberCardsForColor,
  createActionCardsForColor,
  createAllWildCards
} from './types/card.js';