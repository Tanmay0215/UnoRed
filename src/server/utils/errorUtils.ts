// Error handling utilities and standardized error responses
import { ErrorResponse } from '../../shared/types/api';

export enum ErrorCodes {
  // Validation errors (400)
  INVALID_INPUT = 'INVALID_INPUT',
  MISSING_REQUIRED_FIELD = 'MISSING_REQUIRED_FIELD',
  INVALID_JSON = 'INVALID_JSON',
  REQUEST_TOO_LARGE = 'REQUEST_TOO_LARGE',
  INVALID_CONTENT_TYPE = 'INVALID_CONTENT_TYPE',
  
  // Authentication errors (401)
  UNAUTHORIZED = 'UNAUTHORIZED',
  INVALID_TOKEN = 'INVALID_TOKEN',
  TOKEN_EXPIRED = 'TOKEN_EXPIRED',
  
  // Authorization errors (403)
  FORBIDDEN = 'FORBIDDEN',
  INSUFFICIENT_PERMISSIONS = 'INSUFFICIENT_PERMISSIONS',
  
  // Not found errors (404)
  GAME_NOT_FOUND = 'GAME_NOT_FOUND',
  LOBBY_NOT_FOUND = 'LOBBY_NOT_FOUND',
  PLAYER_NOT_FOUND = 'PLAYER_NOT_FOUND',
  ROUTE_NOT_FOUND = 'ROUTE_NOT_FOUND',
  
  // Conflict errors (409)
  GAME_ALREADY_STARTED = 'GAME_ALREADY_STARTED',
  PLAYER_ALREADY_IN_GAME = 'PLAYER_ALREADY_IN_GAME',
  DUPLICATE_ACTION = 'DUPLICATE_ACTION',
  
  // Game state errors (422)
  GAME_FULL = 'GAME_FULL',
  GAME_NOT_ACTIVE = 'GAME_NOT_ACTIVE',
  INVALID_GAME_ACTION = 'INVALID_GAME_ACTION',
  NOT_PLAYER_TURN = 'NOT_PLAYER_TURN',
  PLAYER_NOT_IN_GAME = 'PLAYER_NOT_IN_GAME',
  INVALID_CARD_PLAY = 'INVALID_CARD_PLAY',
  CARD_NOT_IN_HAND = 'CARD_NOT_IN_HAND',
  
  // Lobby errors (422)
  LOBBY_FULL = 'LOBBY_FULL',
  LOBBY_EXPIRED = 'LOBBY_EXPIRED',
  NOT_LOBBY_HOST = 'NOT_LOBBY_HOST',
  LOBBY_NOT_READY = 'LOBBY_NOT_READY',
  
  // Rate limiting (429)
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  TOO_MANY_REQUESTS = 'TOO_MANY_REQUESTS',
  
  // System errors (500+)
  INTERNAL_SERVER_ERROR = 'INTERNAL_SERVER_ERROR',
  REDIS_ERROR = 'REDIS_ERROR',
  REDDIT_API_ERROR = 'REDDIT_API_ERROR',
  EXTERNAL_API_ERROR = 'EXTERNAL_API_ERROR',
  SERVICE_UNAVAILABLE = 'SERVICE_UNAVAILABLE',
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',
  DATABASE_ERROR = 'DATABASE_ERROR'
}

export class GameError extends Error {
  public readonly code: ErrorCodes;
  public readonly statusCode: number;
  public readonly details?: any;

  constructor(code: ErrorCodes, message: string, statusCode: number = 400, details?: any) {
    super(message);
    this.name = 'GameError';
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
  }
}

export function createErrorResponse(error: GameError | Error, path?: string): ErrorResponse {
  if (error instanceof GameError) {
    const response: ErrorResponse = {
      type: 'error',
      message: error.message,
      code: error.code,
      details: error.details,
      timestamp: new Date().toISOString()
    };
    
    if (path !== undefined) {
      response.path = path;
    }
    
    return response;
  }
  
  const response: ErrorResponse = {
    type: 'error',
    message: error.message || 'An unexpected error occurred',
    code: ErrorCodes.INTERNAL_SERVER_ERROR,
    timestamp: new Date().toISOString()
  };
  
  if (path !== undefined) {
    response.path = path;
  }
  
  return response;
}

export function handleAsyncError<T>(
  operation: () => Promise<T>,
  errorMessage: string,
  errorCode: ErrorCodes = ErrorCodes.INTERNAL_SERVER_ERROR
): Promise<T> {
  return operation().catch((error) => {
    console.error(`${errorMessage}:`, error);
    throw new GameError(errorCode, errorMessage, 500, error);
  });
}

