// Game management service implementation
import { GameManager, NotificationManager, CleanupManager } from './interfaces';
import { GameSession, LobbySettings } from '../../shared/types/lobby';
import { GameAction, GameResult, EndGameReason, GameEvent } from '../../shared/types/game';
import { UnoGameState } from '../../shared/types/api';
import { RedisKeys, serializeGameSession, deserializeGameSession, deserializeLobby } from '../models/RedisModels';
import { generateGameId, transformGameSessionToState, validatePlayerInGame, isPlayerTurn } from '../utils/gameUtils';
import { GameError, ErrorCodes } from '../utils/errorUtils';
import { GameEngineAdapter } from './interfaces';

export class GameManagerService implements GameManager {
  constructor(
    private redis: any,
    private notificationManager?: NotificationManager,
    private cleanupManager?: CleanupManager,
    private gameEngineAdapter?: GameEngineAdapter
  ) { }

  async createGame(subredditName: string, creatorUsername: string, settings: LobbySettings): Promise<GameSession> {
    const gameId = generateGameId();
    const now = new Date();

    const gameSession: GameSession = {
      id: gameId,
      subredditName,
      players: [creatorUsername],
      currentPlayer: creatorUsername,
      gameEngineState: {}, // Will be initialized when game starts
      status: 'waiting',
      createdAt: now,
      updatedAt: now,
      settings,
      events: []
    };

    const serializedGame = serializeGameSession(gameSession);
    await this.redis.hmset(RedisKeys.game(gameId), serializedGame);
    // Use hmset to add game to active games hash instead of sadd to set
    await this.redis.hmset(RedisKeys.activeGames(), { [gameId]: '1' });

    return gameSession;
  }

  async joinGame(gameId: string, username: string): Promise<UnoGameState> {
    const gameData = await this.redis.hgetall(RedisKeys.game(gameId));
    if (!gameData || !gameData.id) {
      throw new GameError(ErrorCodes.GAME_NOT_FOUND, 'Game not found');
    }

    const gameSession = deserializeGameSession(gameData);

    if (gameSession.status !== 'waiting') {
      throw new GameError(ErrorCodes.GAME_ALREADY_STARTED, 'Game has already started');
    }

    if (gameSession.players.length >= gameSession.settings.maxPlayers) {
      throw new GameError(ErrorCodes.GAME_FULL, 'Game is full');
    }

    if (!gameSession.players.includes(username)) {
      gameSession.players.push(username);
      gameSession.updatedAt = new Date();

      // Record player join event
      const joinEvent: GameEvent = {
        type: 'player_joined',
        playerId: username,
        timestamp: Date.now(),
        data: { playerCount: gameSession.players.length }
      };
      gameSession.events.push(joinEvent);

      const serializedGame = serializeGameSession(gameSession);
      await this.redis.hmset(RedisKeys.game(gameId), serializedGame);

      // Notify about player joining
      if (this.notificationManager) {
        try {
          const gameState = transformGameSessionToState(gameSession);
          await this.notificationManager.updateGamePost(gameId, gameState);
          await this.notificationManager.createGameComment(gameId, joinEvent);
        } catch (error) {
          console.error('Failed to send join notifications:', error);
        }
      }
    }

    return transformGameSessionToState(gameSession);
  }

