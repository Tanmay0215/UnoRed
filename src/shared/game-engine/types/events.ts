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
  // Player-related errors
  INVALID_PLAYER = 'invalid_player',
  PLAYER_NOT_FOUND = 'player_not_found',
  DUPLICATE_PLAYER = 'duplicate_player',
  
  // Card-related errors
  INVALID_CARD = 'invalid_card',
  CARD_NOT_IN_HAND = 'card_not_in_hand',
  INSUFFICIENT_CARDS = 'insufficient_cards',
  INVALID_COLOR_CHOICE = 'invalid_color_choice',
  
  // Game state errors
  INVALID_STATE = 'invalid_state',
  GAME_NOT_ACTIVE = 'game_not_active',
  GAME_FULL = 'game_full',
  
  // Move validation errors
  INVALID_MOVE = 'invalid_move',
  INVALID_UNO_CALL = 'invalid_uno_call',
  
  // Input validation errors
  INVALID_INPUT = 'invalid_input',
  MISSING_REQUIRED_PARAMETER = 'missing_required_parameter',
  INVALID_PARAMETER_TYPE = 'invalid_parameter_type',
  PARAMETER_OUT_OF_RANGE = 'parameter_out_of_range',
  
  // Serialization errors
  SERIALIZATION_ERROR = 'serialization_error',
  DESERIALIZATION_ERROR = 'deserialization_error',
  INVALID_GAME_DATA = 'invalid_game_data',
  
  // System errors
  INTERNAL_ERROR = 'internal_error',
  OPERATION_FAILED = 'operation_failed'
}

export interface GameError {
  type: GameErrorType;
  message: string;
  context?: Record<string, any> | undefined;
  timestamp?: Date | undefined;
  operation?: string | undefined;
  playerId?: string | undefined;
  gameId?: string | undefined;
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
/**
 *
 Utility functions for creating standardized game errors
 */
export class GameErrorFactory {
  /**
   * Create a player-related error
   */
  static createPlayerError(
    type: GameErrorType.INVALID_PLAYER | GameErrorType.PLAYER_NOT_FOUND | GameErrorType.DUPLICATE_PLAYER,
    message: string,
    playerId?: string,
    gameId?: string,
    context?: Record<string, any>
  ): GameError {
    return {
      type,
      message,
      ...(context !== undefined && { context }),
      timestamp: new Date(),
      ...(playerId !== undefined && { playerId }),
      ...(gameId !== undefined && { gameId }),
      operation: 'player_operation'
    };
  }

  /**
   * Create a card-related error
   */
  static createCardError(
    type: GameErrorType.INVALID_CARD | GameErrorType.CARD_NOT_IN_HAND | GameErrorType.INSUFFICIENT_CARDS | GameErrorType.INVALID_COLOR_CHOICE,
    message: string,
    gameId?: string,
    playerId?: string,
    context?: Record<string, any>
  ): GameError {
    return {
      type,
      message,
      ...(context !== undefined && { context }),
      timestamp: new Date(),
      ...(playerId !== undefined && { playerId }),
      ...(gameId !== undefined && { gameId }),
      operation: 'card_operation'
    };
  }

  /**
   * Create a game state error
   */
  static createStateError(
    type: GameErrorType.INVALID_STATE | GameErrorType.GAME_NOT_ACTIVE | GameErrorType.GAME_FULL,
    message: string,
    gameId?: string,
    context?: Record<string, any>
  ): GameError {
    return {
      type,
      message,
      ...(context !== undefined && { context }),
      timestamp: new Date(),
      ...(gameId !== undefined && { gameId }),
      operation: 'state_operation'
    };
  }

  /**
   * Create a move validation error
   */
  static createMoveError(
    type: GameErrorType.INVALID_MOVE | GameErrorType.INVALID_UNO_CALL,
    message: string,
    playerId?: string,
    gameId?: string,
    context?: Record<string, any>
  ): GameError {
    return {
      type,
      message,
      ...(context !== undefined && { context }),
      timestamp: new Date(),
      ...(playerId !== undefined && { playerId }),
      ...(gameId !== undefined && { gameId }),
      operation: 'move_validation'
    };
  }