// Helper function to get appropriate HTTP status code for error codes
export function getHttpStatusForErrorCode(errorCode: ErrorCodes): number {
  switch (errorCode) {
    // 400 Bad Request
    case ErrorCodes.INVALID_INPUT:
    case ErrorCodes.MISSING_REQUIRED_FIELD:
    case ErrorCodes.INVALID_JSON:
    case ErrorCodes.INVALID_CONTENT_TYPE:
      return 400;
    
    // 401 Unauthorized
    case ErrorCodes.UNAUTHORIZED:
    case ErrorCodes.INVALID_TOKEN:
    case ErrorCodes.TOKEN_EXPIRED:
      return 401;
    
    // 403 Forbidden
    case ErrorCodes.FORBIDDEN:
    case ErrorCodes.INSUFFICIENT_PERMISSIONS:
      return 403;
    
    // 404 Not Found
    case ErrorCodes.GAME_NOT_FOUND:
    case ErrorCodes.LOBBY_NOT_FOUND:
    case ErrorCodes.PLAYER_NOT_FOUND:
    case ErrorCodes.ROUTE_NOT_FOUND:
      return 404;
    
    // 408 Request Timeout
    case ErrorCodes.TIMEOUT_ERROR:
      return 408;
    
    // 409 Conflict
    case ErrorCodes.GAME_ALREADY_STARTED:
    case ErrorCodes.PLAYER_ALREADY_IN_GAME:
    case ErrorCodes.DUPLICATE_ACTION:
      return 409;
    
    // 413 Payload Too Large
    case ErrorCodes.REQUEST_TOO_LARGE:
      return 413;
    
    // 422 Unprocessable Entity
    case ErrorCodes.GAME_FULL:
    case ErrorCodes.GAME_NOT_ACTIVE:
    case ErrorCodes.INVALID_GAME_ACTION:
    case ErrorCodes.NOT_PLAYER_TURN:
    case ErrorCodes.PLAYER_NOT_IN_GAME:
    case ErrorCodes.INVALID_CARD_PLAY:
    case ErrorCodes.CARD_NOT_IN_HAND:
    case ErrorCodes.LOBBY_FULL:
    case ErrorCodes.LOBBY_EXPIRED:
    case ErrorCodes.NOT_LOBBY_HOST:
    case ErrorCodes.LOBBY_NOT_READY:
      return 422;
    
    // 429 Too Many Requests
    case ErrorCodes.RATE_LIMIT_EXCEEDED:
    case ErrorCodes.TOO_MANY_REQUESTS:
      return 429;
    
    // 502 Bad Gateway
    case ErrorCodes.REDDIT_API_ERROR:
    case ErrorCodes.EXTERNAL_API_ERROR:
      return 502;
    
    // 503 Service Unavailable
    case ErrorCodes.SERVICE_UNAVAILABLE:
    case ErrorCodes.REDIS_ERROR:
    case ErrorCodes.DATABASE_ERROR:
      return 503;
    
    // 500 Internal Server Error (default)
    case ErrorCodes.INTERNAL_SERVER_ERROR:
    default:
      return 500;
  }
}

// Enhanced error creation with automatic status code mapping
export function createGameError(
  code: ErrorCodes,
  message: string,
  details?: any
): GameError {
  const statusCode = getHttpStatusForErrorCode(code);
  return new GameError(code, message, statusCode, details);
}

// Validation helper with better error messages
export function validateType(
  value: any,
  expectedType: string,
  fieldName: string
): void {
  const actualType = typeof value;
  if (actualType !== expectedType) {
    throw createGameError(
      ErrorCodes.INVALID_INPUT,
      `${fieldName} must be of type ${expectedType}, got ${actualType}`
    );
  }
}

// Range validation helper
export function validateRange(
  value: number,
  min: number,
  max: number,
  fieldName: string
): void {
  if (value < min || value > max) {
    throw createGameError(
      ErrorCodes.INVALID_INPUT,
      `${fieldName} must be between ${min} and ${max}, got ${value}`
    );
  }
}

// Array validation helper
export function validateArray(
  value: any,
  fieldName: string,
  minLength?: number,
  maxLength?: number
): void {
  if (!Array.isArray(value)) {
    throw createGameError(
      ErrorCodes.INVALID_INPUT,
      `${fieldName} must be an array`
    );
  }
  
  if (minLength !== undefined && value.length < minLength) {
    throw createGameError(
      ErrorCodes.INVALID_INPUT,
      `${fieldName} must have at least ${minLength} items`
    );
  }
  
  if (maxLength !== undefined && value.length > maxLength) {
    throw createGameError(
      ErrorCodes.INVALID_INPUT,
      `${fieldName} must have at most ${maxLength} items`
    );
  }
}

// String validation helper
export function validateString(
  value: any,
  fieldName: string,
  minLength?: number,
  maxLength?: number,
  pattern?: RegExp
): void {
  if (typeof value !== 'string') {
    throw createGameError(
      ErrorCodes.INVALID_INPUT,
      `${fieldName} must be a string`
    );
  }
  
  if (minLength !== undefined && value.length < minLength) {
    throw createGameError(
      ErrorCodes.INVALID_INPUT,
      `${fieldName} must be at least ${minLength} characters long`
    );
  }
  
  if (maxLength !== undefined && value.length > maxLength) {
    throw createGameError(
      ErrorCodes.INVALID_INPUT,
      `${fieldName} must be at most ${maxLength} characters long`
    );
  }
  
  if (pattern && !pattern.test(value)) {
    throw createGameError(
      ErrorCodes.INVALID_INPUT,
      `${fieldName} format is invalid`
    );
  }
}

// Enum validation helper
export function validateEnum<T>(
  value: any,
  enumValues: T[],
  fieldName: string
): void {
  if (!enumValues.includes(value)) {
    throw createGameError(
      ErrorCodes.INVALID_INPUT,
      `${fieldName} must be one of: ${enumValues.join(', ')}`
    );
  }
}

export function validateRequired(value: any, fieldName: string): void {
  if (value === undefined || value === null || value === '') {
    throw new GameError(
      ErrorCodes.MISSING_REQUIRED_FIELD,
      `${fieldName} is required`,
      400
    );
  }
}

export function validateGameId(gameId: string): void {
  if (!gameId || typeof gameId !== 'string' || (!gameId.startsWith('game_') && !gameId.startsWith('lobby_'))) {
    throw new GameError(
      ErrorCodes.INVALID_INPUT,
      'Invalid game ID format',
      400
    );
  }
}

export function validateLobbyId(lobbyId: string): void {
  if (!lobbyId || typeof lobbyId !== 'string' || !lobbyId.startsWith('lobby_')) {
    throw new GameError(
      ErrorCodes.INVALID_INPUT,
      'Invalid lobby ID format',
      400
    );
  }
}
