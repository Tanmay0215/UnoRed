import express from 'express';
import {
  InitResponse,
  IncrementResponse,
  DecrementResponse,
  UserProfileResponse,
  ErrorResponse,
  GetAvailableGamesResponse,
  CreateGameResponse,
  JoinGameResponse,
  GameLobby,
  GameStateResponse,
  Card,
  UnoGameState,
  PlayCardResponse,
  DrawCardResponse,
  CallUnoResponse,
} from '../shared/types/api';
import { redis, reddit, createServer, context, getServerPort } from '@devvit/web/server';
import { createUnoGamePost } from './core/post';
import {
  asyncHandler,
  errorHandler,
  notFoundHandler,
  securityHeaders,
  validateCreateGameRequest,
  validateGameIdParam,
  validatePlayCardRequest,
  validateJsonContentType,
  validateRequestSize,
  validatePaginationQuery,
} from './middleware';
import { GameError, ErrorCodes } from './utils/errorUtils';
import { ServiceFactory } from './services/ServiceFactory';
import { LobbySettings } from '../shared/types/lobby';

const app = express();

// Security headers middleware
app.use(securityHeaders);

// Request size validation middleware
app.use(validateRequestSize(1024 * 1024)); // 1MB limit

// Content-Type validation for POST/PUT/PATCH requests
app.use(validateJsonContentType);

// Middleware for JSON body parsing with error handling
app.use(
  express.json({
    limit: '1mb',
    strict: true,
    type: 'application/json',
  })
);

// Middleware for URL-encoded body parsing
app.use(
  express.urlencoded({
    extended: true,
    limit: '1mb',
  })
);

// Middleware for plain text body parsing
app.use(express.text({ limit: '1mb' }));

const router = express.Router();

// Initialize service factory
const serviceFactory = new ServiceFactory(redis, reddit);

// Background maintenance system
let maintenanceInterval: NodeJS.Timeout | null = null;

const startBackgroundMaintenance = () => {
  // Run maintenance check every 30 minutes
  maintenanceInterval = setInterval(async () => {
    try {
      const cleanupManager = serviceFactory.getCleanupManager();
      
      // Check if maintenance should be run (every 6 hours by default)
      const shouldRun = await cleanupManager.shouldRunMaintenance(6);
      
      if (shouldRun) {
        console.log('Running scheduled maintenance...');
        const result = await cleanupManager.performScheduledMaintenance();
        console.log('Scheduled maintenance completed:', result);
      }
    } catch (error) {
      console.error('Error during background maintenance:', error);
    }
  }, 30 * 60 * 1000); // 30 minutes
};

const stopBackgroundMaintenance = () => {
  if (maintenanceInterval) {
    clearInterval(maintenanceInterval);
    maintenanceInterval = null;
  }
};

// Start background maintenance
startBackgroundMaintenance();

router.get<{ postId: string }, InitResponse | ErrorResponse>(
  '/api/init',
  asyncHandler(async (_req, res): Promise<void> => {
    const { postId } = context;

    if (!postId) {
      throw new GameError(
        ErrorCodes.MISSING_REQUIRED_FIELD,
        'postId is required but missing from context',
        400
      );
    }

    const [count, username] = await Promise.all([redis.get('count'), reddit.getCurrentUsername()]);

    res.json({
      type: 'init',
      postId: postId,
      count: count ? parseInt(count) : 0,
      username: username ?? 'anonymous',
    });
  })
);

router.post<{ postId: string }, IncrementResponse | ErrorResponse, unknown>(
  '/api/increment',
  asyncHandler(async (_req, res): Promise<void> => {
    const { postId } = context;
    if (!postId) {
      throw new GameError(ErrorCodes.MISSING_REQUIRED_FIELD, 'postId is required', 400);
    }

    res.json({
      count: await redis.incrBy('count', 1),
      postId,
      type: 'increment',
    });
  })
);

