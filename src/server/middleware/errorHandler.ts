// Express error handling middleware
import { Request, Response, NextFunction } from 'express';
import { GameError, createErrorResponse, ErrorCodes } from '../utils/errorUtils';

export function errorHandler(
  error: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Log error details for debugging
  console.error('API Error:', {
    message: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    body: req.body,
    params: req.params,
    query: req.query,
    timestamp: new Date().toISOString()
  });

  const requestPath = `${req.method} ${req.path}`;

  // Handle GameError instances with proper status codes
  if (error instanceof GameError) {
    res.status(error.statusCode).json(createErrorResponse(error, requestPath));
    return;
  }

  // Handle validation errors
  if (error.name === 'ValidationError') {
    const gameError = new GameError(
      ErrorCodes.INVALID_INPUT,
      error.message,
      400
    );
    res.status(400).json(createErrorResponse(gameError, requestPath));
    return;
  }

  // Handle JSON parsing errors
  if (error instanceof SyntaxError && 'body' in error) {
    const gameError = new GameError(
      ErrorCodes.INVALID_JSON,
      'Invalid JSON in request body',
      400
    );
    res.status(400).json(createErrorResponse(gameError, requestPath));
    return;
  }

  // Handle Redis connection errors
  if (error.message?.includes('Redis') || error.message?.includes('ECONNREFUSED')) {
    const gameError = new GameError(
      ErrorCodes.REDIS_ERROR,
      'Database connection error',
      503
    );
    res.status(503).json(createErrorResponse(gameError, requestPath));
    return;
  }

  // Handle Reddit API errors
  if (error.message?.includes('Reddit') || error.message?.includes('reddit')) {
    const gameError = new GameError(
      ErrorCodes.REDDIT_API_ERROR,
      'Reddit API error',
      502
    );
    res.status(502).json(createErrorResponse(gameError, requestPath));
    return;
  }

  // Handle timeout errors
  if (error.message?.includes('timeout') || error.message?.includes('ETIMEDOUT')) {
    const gameError = new GameError(
      ErrorCodes.TIMEOUT_ERROR,
      'Request timeout',
      408
    );
    res.status(408).json(createErrorResponse(gameError, requestPath));
    return;
  }

  // Handle external API errors
  if (error.message?.includes('fetch') || error.message?.includes('network')) {
    const gameError = new GameError(
      ErrorCodes.EXTERNAL_API_ERROR,
      'External service unavailable',
      503
    );
    res.status(503).json(createErrorResponse(gameError, requestPath));
    return;
  }

  // Default to 500 server error for unhandled errors
  const gameError = new GameError(
    ErrorCodes.INTERNAL_SERVER_ERROR,
    'An unexpected error occurred',
    500
  );
  res.status(500).json(createErrorResponse(gameError, requestPath));
}

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

// Middleware to handle 404 errors for undefined routes
export function notFoundHandler(req: Request, res: Response, _next: NextFunction): void {
  const requestPath = `${req.method} ${req.path}`;
  const gameError = new GameError(
    ErrorCodes.ROUTE_NOT_FOUND,
    `Route ${requestPath} not found`,
    404
  );
  res.status(404).json(createErrorResponse(gameError, requestPath));
}

// Middleware to set security headers
export function securityHeaders(_req: Request, res: Response, next: NextFunction): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
}
