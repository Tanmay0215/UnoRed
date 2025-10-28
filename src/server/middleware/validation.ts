// Request validation middleware
import { Request, Response, NextFunction } from 'express';
import {
  GameError,
  ErrorCodes,
  validateRequired,
  validateGameId,
  validateLobbyId,
} from '../utils/errorUtils';

// Content-Type validation middleware
export function validateJsonContentType(req: Request, _res: Response, next: NextFunction): void {
  if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
    const contentType = req.get('Content-Type');
    if (!contentType || !contentType.includes('application/json')) {
      const error = new GameError(
        ErrorCodes.INVALID_INPUT,
        'Content-Type must be application/json',
        400
      );
      next(error);
      return;
    }
  }
  next();
}

// Request size validation middleware
export function validateRequestSize(maxSize: number = 1024 * 1024) {
  // Default 1MB
  return (req: Request, _res: Response, next: NextFunction): void => {
    const contentLength = req.get('Content-Length');
    if (contentLength && parseInt(contentLength) > maxSize) {
      const error = new GameError(
        ErrorCodes.INVALID_INPUT,
        `Request body too large. Maximum size is ${maxSize} bytes`,
        413
      );
      next(error);
      return;
    }
    next();
  };
}

// Game creation validation
export function validateCreateGameRequest(req: Request, _res: Response, next: NextFunction): void {
  try {
    const { maxPlayers, isPrivate, allowSpectators, turnTimeLimit } = req.body;

    // Validate maxPlayers
    if (maxPlayers !== undefined) {
      if (
        typeof maxPlayers !== 'number' ||
        !Number.isInteger(maxPlayers) ||
        maxPlayers < 2 ||
        maxPlayers > 8
      ) {
        throw new GameError(
          ErrorCodes.INVALID_INPUT,
          'maxPlayers must be an integer between 2 and 8'
        );
      }
    }

    // Validate isPrivate
    if (isPrivate !== undefined && typeof isPrivate !== 'boolean') {
      throw new GameError(ErrorCodes.INVALID_INPUT, 'isPrivate must be a boolean');
    }

    // Validate allowSpectators
    if (allowSpectators !== undefined && typeof allowSpectators !== 'boolean') {
      throw new GameError(ErrorCodes.INVALID_INPUT, 'allowSpectators must be a boolean');
    }

    // Validate turnTimeLimit
    if (turnTimeLimit !== undefined) {
      if (
        typeof turnTimeLimit !== 'number' ||
        !Number.isInteger(turnTimeLimit) ||
        turnTimeLimit < 10 ||
        turnTimeLimit > 300
      ) {
        throw new GameError(
          ErrorCodes.INVALID_INPUT,
          'turnTimeLimit must be an integer between 10 and 300 seconds'
        );
      }
    }

    next();
  } catch (error) {
    next(error);
  }
}

// Game ID parameter validation
export function validateGameIdParam(req: Request, _res: Response, next: NextFunction): void {
  try {
    const { gameId } = req.params;
    validateRequired(gameId, 'gameId');
    validateGameId(gameId!); // Use non-null assertion since validateRequired ensures it's defined
    next();
  } catch (error) {
    next(error);
  }
}

// Lobby ID parameter validation
export function validateLobbyIdParam(req: Request, _res: Response, next: NextFunction): void {
  try {
    const { lobbyId } = req.params;
    validateRequired(lobbyId, 'lobbyId');
    validateLobbyId(lobbyId!); // Use non-null assertion since validateRequired ensures it's defined
    next();
  } catch (error) {
    next(error);
  }
}

// Play card request validation
export function validatePlayCardRequest(req: Request, _res: Response, next: NextFunction): void {
  try {
    const { cardId, chosenColor } = req.body;

    // Validate cardId
    validateRequired(cardId, 'cardId');

    if (typeof cardId !== 'string' || cardId.trim().length === 0) {
      throw new GameError(ErrorCodes.INVALID_INPUT, 'cardId must be a non-empty string');
    }

    // Validate card ID format (should match expected pattern)
    if (!/^card_[a-zA-Z0-9_]+$/.test(cardId)) {
      throw new GameError(
        ErrorCodes.INVALID_INPUT,
        'cardId must follow the format: card_[identifier]'
      );
    }

    // Validate chosenColor (optional, only for wild cards)
    if (chosenColor !== undefined) {
      const validColors = ['red', 'blue', 'green', 'yellow'];
      if (typeof chosenColor !== 'string' || !validColors.includes(chosenColor)) {
        throw new GameError(
          ErrorCodes.INVALID_INPUT,
          'chosenColor must be one of: red, blue, green, yellow'
        );
      }
    }

    next();
  } catch (error) {
    next(error);
  }
}

// Username parameter validation
export function validateUsernameParam(req: Request, _res: Response, next: NextFunction): void {
  try {
    const { username } = req.params;
    validateRequired(username, 'username');

    if (typeof username! !== 'string' || username!.length < 1 || username!.length > 50) {
      throw new GameError(
        ErrorCodes.INVALID_INPUT,
        'username must be a string between 1 and 50 characters'
      );
    }

    // Validate username format (Reddit usernames can contain letters, numbers, underscores, and hyphens)
    if (!/^[a-zA-Z0-9_-]+$/.test(username!)) {
      throw new GameError(ErrorCodes.INVALID_INPUT, 'username contains invalid characters');
    }

    next();
  } catch (error) {
    next(error);
  }
}

// Query parameter validation for pagination
export function validatePaginationQuery(req: Request, _res: Response, next: NextFunction): void {
  try {
    const { page, limit } = req.query;

    if (page !== undefined) {
      const pageNum = parseInt(page as string);
      if (isNaN(pageNum) || pageNum < 1) {
        throw new GameError(ErrorCodes.INVALID_INPUT, 'page must be a positive integer');
      }
      req.query.page = pageNum.toString();
    }

    if (limit !== undefined) {
      const limitNum = parseInt(limit as string);
      if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
        throw new GameError(ErrorCodes.INVALID_INPUT, 'limit must be an integer between 1 and 100');
      }
      req.query.limit = limitNum.toString();
    }

    next();
  } catch (error) {
    next(error);
  }
}

// Validate subreddit context exists
export function validateSubredditContext(req: Request, _res: Response, next: NextFunction): void {
  try {
    // This would typically come from Devvit context
    const subredditName = (req as any).context?.subredditName;

    if (!subredditName) {
      throw new GameError(ErrorCodes.INVALID_INPUT, 'Subreddit context is required', 400);
    }

    next();
  } catch (error) {
    next(error);
  }
}

// Validate authentication (Reddit user context)
export function validateAuthentication(req: Request, _res: Response, next: NextFunction): void {
  try {
    // This would typically come from Devvit context or be set by auth middleware
    const username = (req as any).user?.username;

    if (!username) {
      throw new GameError(ErrorCodes.UNAUTHORIZED, 'User authentication required', 401);
    }

    next();
  } catch (error) {
    next(error);
  }
}

// Generic body validation helper
export function validateRequestBody<T>(
  schema: (body: any) => T,
  errorMessage: string = 'Invalid request body'
) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      req.body = schema(req.body);
      next();
    } catch (error) {
      const gameError = new GameError(
        ErrorCodes.INVALID_INPUT,
        `${errorMessage}: ${error instanceof Error ? error.message : 'Unknown validation error'}`,
        400
      );
      next(gameError);
    }
  };
}