router.post<{ postId: string }, DecrementResponse | ErrorResponse, unknown>(
  '/api/decrement',
  asyncHandler(async (_req, res): Promise<void> => {
    const { postId } = context;
    if (!postId) {
      throw new GameError(ErrorCodes.MISSING_REQUIRED_FIELD, 'postId is required', 400);
    }

    res.json({
      count: await redis.incrBy('count', -1),
      postId,
      type: 'decrement',
    });
  })
);

router.get<{}, UserProfileResponse | ErrorResponse>(
  '/api/user/profile',
  asyncHandler(async (_req, res): Promise<void> => {
    // Get current Reddit user information
    const username = await reddit.getCurrentUsername();

    if (!username) {
      throw new GameError(ErrorCodes.UNAUTHORIZED, 'User not authenticated', 401);
    }

    // Generate a consistent user ID based on username
    // In a real implementation, this would come from Reddit's user context
    const userId = `user_${Buffer.from(username).toString('base64').slice(0, 8)}`;

    // Generate a default avatar URL (Reddit's default avatar pattern)
    const avatarIndex = Math.abs(username.split('').reduce((a, b) => a + b.charCodeAt(0), 0)) % 20;
    const defaultAvatar = `https://www.redditstatic.com/avatars/defaults/v2/avatar_default_${avatarIndex}.png`;

    // Return user profile response
    res.json({
      type: 'user_profile',
      user: {
        id: userId,
        username: username,
        avatar: defaultAvatar,
      },
    });
  })
);

// Game lobby management endpoints

router.get<{}, GetAvailableGamesResponse | ErrorResponse>(
  '/api/games/available',
  validatePaginationQuery,
  asyncHandler(async (_req, res): Promise<void> => {
    const { subredditName } = context;

    if (!subredditName) {
      throw new GameError(ErrorCodes.INVALID_INPUT, 'Subreddit context is required', 400);
    }

    const lobbyManager = serviceFactory.getLobbyManager();
    const lobbies = await lobbyManager.getAvailableLobbies(subredditName);

    // Transform lobbies to GameLobby format for API response
    const games: GameLobby[] = lobbies.map((lobby) => {
      // Get user info for players
      const players = lobby.players.map((username) => {
        const userId = `user_${Buffer.from(username).toString('base64').slice(0, 8)}`;
        const avatarIndex =
          Math.abs(username.split('').reduce((a, b) => a + b.charCodeAt(0), 0)) % 20;
        const defaultAvatar = `https://www.redditstatic.com/avatars/defaults/v2/avatar_default_${avatarIndex}.png`;

        return {
          id: userId,
          username: username,
          avatar: defaultAvatar,
          cardCount: 0, // Not applicable for lobby
          hasCalledUno: false,
          isActive: true,
        };
      });

      return {
        id: lobby.id,
        hostId: `user_${Buffer.from(lobby.creatorUsername).toString('base64').slice(0, 8)}`,
        hostUsername: lobby.creatorUsername,
        players: players,
        settings: {
          maxPlayers: lobby.settings.maxPlayers,
          isPrivate: lobby.settings.isPrivate,
          allowSpectators: lobby.settings.allowSpectators,
        },
        status: lobby.status === 'open' ? 'waiting' : lobby.status === 'full' ? 'full' : 'starting',
        createdAt: lobby.createdAt.toISOString(),
      };
    });

    res.json({
      type: 'available_games',
      games: games,
    });
  })
);

router.post<
  {},
  CreateGameResponse | ErrorResponse,
  { maxPlayers?: number; isPrivate?: boolean; allowSpectators?: boolean; turnTimeLimit?: number }
