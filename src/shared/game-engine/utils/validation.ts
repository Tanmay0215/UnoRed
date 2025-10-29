/**
 * Input validation utilities for UNO game engine
 * Provides comprehensive validation for all public method parameters
 */

import { GameState, GameStatus } from '../types/game-state.js';
import { CardColor, CardType } from '../types/card.js';
import { GameError, GameErrorType, GameErrorFactory } from '../types/events.js';

/**
 * Validation result type
 */
export interface ValidationResult {
  isValid: boolean;
  error?: GameError;
}

/**
 * Core validation utilities
 */
export class ValidationUtils {
  /**
   * Validate that a value is not null or undefined
   */
  static isNotNullOrUndefined(value: any, parameterName: string): ValidationResult {
    if (value === null || value === undefined) {
      return {
        isValid: false,
        error: GameErrorFactory.createInputError(
          GameErrorType.MISSING_REQUIRED_PARAMETER,
          `Parameter '${parameterName}' is required`,
          parameterName,
          value
        )
      };
    }
    return { isValid: true };
  }

  /**
   * Validate that a string is not empty
   */
  static isNonEmptyString(value: any, parameterName: string): ValidationResult {
    const nullCheck = this.isNotNullOrUndefined(value, parameterName);
    if (!nullCheck.isValid) return nullCheck;

    if (typeof value !== 'string') {
      return {
        isValid: false,
        error: GameErrorFactory.createInputError(
          GameErrorType.INVALID_PARAMETER_TYPE,
          `Parameter '${parameterName}' must be a string`,
          parameterName,
          value
        )
      };
    }

    if (value.trim() === '') {
      return {
        isValid: false,
        error: GameErrorFactory.createInputError(
          GameErrorType.INVALID_INPUT,
          `Parameter '${parameterName}' cannot be empty`,
          parameterName,
          value
        )
      };
    }

    return { isValid: true };
  }

  /**
   * Validate that a value is a valid number within range
   */
  static isValidNumber(
    value: any, 
    parameterName: string, 
    min?: number, 
    max?: number
  ): ValidationResult {
    const nullCheck = this.isNotNullOrUndefined(value, parameterName);
    if (!nullCheck.isValid) return nullCheck;

    if (typeof value !== 'number' || isNaN(value)) {
      return {
        isValid: false,
        error: GameErrorFactory.createInputError(
          GameErrorType.INVALID_PARAMETER_TYPE,
          `Parameter '${parameterName}' must be a valid number`,
          parameterName,
          value
        )
      };
    }

    if (min !== undefined && value < min) {
      return {
        isValid: false,
        error: GameErrorFactory.createInputError(
          GameErrorType.PARAMETER_OUT_OF_RANGE,
          `Parameter '${parameterName}' must be at least ${min}`,
          parameterName,
          value,
          { min, max }
        )
      };
    }

    if (max !== undefined && value > max) {
      return {
        isValid: false,
        error: GameErrorFactory.createInputError(
          GameErrorType.PARAMETER_OUT_OF_RANGE,
          `Parameter '${parameterName}' must be at most ${max}`,
          parameterName,
          value,
          { min, max }
        )
      };
    }

    return { isValid: true };
  }

  /**
   * Validate that a value is a valid integer within range
   */
  static isValidInteger(
    value: any, 
    parameterName: string, 
    min?: number, 
    max?: number
  ): ValidationResult {
    const numberCheck = this.isValidNumber(value, parameterName, min, max);
    if (!numberCheck.isValid) return numberCheck;

    if (!Number.isInteger(value)) {
      return {
        isValid: false,
        error: GameErrorFactory.createInputError(
          GameErrorType.INVALID_PARAMETER_TYPE,
          `Parameter '${parameterName}' must be an integer`,
          parameterName,
          value
        )
      };
    }

    return { isValid: true };
  }