  async processAction(gameId: string, username: string, action: GameAction): Promise<UnoGameState> {
    const gameData = await this.redis.hgetall(RedisKeys.game(gameId));
    if (!gameData || !gameData.id) {
      throw new GameError(ErrorCodes.GAME_NOT_FOUND, 'Game not found');
    }

    const gameSession = deserializeGameSession(gameData);

    if (!validatePlayerInGame(gameSession, username)) {
      throw new GameError(ErrorCodes.PLAYER_NOT_IN_GAME, 'Player is not in this game');
    }

    if (gameSession.status !== 'active') {
      throw new GameError(ErrorCodes.GAME_NOT_ACTIVE, 'Game is not active');
    }

    // Use game engine adapter to validate and process the action
    if (this.gameEngineAdapter) {
      // Validate the action using the game engine
      const isValid = this.gameEngineAdapter.validateAction(gameSession.gameEngineState, username, action);
      if (!isValid) {
        throw new GameError(ErrorCodes.INVALID_GAME_ACTION, 'Invalid game action');
      }

      // Process the action using the game engine
      try {
        gameSession.gameEngineState = this.gameEngineAdapter.processAction(gameSession.gameEngineState, username, action);

        // Update current player from game engine state
        const currentPlayer = this.gameEngineAdapter.getCurrentPlayer(gameSession.gameEngineState);
        if (currentPlayer) {
          gameSession.currentPlayer = currentPlayer;
        }

        // Update player hands in Redis
        for (const playerId of gameSession.players) {
          const playerHand = this.gameEngineAdapter.getPlayerHand(gameSession.gameEngineState, playerId);
          await this.redis.set(RedisKeys.playerHand(gameId, playerId), JSON.stringify(playerHand));
        }

        // Check if game is complete
        if (this.gameEngineAdapter.isGameComplete(gameSession.gameEngineState)) {
          const winner = this.gameEngineAdapter.getWinner(gameSession.gameEngineState);
          if (winner) {
            gameSession.status = 'completed';
            // Add game end event
            const endEvent: GameEvent = {
              type: 'game_ended',
              playerId: winner,
              timestamp: Date.now(),
              data: { winner, reason: 'completed' }
            };
            gameSession.events.push(endEvent);
          }
        }
      } catch (error) {
        throw new GameError(ErrorCodes.INVALID_GAME_ACTION, `Game engine error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    } else {
      // Fallback to basic validation and processing
      await this.validateGameAction(gameSession, username, action);

      // Process the action based on type
      switch (action.type) {
        case 'play_card':
          await this.processPlayCardAction(gameSession, username, action);
          break;
        case 'draw_card':
          await this.processDrawCardAction(gameSession, username, action);
          break;
        case 'call_uno':
          await this.processCallUnoAction(gameSession, username, action);
          break;
        default:
          throw new GameError(ErrorCodes.INVALID_GAME_ACTION, 'Invalid action type');
      }
    }

    // Record the action in game events
    const gameEvent: GameEvent = {
      type: action.type === 'play_card' ? 'card_played' :
        action.type === 'draw_card' ? 'card_drawn' : 'uno_called',
      playerId: username,
      timestamp: action.timestamp,
      data: action
    };

    gameSession.events.push(gameEvent);

    gameSession.updatedAt = new Date();
    const serializedGame = serializeGameSession(gameSession);
    await this.redis.hmset(RedisKeys.game(gameId), serializedGame);

    const updatedGameState = transformGameSessionToState(gameSession);

    // Notify about game state changes
    if (this.notificationManager) {
      try {
        await this.notificationManager.updateGamePost(gameId, updatedGameState);

        // Create comments for significant events
        if (action.type === 'call_uno') {
          await this.notificationManager.createGameComment(gameId, gameEvent);
        }
      } catch (error) {
        console.error('Failed to send notifications:', error);
        // Don't throw - notifications shouldn't break game flow
      }
    }

    return updatedGameState;
  }

  private async validateGameAction(gameSession: GameSession, username: string, action: GameAction): Promise<void> {
    // For play_card and draw_card actions, validate it's the player's turn
    if (action.type === 'play_card' || action.type === 'draw_card') {
      if (!isPlayerTurn(gameSession, username)) {
        throw new GameError(ErrorCodes.NOT_PLAYER_TURN, 'It is not your turn');
      }
    }

    // Additional validation based on action type
    switch (action.type) {
      case 'play_card':
        if (!action.cardId) {
          throw new GameError(ErrorCodes.INVALID_INPUT, 'Card ID is required for play_card action');
        }
        // TODO: Validate card is in player's hand and is playable
        break;
      case 'call_uno':
        // TODO: Validate player has exactly 2 cards (1 after playing)
        break;
    }
  }

  private async processPlayCardAction(gameSession: GameSession, _username: string, action: GameAction): Promise<void> {
    // TODO: Integrate with game engine to:
    // 1. Validate the card can be played
    // 2. Remove card from player's hand
    // 3. Add card to discard pile
    // 4. Update current color if wild card
    // 5. Apply card effects (skip, reverse, draw2, etc.)
    // 6. Advance to next player

    // For now, just update the current player to simulate turn progression
    const currentPlayerIndex = gameSession.players.indexOf(gameSession.currentPlayer);
    const nextPlayerIndex = (currentPlayerIndex + 1) % gameSession.players.length;
    const nextPlayer = gameSession.players[nextPlayerIndex];
    if (nextPlayer) {
      gameSession.currentPlayer = nextPlayer;
    }

    // Update game engine state placeholder
    if (gameSession.gameEngineState) {
      gameSession.gameEngineState.currentPlayerIndex = nextPlayerIndex;
      gameSession.gameEngineState.lastPlayedCard = action.cardId;
      if (action.chosenColor) {
        gameSession.gameEngineState.currentColor = action.chosenColor;
      }
    }
  }

  private async processDrawCardAction(gameSession: GameSession, _username: string, _action: GameAction): Promise<void> {
    // TODO: Integrate with game engine to:
    // 1. Draw card(s) from draw pile
    // 2. Add card(s) to player's hand
    // 3. Check if player can play the drawn card immediately
    // 4. Advance to next player if no playable card

    // For now, just update the current player to simulate turn progression
    const currentPlayerIndex = gameSession.players.indexOf(gameSession.currentPlayer);
    const nextPlayerIndex = (currentPlayerIndex + 1) % gameSession.players.length;
    const nextPlayer = gameSession.players[nextPlayerIndex];
    if (nextPlayer) {
      gameSession.currentPlayer = nextPlayer;
    }

    // Update game engine state placeholder
    if (gameSession.gameEngineState) {
      gameSession.gameEngineState.currentPlayerIndex = nextPlayerIndex;
    }
  }

  private async processCallUnoAction(gameSession: GameSession, username: string, _action: GameAction): Promise<void> {
    // TODO: Integrate with game engine to:
    // 1. Mark player as having called UNO
    // 2. Validate player has exactly 1 card remaining
    // 3. Apply penalties to other players who didn't call UNO when they should have

    // For now, just record that the player called UNO
    if (gameSession.gameEngineState && gameSession.gameEngineState.hands) {
      // This is a placeholder - in real implementation, game engine would handle this
      console.log(`Player ${username} called UNO in game ${gameSession.id}`);
    }
  }

  async getGameState(gameId: string): Promise<UnoGameState> {
    // First try to get game data
    const gameData = await this.redis.hgetall(RedisKeys.game(gameId));

    if (gameData && gameData.id) {
      const gameSession = deserializeGameSession(gameData);
      return transformGameSessionToState(gameSession);
    }

    // If no game data found, check if it's still a lobby
    const lobbyData = await this.redis.hgetall(RedisKeys.lobby(gameId));
    if (lobbyData && lobbyData.id) {
      // Convert lobby to basic game state
      const lobby = deserializeLobby(lobbyData);

      return {
        id: gameId,
        players: lobby.players.map((username: string) => ({
          id: `user_${Buffer.from(username).toString('base64').slice(0, 8)}`,
          username,
          avatar: `https://www.redditstatic.com/avatars/defaults/v2/avatar_default_${Math.abs(username.split('').reduce((a, b) => a + b.charCodeAt(0), 0)) % 20}.png`,
          cardCount: 0,
          hasCalledUno: false,
          isActive: false
        })),
        currentPlayerIndex: 0,
        direction: 'clockwise' as const,
        discardPile: [],
        drawPileCount: 108,
        currentColor: 'red' as const,
        gamePhase: 'lobby' as const
      };
    }

    throw new GameError(ErrorCodes.GAME_NOT_FOUND, 'Game not found');
  }

  async endGame(gameId: string, reason: EndGameReason, winner?: string): Promise<GameResult> {
    const gameData = await this.redis.hgetall(RedisKeys.game(gameId));
    if (!gameData || !gameData.id) {
      throw new GameError(ErrorCodes.GAME_NOT_FOUND, 'Game not found');
    }

    const gameSession = deserializeGameSession(gameData);
    const endTime = new Date();
    const duration = Math.floor((endTime.getTime() - gameSession.createdAt.getTime()) / 1000);

    gameSession.status = reason === 'completed' ? 'completed' : 'cancelled';
    gameSession.updatedAt = endTime;

    // Record game end event
    const endEvent: GameEvent = {
      type: 'game_ended',
      playerId: winner || gameSession.players[0] || 'unknown',
      timestamp: Date.now(),
      data: {
        reason,
        winner,
        duration: Math.round(duration / 60) // duration in minutes
      }
    };
    gameSession.events.push(endEvent);

    const serializedGame = serializeGameSession(gameSession);
    await this.redis.hmset(RedisKeys.game(gameId), serializedGame);
    // Use hdel to remove game from active games hash instead of srem from set
    await this.redis.hdel(RedisKeys.activeGames(), gameId);

    const result: GameResult = {
      gameId,
      players: gameSession.players,
      endReason: reason,
      duration,
      ...(winner && { winner })
    };

    // Notify about game completion
    if (this.notificationManager) {
      try {
        const finalGameState = transformGameSessionToState(gameSession);
        if (winner) {
          finalGameState.winner = winner;
          finalGameState.gamePhase = 'finished';
        }

        await this.notificationManager.updateGamePost(gameId, finalGameState);
        await this.notificationManager.createGameComment(gameId, endEvent);
      } catch (error) {
        console.error('Failed to send game end notifications:', error);
      }
    }

    // Schedule cleanup for completed games
    if (this.cleanupManager && reason === 'completed') {
      try {
        // Archive the game first, then schedule it for cleanup after some time
        await this.cleanupManager.archiveCompletedGames([gameId]);

        // Add to cleanup queue for later removal (will be processed by background maintenance)
        setTimeout(async () => {
          try {
            await this.cleanupManager!.addToCleanupQueue(gameId, 'game');
          } catch (error) {
            console.error('Failed to schedule game cleanup:', error);
          }
        }, 24 * 60 * 60 * 1000); // Schedule cleanup after 24 hours
      } catch (error) {
        console.error('Failed to archive completed game:', error);
      }
    }

    return result;
  }

  async getPlayerHand(gameId: string, playerId: string): Promise<any[]> {
    const handData = await this.redis.get(RedisKeys.playerHand(gameId, playerId));
    return handData ? JSON.parse(handData) : [];
  }

  async startGameFromLobby(lobbyId: string, lobby: any): Promise<GameSession> {
    console.log('GameManagerService: Starting game from lobby:', lobbyId, 'with players:', lobby.players);
    const now = new Date();

    // Initialize the game using the game engine adapter
    let gameEngineState;
    if (this.gameEngineAdapter) {
      try {
        console.log('GameManagerService: Initializing game engine...');
        gameEngineState = this.gameEngineAdapter.initializeGame(lobby.players);
        console.log('GameManagerService: Game engine initialized successfully');
      } catch (error) {
        console.error('GameManagerService: Failed to initialize game engine:', error);
        // Fallback to basic state
        gameEngineState = {
          players: lobby.players,
          currentPlayerIndex: 0,
          direction: 'clockwise',
          hands: {},
          discardPile: [],
          drawPile: [],
          currentColor: 'red',
          gamePhase: 'playing'
        };
      }
    } else {
      // Fallback to basic state
      gameEngineState = {
        players: lobby.players,
        currentPlayerIndex: 0,
        direction: 'clockwise',
        hands: {},
        discardPile: [],
        drawPile: [],
        currentColor: 'red',
        gamePhase: 'playing'
      };
    }

    // Create a game session from the lobby
    const gameSession: GameSession = {
      id: lobbyId, // Use the same ID for seamless transition
      subredditName: lobby.subredditName,
      players: lobby.players,
      currentPlayer: lobby.players[gameEngineState.currentPlayerIndex] || lobby.players[0],
      gameEngineState,
      status: 'active',
      createdAt: lobby.createdAt,
      updatedAt: now,
      settings: lobby.settings,
      events: [{
        type: 'game_started',
        playerId: lobby.creatorUsername,
        timestamp: now.getTime(),
        data: { players: lobby.players }
      }]
    };

    // Initialize player hands from game engine state
    for (const playerId of lobby.players) {
      const playerHand = gameEngineState.hands[playerId] || [];
      await this.redis.set(RedisKeys.playerHand(lobbyId, playerId), JSON.stringify(playerHand));
    }

    const serializedGame = serializeGameSession(gameSession);
    await this.redis.hmset(RedisKeys.game(lobbyId), serializedGame);
    // Use hmset to add game to active games hash instead of sadd to set
    await this.redis.hmset(RedisKeys.activeGames(), { [lobbyId]: '1' });

    // Notify about game start
    if (this.notificationManager) {
      try {
        const gameState = transformGameSessionToState(gameSession);
        gameState.gamePhase = 'playing'; // Update phase to playing

        await this.notificationManager.updateGamePost(lobbyId, gameState);

        const startEvent: GameEvent = {
          type: 'game_started',
          playerId: lobby.creatorUsername,
          timestamp: now.getTime(),
          data: { players: lobby.players }
        };
        await this.notificationManager.createGameComment(lobbyId, startEvent);
      } catch (error) {
        console.error('Failed to send game start notifications:', error);
      }
    }

    return gameSession;
  }

  // Additional method for handling player disconnections
  async handlePlayerDisconnection(gameId: string, username: string): Promise<void> {
    try {
      const gameData = await this.redis.hgetall(RedisKeys.game(gameId));
      if (!gameData || !gameData.id) {
        return; // Game doesn't exist
      }

      const gameSession = deserializeGameSession(gameData);

      if (!validatePlayerInGame(gameSession, username)) {
        return; // Player not in game
      }

      // If game is still active and has multiple players, continue without the disconnected player
      if (gameSession.status === 'active' && gameSession.players.length > 2) {
        // Remove player from active game but keep game running
        const playerIndex = gameSession.players.indexOf(username);
        if (playerIndex !== -1) {
          gameSession.players.splice(playerIndex, 1);

          // If it was the current player's turn, advance to next player
          if (gameSession.currentPlayer === username) {
            const nextPlayerIndex = playerIndex % gameSession.players.length;
            const nextPlayer = gameSession.players[nextPlayerIndex];
            if (nextPlayer) {
              gameSession.currentPlayer = nextPlayer;
            }
          }

          gameSession.updatedAt = new Date();

          // Record disconnection event
          const disconnectEvent: GameEvent = {
            type: 'player_left',
            playerId: username,
            timestamp: Date.now(),
            data: { reason: 'disconnection', remainingPlayers: gameSession.players.length }
          };
          gameSession.events.push(disconnectEvent);

          const serializedGame = serializeGameSession(gameSession);
          await this.redis.hmset(RedisKeys.game(gameId), serializedGame);

          // Clean up player's hand and session
          await this.redis.del(RedisKeys.playerHand(gameId, username));
          await this.redis.del(RedisKeys.playerActiveGame(username));

          // Notify remaining players
          if (this.notificationManager) {
            try {
              const gameState = transformGameSessionToState(gameSession);
              await this.notificationManager.updateGamePost(gameId, gameState);
              await this.notificationManager.createGameComment(gameId, disconnectEvent);
            } catch (error) {
              console.error('Failed to send disconnection notifications:', error);
            }
          }
        }
      } else {
        // If only 2 players or game is not active, end the game
        await this.endGame(gameId, 'cancelled', undefined);
      }
    } catch (error) {
      console.error(`Error handling player disconnection for ${username} in game ${gameId}:`, error);
    }
  }

  // Method to clean up abandoned player sessions
  async cleanupPlayerSession(username: string): Promise<void> {
    try {
      // Get player's active game
      const activeGameId = await this.redis.get(RedisKeys.playerActiveGame(username));

      if (activeGameId) {
        await this.handlePlayerDisconnection(activeGameId, username);
      }

      // Clean up player session data
      await this.redis.del(RedisKeys.playerSession(username));
      await this.redis.del(RedisKeys.playerActiveGame(username));

      // Add to cleanup queue if cleanup manager is available
      if (this.cleanupManager) {
        await this.cleanupManager.addToCleanupQueue(username, 'session');
      }
    } catch (error) {
      console.error(`Error cleaning up player session for ${username}:`, error);
    }
  }
}