  /**
   * Create an input validation error
   */
  static createInputError(
    type: GameErrorType.INVALID_INPUT | GameErrorType.MISSING_REQUIRED_PARAMETER | GameErrorType.INVALID_PARAMETER_TYPE | GameErrorType.PARAMETER_OUT_OF_RANGE,
    message: string,
    parameterName?: string,
    parameterValue?: any,
    context?: Record<string, any>
  ): GameError {
    const errorContext = {
      ...context,
      parameterName,
      parameterValue
    };
    
    return {
      type,
      message,
      context: errorContext,
      timestamp: new Date(),
      operation: 'input_validation'
    };
  }

  /**
   * Create a serialization error
   */
  static createSerializationError(
    type: GameErrorType.SERIALIZATION_ERROR | GameErrorType.DESERIALIZATION_ERROR | GameErrorType.INVALID_GAME_DATA,
    message: string,
    gameId?: string,
    context?: Record<string, any>
  ): GameError {
    return {
      type,
      message,
      ...(context !== undefined && { context }),
      timestamp: new Date(),
      ...(gameId !== undefined && { gameId }),
      operation: 'serialization'
    };
  }

  /**
   * Create a system error
   */
  static createSystemError(
    type: GameErrorType.INTERNAL_ERROR | GameErrorType.OPERATION_FAILED,
    message: string,
    operation?: string,
    context?: Record<string, any>
  ): GameError {
    return {
      type,
      message,
      ...(context !== undefined && { context }),
      timestamp: new Date(),
      operation: operation || 'system_operation'
    };
  }

  /**
   * Create a generic error with full customization
   */
  static createError(
    type: GameErrorType,
    message: string,
    options?: {
      context?: Record<string, any>;
      playerId?: string;
      gameId?: string;
      operation?: string;
    }
  ): GameError {
    return {
      type,
      message,
      ...(options?.context !== undefined && { context: options.context }),
      timestamp: new Date(),
      ...(options?.playerId !== undefined && { playerId: options.playerId }),
      ...(options?.gameId !== undefined && { gameId: options.gameId }),
      ...(options?.operation !== undefined && { operation: options.operation })
    };
  }
}

/**
 * Enhanced result type with additional debugging information
 */
export type EnhancedGameActionResult = GameActionResult & {
  // Additional debugging information for development
  debug?: {
    executionTime?: number;
    validationSteps?: string[];
    stateChanges?: string[];
  } | undefined;
};

/**
 * Utility functions for working with GameActionResult
 */
export class GameResultHelper {
  /**
   * Create a successful result
   */
  static success(
    gameState: import('./game-state.js').GameState,
    events: GameEvent[] = [],
    debug?: EnhancedGameActionResult['debug']
  ): EnhancedGameActionResult {
    return {
      success: true,
      gameState,
      events,
      debug
    };
  }

  /**
   * Create a failure result
   */
  static failure(
    error: GameError,
    gameState: import('./game-state.js').GameState,
    debug?: EnhancedGameActionResult['debug']
  ): EnhancedGameActionResult {
    return {
      success: false,
      error,
      gameState,
      debug
    };
  }

  /**
   * Check if a result is successful
   */
  static isSuccess(result: GameActionResult): result is Extract<GameActionResult, { success: true }> {
    return result.success;
  }

  /**
   * Check if a result is a failure
   */
  static isFailure(result: GameActionResult): result is Extract<GameActionResult, { success: false }> {
    return !result.success;
  }

  /**
   * Extract error from a failed result
   */
  static getError(result: GameActionResult): GameError | null {
    return GameResultHelper.isFailure(result) ? result.error : null;
  }

  /**
   * Extract events from a successful result
   */
  static getEvents(result: GameActionResult): GameEvent[] {
    return GameResultHelper.isSuccess(result) ? result.events : [];
  }
}