  /**
   * Validate that a value is a valid array
   */
  static isValidArray(value: any, parameterName: string, minLength?: number, maxLength?: number): ValidationResult {
    const nullCheck = this.isNotNullOrUndefined(value, parameterName);
    if (!nullCheck.isValid) return nullCheck;

    if (!Array.isArray(value)) {
      return {
        isValid: false,
        error: GameErrorFactory.createInputError(
          GameErrorType.INVALID_PARAMETER_TYPE,
          `Parameter '${parameterName}' must be an array`,
          parameterName,
          value
        )
      };
    }

    if (minLength !== undefined && value.length < minLength) {
      return {
        isValid: false,
        error: GameErrorFactory.createInputError(
          GameErrorType.PARAMETER_OUT_OF_RANGE,
          `Parameter '${parameterName}' must have at least ${minLength} elements`,
          parameterName,
          value,
          { minLength, maxLength, actualLength: value.length }
        )
      };
    }

    if (maxLength !== undefined && value.length > maxLength) {
      return {
        isValid: false,
        error: GameErrorFactory.createInputError(
          GameErrorType.PARAMETER_OUT_OF_RANGE,
          `Parameter '${parameterName}' must have at most ${maxLength} elements`,
          parameterName,
          value,
          { minLength, maxLength, actualLength: value.length }
        )
      };
    }

    return { isValid: true };
  }

  /**
   * Validate that a value is one of the allowed enum values
   */
  static isValidEnumValue<T>(
    value: any, 
    parameterName: string, 
    enumObject: Record<string, T>,
    allowedValues?: T[]
  ): ValidationResult {
    const nullCheck = this.isNotNullOrUndefined(value, parameterName);
    if (!nullCheck.isValid) return nullCheck;

    const validValues = allowedValues || Object.values(enumObject);
    
    if (!validValues.includes(value)) {
      return {
        isValid: false,
        error: GameErrorFactory.createInputError(
          GameErrorType.INVALID_INPUT,
          `Parameter '${parameterName}' must be one of: ${validValues.join(', ')}`,
          parameterName,
          value,
          { validValues }
        )
      };
    }

    return { isValid: true };
  }

  /**
   * Validate that a value is a valid Date
   */
  static isValidDate(value: any, parameterName: string): ValidationResult {
    const nullCheck = this.isNotNullOrUndefined(value, parameterName);
    if (!nullCheck.isValid) return nullCheck;

    if (!(value instanceof Date) || isNaN(value.getTime())) {
      return {
        isValid: false,
        error: GameErrorFactory.createInputError(
          GameErrorType.INVALID_PARAMETER_TYPE,
          `Parameter '${parameterName}' must be a valid Date`,
          parameterName,
          value
        )
      };
    }

    return { isValid: true };
  }
}

/**
 * Game-specific validation functions
 */
export class GameValidation {
  /**
   * Validate game ID
   */
  static validateGameId(gameId: any): ValidationResult {
    return ValidationUtils.isNonEmptyString(gameId, 'gameId');
  }

  /**
   * Validate player ID
   */
  static validatePlayerId(playerId: any): ValidationResult {
    return ValidationUtils.isNonEmptyString(playerId, 'playerId');
  }

  /**
   * Validate player name
   */
  static validatePlayerName(playerName: any): ValidationResult {
    const stringCheck = ValidationUtils.isNonEmptyString(playerName, 'playerName');
    if (!stringCheck.isValid) return stringCheck;

    // Additional validation for player name length
    if (playerName.length > 50) {
      return {
        isValid: false,
        error: GameErrorFactory.createInputError(
          GameErrorType.PARAMETER_OUT_OF_RANGE,
          'Player name must be 50 characters or less',
          'playerName',
          playerName,
          { maxLength: 50, actualLength: playerName.length }
        )
      };
    }

    return { isValid: true };
  }

