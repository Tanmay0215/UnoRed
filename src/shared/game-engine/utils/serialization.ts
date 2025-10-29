/**
 * State export/import functions for UNO game engine
 * Provides comprehensive serialization and deserialization of game state
 */

import { GameState, GameStatus, TurnDirection } from '../types/game-state.js';
import { Player } from '../types/player.js';
import { UnoCard, CardColor, CardType } from '../types/card.js';
import { GameStateManager } from '../core/game-state-manager.js';

/**
 * Serializable version of GameState with string dates for JSON compatibility
 */
export interface SerializableGameState {
  id: string;
  players: Player[];
  currentPlayerIndex: number;
  direction: TurnDirection;
  drawPile: UnoCard[];
  discardPile: UnoCard[];
  status: GameStatus;
  winner: string | null;
  lastAction: any;
  pendingEffects: any[];
  createdAt: string;
  updatedAt: string;
  version: string; // For future compatibility
}

/**
 * Export game state to a compact JSON string
 * Validates all data is properly serialized and creates efficient storage format
 */
export function exportGameState(gameState: GameState): string {
  try {
    // Validate the game state before export
    if (!GameStateManager.validateGameState(gameState)) {
      throw new Error('Invalid game state cannot be exported');
    }

    // Create serializable version with string dates
    const serializableState: SerializableGameState = {
      id: gameState.id,
      players: gameState.players.map(player => ({
        ...player,
        hand: [...player.hand] // Ensure deep copy of hand
      })),
      currentPlayerIndex: gameState.currentPlayerIndex,
      direction: gameState.direction,
      drawPile: [...gameState.drawPile], // Deep copy arrays
      discardPile: [...gameState.discardPile],
      status: gameState.status,
      winner: gameState.winner,
      lastAction: gameState.lastAction ? { ...gameState.lastAction } : null,
      pendingEffects: [...gameState.pendingEffects],
      createdAt: gameState.createdAt.toISOString(),
      updatedAt: gameState.updatedAt.toISOString(),
      version: '1.0.0' // Version for future compatibility
    };

    // Validate all required fields are present
    validateSerializableState(serializableState);

    // Create compact JSON (no pretty printing for efficiency)
    return JSON.stringify(serializableState);
  } catch (error) {
    throw new Error(`Failed to export game state: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Validate that a serializable state has all required fields and proper structure
 */
function validateSerializableState(state: SerializableGameState): void {
  // Check required string fields
  if (!state.id || typeof state.id !== 'string') {
    throw new Error('Game state must have a valid ID');
  }

  if (!state.version || typeof state.version !== 'string') {
    throw new Error('Game state must have a version');
  }

  // Check arrays
  if (!Array.isArray(state.players)) {
    throw new Error('Players must be an array');
  }

  if (!Array.isArray(state.drawPile)) {
    throw new Error('Draw pile must be an array');
  }

  if (!Array.isArray(state.discardPile)) {
    throw new Error('Discard pile must be an array');
  }

  if (!Array.isArray(state.pendingEffects)) {
    throw new Error('Pending effects must be an array');
  }

  // Check numeric fields
  if (typeof state.currentPlayerIndex !== 'number' || state.currentPlayerIndex < 0) {
    throw new Error('Current player index must be a non-negative number');
  }

  // Check enums
  if (!Object.values(GameStatus).includes(state.status)) {
    throw new Error(`Invalid game status: ${state.status}`);
  }

  if (!Object.values(TurnDirection).includes(state.direction)) {
    throw new Error(`Invalid turn direction: ${state.direction}`);
  }

  // Check date strings
  if (!state.createdAt || isNaN(Date.parse(state.createdAt))) {
    throw new Error('Created date must be a valid ISO string');
  }

  if (!state.updatedAt || isNaN(Date.parse(state.updatedAt))) {
    throw new Error('Updated date must be a valid ISO string');
  }

  // Validate players
  for (let i = 0; i < state.players.length; i++) {
    const player = state.players[i];
    if (!player) {
      throw new Error(`Player at index ${i} is undefined`);
    }
    validatePlayer(player, i);
  }

  // Validate cards in piles
  validateCardArray(state.drawPile, 'draw pile');
  validateCardArray(state.discardPile, 'discard pile');

  // Validate player hands
  for (const player of state.players) {
    validateCardArray(player.hand, `player ${player.id} hand`);
  }
}

/**
 * Validate a player object has all required fields
 */
function validatePlayer(player: Player, index: number): void {
  if (!player.id || typeof player.id !== 'string') {
    throw new Error(`Player at index ${index} must have a valid ID`);
  }

  if (!player.name || typeof player.name !== 'string') {
    throw new Error(`Player ${player.id} must have a valid name`);
  }

  if (!Array.isArray(player.hand)) {
    throw new Error(`Player ${player.id} hand must be an array`);
  }

  if (typeof player.hasCalledUno !== 'boolean') {
    throw new Error(`Player ${player.id} hasCalledUno must be a boolean`);
  }

  if (typeof player.score !== 'number' || player.score < 0) {
    throw new Error(`Player ${player.id} score must be a non-negative number`);
  }
}

/**
 * Validate an array of cards
 */
function validateCardArray(cards: UnoCard[], context: string): void {
  for (let i = 0; i < cards.length; i++) {
    const card = cards[i];
    if (!card) {
      throw new Error(`Card at index ${i} in ${context} is undefined`);
    }
    validateCard(card, `${context} card ${i}`);
  }
}

/**
 * Validate a single card object
 */
function validateCard(card: UnoCard, context: string): void {
  if (!card.id || typeof card.id !== 'string') {
    throw new Error(`${context} must have a valid ID`);
  }

  // Color can be null for wild cards
  if (card.color !== null && !Object.values(CardColor).includes(card.color)) {
    throw new Error(`${context} has invalid color: ${card.color}`);
  }

  if (!Object.values(CardType).includes(card.type)) {
    throw new Error(`${context} has invalid type: ${card.type}`);
  }

  // Value can be null for action cards
  if (card.value !== null && (typeof card.value !== 'number' || card.value < 0 || card.value > 9)) {
    throw new Error(`${context} has invalid value: ${card.value}`);
  }

  // Validate card type consistency
  if (card.type === CardType.NUMBER && card.value === null) {
    throw new Error(`${context} is a number card but has null value`);
  }

  if (card.type !== CardType.NUMBER && card.type !== CardType.WILD && card.type !== CardType.WILD_DRAW_FOUR && card.value !== null) {
    throw new Error(`${context} is an action card but has a numeric value`);
  }

  if ((card.type === CardType.WILD || card.type === CardType.WILD_DRAW_FOUR) && card.color !== null) {
    throw new Error(`${context} is a wild card but has a color`);
  }
}

/**
 * Import game state from a JSON string with comprehensive validation
 * Handles version compatibility and validates all imported data
 */
export function importGameState(serializedState: string): GameState {
  try {
    // Parse JSON
    let parsed: any;
    try {
      parsed = JSON.parse(serializedState);
    } catch (parseError) {
      throw new Error('Invalid JSON format');
    }

    // Check if it's a valid serializable state
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Serialized state must be an object');
    }

    // Handle version compatibility
    const version = parsed.version || '1.0.0';
    if (!isVersionSupported(version)) {
      throw new Error(`Unsupported game state version: ${version}`);
    }

    // Validate the serializable state structure
    validateSerializableState(parsed as SerializableGameState);

    // Convert back to GameState with proper Date objects
    const gameState: GameState = {
      id: parsed.id,
      players: parsed.players.map((player: Player) => ({
        ...player,
        hand: [...player.hand] // Ensure deep copy
      })),
      currentPlayerIndex: parsed.currentPlayerIndex,
      direction: parsed.direction,
      drawPile: [...parsed.drawPile],
      discardPile: [...parsed.discardPile],
      status: parsed.status,
      winner: parsed.winner,
      lastAction: parsed.lastAction ? { ...parsed.lastAction } : null,
      pendingEffects: [...parsed.pendingEffects],
      createdAt: new Date(parsed.createdAt),
      updatedAt: new Date(parsed.updatedAt)
    };

    // Validate the final game state
    if (!GameStateManager.validateGameState(gameState)) {
      throw new Error('Imported game state failed validation');
    }

    // Additional consistency checks
    validateGameStateConsistency(gameState);

    return gameState;
  } catch (error) {
    throw new Error(`Failed to import game state: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Check if a version is supported for import
 */
function isVersionSupported(version: string): boolean {
  const supportedVersions = ['1.0.0'];
  return supportedVersions.includes(version);
}

/**
 * Perform additional consistency checks on the imported game state
 */
function validateGameStateConsistency(gameState: GameState): void {
  // Check that current player index is valid for the number of players
  if (gameState.players.length > 0 && 
      (gameState.currentPlayerIndex < 0 || gameState.currentPlayerIndex >= gameState.players.length)) {
    throw new Error('Current player index is out of bounds');
  }

  // Check that winner exists in players list if set
  if (gameState.winner && !gameState.players.some(p => p.id === gameState.winner)) {
    throw new Error('Winner is not in the players list');
  }

  // Check game status consistency
  if (gameState.status === GameStatus.COMPLETED && !gameState.winner) {
    throw new Error('Completed game must have a winner');
  }

  if (gameState.status === GameStatus.WAITING_FOR_PLAYERS && gameState.players.length >= 2) {
    // This might be valid if the game was saved before starting
    // Just log a warning but don't fail
  }

  // Check that all player IDs are unique
  const playerIds = gameState.players.map(p => p.id);
  const uniqueIds = new Set(playerIds);
  if (uniqueIds.size !== playerIds.length) {
    throw new Error('Duplicate player IDs found');
  }

  // Check that dates are valid and in correct order
  if (gameState.createdAt > gameState.updatedAt) {
    throw new Error('Created date cannot be after updated date');
  }

  // Check that if there's a last action, the player exists
  if (gameState.lastAction && !gameState.players.some(p => p.id === gameState.lastAction!.playerId)) {
    throw new Error('Last action references non-existent player');
  }

  // Validate pending effects reference valid players
  for (const effect of gameState.pendingEffects) {
    if (effect.targetPlayerId && !gameState.players.some(p => p.id === effect.targetPlayerId)) {
      throw new Error('Pending effect references non-existent player');
    }
  }

  // Check card count consistency (basic sanity check)
  const totalCards = gameState.drawPile.length + gameState.discardPile.length + 
                    gameState.players.reduce((sum, player) => sum + player.hand.length, 0);
  
  // Standard UNO deck has 108 cards, but allow some flexibility for custom games
  if (totalCards < 50 || totalCards > 200) {
    throw new Error(`Suspicious total card count: ${totalCards}`);
  }
}

/**
 * Create a safe copy of game state for import validation
 * This ensures we don't modify the original during validation
 */
export function createSafeGameStateCopy(gameState: GameState): GameState {
  return GameStateManager.cloneGameState(gameState);
}

/**
 * Validate that an imported game state can be safely used
 * Performs comprehensive checks beyond basic structure validation
 */
export function validateImportedGameState(gameState: GameState): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  try {
    // Use existing validation
    if (!GameStateManager.validateGameState(gameState)) {
      errors.push('Basic game state validation failed');
    }

    // Additional import-specific validations
    validateGameStateConsistency(gameState);
  } catch (error) {
    errors.push(error instanceof Error ? error.message : 'Unknown validation error');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}