>(
  '/api/games/create',
  validateCreateGameRequest,
  asyncHandler(async (req, res): Promise<void> => {
    const { subredditName } = context;
    const username = await reddit.getCurrentUsername();

    if (!subredditName) {
      throw new GameError(ErrorCodes.INVALID_INPUT, 'Subreddit context is required', 400);
    }

    if (!username) {
      throw new GameError(ErrorCodes.UNAUTHORIZED, 'User not authenticated', 401);
    }

    // Set default lobby settings
    const settings: LobbySettings = {
      maxPlayers: req.body.maxPlayers || 4,
      isPrivate: req.body.isPrivate || false,
      allowSpectators: req.body.allowSpectators || true,
      turnTimeLimit: req.body.turnTimeLimit || 60,
    };

    const lobbyManager = serviceFactory.getLobbyManager();
    const lobby = await lobbyManager.createLobby(subredditName, username, settings);

    // Transform lobby to GameLobby format for API response
    const userId = `user_${Buffer.from(username).toString('base64').slice(0, 8)}`;
    const avatarIndex = Math.abs(username.split('').reduce((a, b) => a + b.charCodeAt(0), 0)) % 20;
    const defaultAvatar = `https://www.redditstatic.com/avatars/defaults/v2/avatar_default_${avatarIndex}.png`;

    const players = lobby.players.map((playerUsername) => ({
      id: `user_${Buffer.from(playerUsername).toString('base64').slice(0, 8)}`,
      username: playerUsername,
      avatar: defaultAvatar,
      cardCount: 0,
      hasCalledUno: false,
      isActive: true,
    }));

    const game: GameLobby = {
      id: lobby.id,
      hostId: userId,
      hostUsername: username,
      players: players,
      settings: {
        maxPlayers: lobby.settings.maxPlayers,
        isPrivate: lobby.settings.isPrivate,
        allowSpectators: lobby.settings.allowSpectators,
      },
      status: 'waiting',
      createdAt: lobby.createdAt.toISOString(),
    };

    res.status(201).json({
      type: 'game_created',
      gameId: lobby.id,
      game: game,
    });
  })
);

router.post<{ gameId: string }, JoinGameResponse | ErrorResponse>(
  '/api/games/:gameId/join',
  validateGameIdParam,
  asyncHandler(async (req, res): Promise<void> => {
    const { gameId } = req.params;

    if (!gameId) {
      throw new GameError(ErrorCodes.INVALID_INPUT, 'Game ID is required', 400);
    }
    const username = await reddit.getCurrentUsername();

    if (!username) {
      throw new GameError(ErrorCodes.UNAUTHORIZED, 'User not authenticated', 401);
    }

    const lobbyManager = serviceFactory.getLobbyManager();
    await lobbyManager.addPlayerToLobby(gameId, username);

    // Get updated lobby state
    const lobby = await lobbyManager.getLobby(gameId);
    if (!lobby) {
      throw new GameError(ErrorCodes.LOBBY_NOT_FOUND, 'Lobby not found after join');
    }

    // Create a basic game state for the response
    const userId = `user_${Buffer.from(username).toString('base64').slice(0, 8)}`;
    const players = lobby.players.map((playerUsername) => {
      const playerId = `user_${Buffer.from(playerUsername).toString('base64').slice(0, 8)}`;
      const avatarIndex =
        Math.abs(playerUsername.split('').reduce((a, b) => a + b.charCodeAt(0), 0)) % 20;
      const defaultAvatar = `https://www.redditstatic.com/avatars/defaults/v2/avatar_default_${avatarIndex}.png`;

      return {
        id: playerId,
        username: playerUsername,
        avatar: defaultAvatar,
        cardCount: 0,
        hasCalledUno: false,
        isActive: true,
      };
    });

    const gameState = {
      id: gameId,
      players: players,
      currentPlayerIndex: 0,
      direction: 'clockwise' as const,
      discardPile: [],
      drawPileCount: 108,
      currentColor: 'red' as const,
      gamePhase: 'lobby' as const,
    };

    res.json({
      type: 'game_joined',
      gameId: gameId,
      playerId: userId,
      gameState: gameState,
    });
  })
);