  /**
   * Validate UNO card object
   */
  static validateCard(card: any): ValidationResult {
    const nullCheck = ValidationUtils.isNotNullOrUndefined(card, 'card');
    if (!nullCheck.isValid) return nullCheck;

    if (typeof card !== 'object') {
      return {
        isValid: false,
        error: GameErrorFactory.createInputError(
          GameErrorType.INVALID_PARAMETER_TYPE,
          'Card must be an object',
          'card',
          card
        )
      };
    }

    // Validate card ID
    const idCheck = ValidationUtils.isNonEmptyString(card.id, 'card.id');
    if (!idCheck.isValid) return idCheck;

    // Validate card type
    const typeCheck = ValidationUtils.isValidEnumValue(card.type, 'card.type', CardType);
    if (!typeCheck.isValid) return typeCheck;

    // Validate card color (can be null for wild cards)
    if (card.color !== null) {
      const colorCheck = ValidationUtils.isValidEnumValue(card.color, 'card.color', CardColor);
      if (!colorCheck.isValid) return colorCheck;
    }

    // Validate card value (can be null for action cards)
    if (card.value !== null) {
      const valueCheck = ValidationUtils.isValidInteger(card.value, 'card.value', 0, 9);
      if (!valueCheck.isValid) return valueCheck;
    }

    // Validate card consistency (wild cards should have null color, number cards should have value)
    if ((card.type === CardType.WILD || card.type === CardType.WILD_DRAW_FOUR) && card.color !== null) {
      return {
        isValid: false,
        error: GameErrorFactory.createInputError(
          GameErrorType.INVALID_INPUT,
          'Wild cards must have null color',
          'card.color',
          card.color
        )
      };
    }

    if (card.type === CardType.NUMBER && (card.value === null || card.value === undefined)) {
      return {
        isValid: false,
        error: GameErrorFactory.createInputError(
          GameErrorType.INVALID_INPUT,
          'Number cards must have a valid value',
          'card.value',
          card.value
        )
      };
    }

    return { isValid: true };
  }

  /**
   * Validate card color choice for wild cards
   */
  static validateChosenColor(chosenColor: any): ValidationResult {
    return ValidationUtils.isValidEnumValue(chosenColor, 'chosenColor', CardColor);
  }

  /**
   * Validate game state object structure
   */
  static validateGameState(gameState: any): ValidationResult {
    const nullCheck = ValidationUtils.isNotNullOrUndefined(gameState, 'gameState');
    if (!nullCheck.isValid) return nullCheck;

    if (typeof gameState !== 'object') {
      return {
        isValid: false,
        error: GameErrorFactory.createInputError(
          GameErrorType.INVALID_PARAMETER_TYPE,
          'Game state must be an object',
          'gameState',
          gameState
        )
      };
    }

    // Validate required properties
    const requiredProperties = ['id', 'players', 'currentPlayerIndex', 'direction', 'drawPile', 'discardPile', 'status'];
    
    for (const prop of requiredProperties) {
      if (!(prop in gameState)) {
        return {
          isValid: false,
          error: GameErrorFactory.createInputError(
            GameErrorType.MISSING_REQUIRED_PARAMETER,
            `Game state missing required property: ${prop}`,
            `gameState.${prop}`,
            undefined
          )
        };
      }
    }

    // Validate game ID
    const idCheck = this.validateGameId(gameState.id);
    if (!idCheck.isValid) return idCheck;

    // Validate players array
    const playersCheck = ValidationUtils.isValidArray(gameState.players, 'gameState.players', 0, 10);
    if (!playersCheck.isValid) return playersCheck;

    // Validate current player index
    const indexCheck = ValidationUtils.isValidInteger(
      gameState.currentPlayerIndex, 
      'gameState.currentPlayerIndex', 
      0, 
      Math.max(0, gameState.players.length - 1)
    );
    if (!indexCheck.isValid) return indexCheck;

    // Validate game status
    const statusCheck = ValidationUtils.isValidEnumValue(gameState.status, 'gameState.status', GameStatus);
    if (!statusCheck.isValid) return statusCheck;

    // Validate draw pile
    const drawPileCheck = ValidationUtils.isValidArray(gameState.drawPile, 'gameState.drawPile');
    if (!drawPileCheck.isValid) return drawPileCheck;

    // Validate discard pile
    const discardPileCheck = ValidationUtils.isValidArray(gameState.discardPile, 'gameState.discardPile');
    if (!discardPileCheck.isValid) return discardPileCheck;

    return { isValid: true };
  }

  /**
   * Validate player object structure
   */
  static validatePlayer(player: any): ValidationResult {
    const nullCheck = ValidationUtils.isNotNullOrUndefined(player, 'player');
    if (!nullCheck.isValid) return nullCheck;

    if (typeof player !== 'object') {
      return {
        isValid: false,
        error: GameErrorFactory.createInputError(
          GameErrorType.INVALID_PARAMETER_TYPE,
          'Player must be an object',
          'player',
          player
        )
      };
    }

    // Validate player ID
    const idCheck = this.validatePlayerId(player.id);
    if (!idCheck.isValid) return idCheck;

    // Validate player name
    const nameCheck = this.validatePlayerName(player.name);
    if (!nameCheck.isValid) return nameCheck;

    // Validate hand (if present)
    if ('hand' in player) {
      const handCheck = ValidationUtils.isValidArray(player.hand, 'player.hand', 0, 108);
      if (!handCheck.isValid) return handCheck;
    }

    // Validate score (if present)
    if ('score' in player) {
      const scoreCheck = ValidationUtils.isValidInteger(player.score, 'player.score', 0);
      if (!scoreCheck.isValid) return scoreCheck;
    }

    // Validate hasCalledUno (if present)
    if ('hasCalledUno' in player && typeof player.hasCalledUno !== 'boolean') {
      return {
        isValid: false,
        error: GameErrorFactory.createInputError(
          GameErrorType.INVALID_PARAMETER_TYPE,
          'Player hasCalledUno must be a boolean',
          'player.hasCalledUno',
          player.hasCalledUno
        )
      };
    }

    return { isValid: true };
  }