router.post<{ gameId: string }, { type: 'game_left'; success: boolean } | ErrorResponse>(
  '/api/games/:gameId/leave',
  validateGameIdParam,
  asyncHandler(async (req, res): Promise<void> => {
    const { gameId } = req.params;

    if (!gameId) {
      throw new GameError(ErrorCodes.INVALID_INPUT, 'Game ID is required', 400);
    }
    const username = await reddit.getCurrentUsername();

    if (!username) {
      throw new GameError(ErrorCodes.UNAUTHORIZED, 'User not authenticated', 401);
    }

    const lobbyManager = serviceFactory.getLobbyManager();
    await lobbyManager.removePlayerFromLobby(gameId, username);

    res.json({
      type: 'game_left',
      success: true,
    });
  })
);

// Game state management endpoints

router.get<{ gameId: string }, GameStateResponse | ErrorResponse>(
  '/api/games/:gameId/state',
  validateGameIdParam,
  asyncHandler(async (req, res): Promise<void> => {
    const { gameId } = req.params;

    if (!gameId) {
      throw new GameError(ErrorCodes.INVALID_INPUT, 'Game ID is required', 400);
    }

    const username = await reddit.getCurrentUsername();

    if (!username) {
      throw new GameError(ErrorCodes.UNAUTHORIZED, 'User not authenticated', 401);
    }

    const gameManager = serviceFactory.getGameManager();
    const gameState = await gameManager.getGameState(gameId);

    // Get player's hand if they are in the game
    let playerHand: Card[] | undefined;
    const playerId = `user_${Buffer.from(username).toString('base64').slice(0, 8)}`;
    const isPlayerInGame = gameState.players.some((p) => p.id === playerId);

    if (isPlayerInGame) {
      try {
        playerHand = await gameManager.getPlayerHand(gameId, playerId);
      } catch (error) {
        // Player hand might not exist yet if game hasn't started
        console.warn(`Could not retrieve player hand for ${playerId} in game ${gameId}:`, error);
        playerHand = [];
      }
    }

    res.json({
      type: 'game_state',
      gameState,
      playerHand,
    });
  })
);

router.post<{ gameId: string }, { type: 'game_started'; gameState: UnoGameState } | ErrorResponse>(
  '/api/games/:gameId/start',
  validateGameIdParam,
  asyncHandler(async (req, res): Promise<void> => {
    const { gameId } = req.params;

    if (!gameId) {
      throw new GameError(ErrorCodes.INVALID_INPUT, 'Game ID is required', 400);
    }

    const username = await reddit.getCurrentUsername();

    if (!username) {
      throw new GameError(ErrorCodes.UNAUTHORIZED, 'User not authenticated', 401);
    }

    // Check if user is the host by looking up the lobby
    const lobbyManager = serviceFactory.getLobbyManager();
    const lobby = await lobbyManager.getLobby(gameId);

    if (!lobby) {
      throw new GameError(ErrorCodes.LOBBY_NOT_FOUND, 'Lobby not found', 404);
    }

    if (lobby.creatorUsername !== username) {
      throw new GameError(ErrorCodes.UNAUTHORIZED, 'Only the host can start the game', 403);
    }

    if (lobby.players.length < 2) {
      throw new GameError(
        ErrorCodes.INVALID_INPUT,
        'At least 2 players are required to start the game',
        400
      );
    }

    // Start the game by converting lobby to active game session
    const actualGameId = await lobbyManager.startGameFromLobby(gameId);

    // Create the game session from the lobby
    const gameManager = serviceFactory.getGameManager();
    await gameManager.startGameFromLobby(actualGameId, lobby);

    // Get the updated game state
    const gameState = await gameManager.getGameState(actualGameId);

    res.json({
      type: 'game_started',
      gameState,
    });
  })
);

// Game action endpoints

router.post<
  { gameId: string },
  PlayCardResponse | ErrorResponse,
  { cardId: string; chosenColor?: string }