  /**
   * Validate serialized game state string
   */
  static validateSerializedState(serializedState: any): ValidationResult {
    const stringCheck = ValidationUtils.isNonEmptyString(serializedState, 'serializedState');
    if (!stringCheck.isValid) return stringCheck;

    // Try to parse JSON
    try {
      JSON.parse(serializedState);
    } catch (error) {
      return {
        isValid: false,
        error: GameErrorFactory.createSerializationError(
          GameErrorType.DESERIALIZATION_ERROR,
          'Invalid JSON format in serialized state',
          undefined,
          { parseError: error instanceof Error ? error.message : 'Unknown parse error' }
        )
      };
    }

    return { isValid: true };
  }

  /**
   * Validate that game state is in a valid state for operations
   */
  static validateGameStateIntegrity(gameState: GameState): ValidationResult {
    // Check if current player index is valid
    if (gameState.currentPlayerIndex >= gameState.players.length) {
      return {
        isValid: false,
        error: GameErrorFactory.createStateError(
          GameErrorType.INVALID_STATE,
          'Current player index is out of bounds',
          gameState.id,
          {
            currentPlayerIndex: gameState.currentPlayerIndex,
            playerCount: gameState.players.length
          }
        )
      };
    }

    // Check if game has minimum players when active
    if (gameState.status === GameStatus.ACTIVE && gameState.players.length < 2) {
      return {
        isValid: false,
        error: GameErrorFactory.createStateError(
          GameErrorType.INVALID_STATE,
          'Active game must have at least 2 players',
          gameState.id,
          { playerCount: gameState.players.length }
        )
      };
    }

    // Check if winner is valid when game is completed
    if (gameState.status === GameStatus.COMPLETED) {
      if (!gameState.winner) {
        return {
          isValid: false,
          error: GameErrorFactory.createStateError(
            GameErrorType.INVALID_STATE,
            'Completed game must have a winner',
            gameState.id
          )
        };
      }

      const winnerExists = gameState.players.some(p => p.id === gameState.winner);
      if (!winnerExists) {
        return {
          isValid: false,
          error: GameErrorFactory.createStateError(
            GameErrorType.INVALID_STATE,
            'Winner is not a valid player in the game',
            gameState.id,
            { winner: gameState.winner }
          )
        };
      }
    }

    // Check for duplicate player IDs
    const playerIds = gameState.players.map(p => p.id);
    const uniquePlayerIds = new Set(playerIds);
    if (playerIds.length !== uniquePlayerIds.size) {
      return {
        isValid: false,
        error: GameErrorFactory.createStateError(
          GameErrorType.INVALID_STATE,
          'Game contains duplicate player IDs',
          gameState.id,
          { playerIds }
        )
      };
    }

    return { isValid: true };
  }
}

/**
 * Validation decorator for method parameters
 * Note: This is a utility function for potential future use with decorators
 */
export function validateParameters(validations: Array<() => ValidationResult>) {
  return function (_target: any, _propertyName: string, descriptor: PropertyDescriptor) {
    const method = descriptor.value;

    descriptor.value = function (...args: any[]) {
      // Run all validations
      for (const validation of validations) {
        const result = validation();
        if (!result.isValid && result.error) {
          // Return a failure result for game engine methods
          return {
            success: false,
            error: result.error,
            gameState: args.find(arg => arg && typeof arg === 'object' && 'id' in arg && 'players' in arg) || null
          };
        }
      }

      // If all validations pass, call the original method
      return method.apply(this, args);
    };

    return descriptor;
  };
}