>(
  '/api/games/:gameId/play-card',
  validateGameIdParam,
  validatePlayCardRequest,
  asyncHandler(async (req, res): Promise<void> => {
    try {
      const { gameId } = req.params;
      const { cardId, chosenColor } = req.body;

      if (!gameId) {
        throw new GameError(ErrorCodes.INVALID_INPUT, 'Game ID is required', 400);
      }

      const username = await reddit.getCurrentUsername();

      if (!username) {
        throw new GameError(ErrorCodes.UNAUTHORIZED, 'User not authenticated', 401);
      }

      const gameManager = serviceFactory.getGameManager();

      // Create game action for playing a card
      const action = {
        type: 'play_card' as const,
        playerId: username,
        cardId,
        chosenColor,
        timestamp: Date.now(),
      };

      // Process the action through the game manager
      const updatedGameState = await gameManager.processAction(gameId, username, action);

      // Get the player's updated hand
      const playerId = `user_${Buffer.from(username).toString('base64').slice(0, 8)}`;
      const playerHand = await gameManager.getPlayerHand(gameId, playerId);

      res.json({
        type: 'card_played',
        success: true,
        gameState: updatedGameState,
        playerHand,
      });
    } catch (error) {
      if (error instanceof GameError) {
        res.status(error.statusCode).json({
          type: 'card_played',
          success: false,
          gameState: await serviceFactory.getGameManager().getGameState(req.params.gameId!),
          playerHand: [],
          error: error.message,
        });
        return;
      }

      console.error('Play card endpoint error:', error);
      res.status(500).json({
        type: 'card_played',
        success: false,
        gameState: await serviceFactory.getGameManager().getGameState(req.params.gameId!),
        playerHand: [],
        error: 'Failed to play card',
      });
    }
  })
);

router.post<{ gameId: string }, DrawCardResponse | ErrorResponse>(
  '/api/games/:gameId/draw-card',
  validateGameIdParam,
  asyncHandler(async (req, res): Promise<void> => {
    try {
      const { gameId } = req.params;

      if (!gameId) {
        throw new GameError(ErrorCodes.INVALID_INPUT, 'Game ID is required', 400);
      }

      const username = await reddit.getCurrentUsername();

      if (!username) {
        throw new GameError(ErrorCodes.UNAUTHORIZED, 'User not authenticated', 401);
      }

      const gameManager = serviceFactory.getGameManager();

      // Create game action for drawing a card
      const action = {
        type: 'draw_card' as const,
        playerId: username,
        timestamp: Date.now(),
      };

      // Process the action through the game manager
      const updatedGameState = await gameManager.processAction(gameId, username, action);

      // Get the player's updated hand
      const playerId = `user_${Buffer.from(username).toString('base64').slice(0, 8)}`;
      const playerHand = await gameManager.getPlayerHand(gameId, playerId);

      // For now, return empty drawn cards array since game engine integration is pending
      const drawnCards: Card[] = [];

      res.json({
        type: 'card_drawn',
        success: true,
        gameState: updatedGameState,
        playerHand,
        drawnCards,
      });
    } catch (error) {
      if (error instanceof GameError) {
        res.status(error.statusCode).json({
          type: 'card_drawn',
          success: false,
          gameState: await serviceFactory.getGameManager().getGameState(req.params.gameId!),
          playerHand: [],
          drawnCards: [],
          error: error.message,
        });
        return;
      }

      console.error('Draw card endpoint error:', error);
      res.status(500).json({
        type: 'card_drawn',
        success: false,
        gameState: await serviceFactory.getGameManager().getGameState(req.params.gameId!),
        playerHand: [],
        drawnCards: [],
        error: 'Failed to draw card',
      });
    }
  })
);

router.post<{ gameId: string }, CallUnoResponse | ErrorResponse>(
  '/api/games/:gameId/call-uno',
  validateGameIdParam,
  asyncHandler(async (req, res): Promise<void> => {
    try {
      const { gameId } = req.params;

      if (!gameId) {
        throw new GameError(ErrorCodes.INVALID_INPUT, 'Game ID is required', 400);
      }

      const username = await reddit.getCurrentUsername();

      if (!username) {
        throw new GameError(ErrorCodes.UNAUTHORIZED, 'User not authenticated', 401);
      }

      const gameManager = serviceFactory.getGameManager();

      // Create game action for calling UNO
      const action = {
        type: 'call_uno' as const,
        playerId: username,
        timestamp: Date.now(),
      };

      // Process the action through the game manager
      const updatedGameState = await gameManager.processAction(gameId, username, action);

      res.json({
        type: 'uno_called',
        success: true,
        gameState: updatedGameState,
      });
    } catch (error) {
      if (error instanceof GameError) {
        res.status(error.statusCode).json({
          type: 'uno_called',
          success: false,
          gameState: await serviceFactory.getGameManager().getGameState(req.params.gameId!),
          error: error.message,
        });
        return;
      }

      console.error('Call UNO endpoint error:', error);
      res.status(500).json({
        type: 'uno_called',
        success: false,
        gameState: await serviceFactory.getGameManager().getGameState(req.params.gameId!),
        error: 'Failed to call UNO',
      });
    }
  })
);

router.post(
  '/internal/on-app-install',
  asyncHandler(async (_req, res): Promise<void> => {
    const username = await reddit.getCurrentUsername();
    const post = await createUnoGamePost(username || undefined);

    res.json({
      status: 'success',
      message: `UNO Game post created in subreddit ${context.subredditName} with id ${post.id}`,
    });
  })
);

router.post(
  '/internal/menu/post-create',
  asyncHandler(async (_req, res): Promise<void> => {
    const username = await reddit.getCurrentUsername();
    const post = await createUnoGamePost(username || undefined);

    res.json({
      navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
    });
  })
);

// Cleanup and maintenance endpoints

router.post<{}, { type: 'cleanup_completed'; result: any } | ErrorResponse>(
  '/api/admin/cleanup/run',
  asyncHandler(async (_req, res): Promise<void> => {
    const username = await reddit.getCurrentUsername();

    if (!username) {
      throw new GameError(ErrorCodes.UNAUTHORIZED, 'User not authenticated', 401);
    }

    // TODO: Add moderator permission check
    // For now, allow any authenticated user to run cleanup

    const cleanupManager = serviceFactory.getCleanupManager();
    const result = await cleanupManager.performScheduledMaintenance();

    res.json({
      type: 'cleanup_completed',
      result,
    });
  })
);

router.get<{}, { type: 'cleanup_stats'; stats: any } | ErrorResponse>(
  '/api/admin/cleanup/stats',
  asyncHandler(async (_req, res): Promise<void> => {
    const username = await reddit.getCurrentUsername();

    if (!username) {
      throw new GameError(ErrorCodes.UNAUTHORIZED, 'User not authenticated', 401);
    }

    const cleanupManager = serviceFactory.getCleanupManager();
    const stats = await cleanupManager.getCleanupStats();

    res.json({
      type: 'cleanup_stats',
      stats,
    });
  })
);

router.post<
  {},
  { type: 'cleanup_queued'; success: boolean } | ErrorResponse,
  { itemId: string; itemType: 'game' | 'lobby' | 'session' }
>(
  '/api/admin/cleanup/queue',
  asyncHandler(async (req, res): Promise<void> => {
    const { itemId, itemType } = req.body;
    const username = await reddit.getCurrentUsername();

    if (!username) {
      throw new GameError(ErrorCodes.UNAUTHORIZED, 'User not authenticated', 401);
    }

    if (!itemId || !itemType) {
      throw new GameError(ErrorCodes.INVALID_INPUT, 'itemId and itemType are required', 400);
    }

    if (!['game', 'lobby', 'session'].includes(itemType)) {
      throw new GameError(ErrorCodes.INVALID_INPUT, 'itemType must be game, lobby, or session', 400);
    }

    const cleanupManager = serviceFactory.getCleanupManager();
    await cleanupManager.addToCleanupQueue(itemId, itemType);

    res.json({
      type: 'cleanup_queued',
      success: true,
    });
  })
);

// Use router middleware
app.use(router);

// 404 handler for undefined routes
app.use(notFoundHandler);

// Global error handling middleware (must be last)
app.use(errorHandler);

// Get port from environment variable with fallback
const port = getServerPort();

const server = createServer(app);
server.on('error', (err) => console.error(`server error; ${err.stack}`));
server.listen(port);
