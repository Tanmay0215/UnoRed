// Redis data models and key naming conventions
import { GameSession, Lobby, LobbySettings } from '../../shared/types/lobby';
import { PlayerStats, LeaderboardEntry } from '../../shared/types/stats';

export class RedisKeys {
  // Game-related keys
  static game(gameId: string): string {
    return `game:${gameId}`;
  }

  static gameState(gameId: string): string {
    return `game:${gameId}:state`;
  }

  static gameEvents(gameId: string): string {
    return `game:${gameId}:events`;
  }

  static playerHand(gameId: string, playerId: string): string {
    return `game:${gameId}:hand:${playerId}`;
  }

  static gameMetadata(gameId: string): string {
    return `game:${gameId}:meta`;
  }

  // Lobby-related keys
  static lobby(lobbyId: string): string {
    return `lobby:${lobbyId}`;
  }

  static subredditLobbies(subredditName: string): string {
    return `lobbies:${subredditName}`;
  }

  static activeLobbyPlayers(lobbyId: string): string {
    return `lobby:${lobbyId}:players`;
  }

  static lobbyExpiration(lobbyId: string): string {
    return `lobby:${lobbyId}:expires`;
  }

  // Statistics keys
  static playerStats(username: string): string {
    return `stats:player:${username}`;
  }

  static leaderboard(subredditName: string): string {
    return `leaderboard:${subredditName}`;
  }

  static playerAchievements(username: string): string {
    return `achievements:${username}`;
  }

  static globalStats(): string {
    return 'stats:global';
  }

  // Session and cleanup keys
  static activeGames(): string {
    return 'games:active';
  }

  static expiredGames(): string {
    return 'games:expired';
  }

  static playerSession(username: string): string {
    return `session:${username}`;
  }

  static playerActiveGame(username: string): string {
    return `player:${username}:active_game`;
  }

  static cleanupQueue(): string {
    return 'cleanup:queue';
  }

  static lastCleanup(): string {
    return 'cleanup:last_run';
  }

  // Index keys for efficient queries
  static gamesBySubreddit(subredditName: string): string {
    return `index:games:${subredditName}`;
  }

  static gamesByStatus(status: string): string {
    return `index:games:status:${status}`;
  }

  static playerGameHistory(username: string): string {
    return `player:${username}:games`;
  }

  // Archive keys for completed games
  static archivedGame(gameId: string): string {
    return `archive:game:${gameId}`;
  }

  static archivedGamesBySubreddit(subredditName: string): string {
    return `archive:games:${subredditName}`;
  }

  // Maintenance and monitoring keys
  static maintenanceLog(): string {
    return 'maintenance:log';
  }

  static systemHealth(): string {
    return 'system:health';
  }
}

// Redis data serialization helpers - all values must be strings for Redis hSet
export interface RedisGameData {
  id: string;
  subredditName: string;
  players: string; // JSON serialized array
  currentPlayer: string;
  gameEngineState: string; // JSON serialized
  status: string;
  createdAt: string;
  updatedAt: string;
  settings: string; // JSON serialized
}

export interface RedisLobbyData {
  id: string;
  subredditName: string;
  creatorUsername: string;
  players: string; // JSON serialized array
  maxPlayers: string; // String representation of number
  settings: string; // JSON serialized
  status: string;
  createdAt: string;
  expiresAt: string;
}

export interface RedisPlayerStatsData {
  username: string;
  gamesPlayed: string; // String representation of number
  gamesWon: string; // String representation of number
  gamesLost: string; // String representation of number
  winPercentage: string; // String representation of number
  currentStreak: string; // String representation of number
  bestStreak: string; // String representation of number
  achievements: string; // JSON serialized array
  lastPlayed: string;
  totalScore: string; // String representation of number
  averageScore: string; // String representation of number
}

// Redis data serialization helpers
export function serializeGameSession(session: GameSession): Record<string, string> {
  return {
    id: session.id,
    subredditName: session.subredditName,
    players: JSON.stringify(session.players),
    currentPlayer: session.currentPlayer,
    gameEngineState: JSON.stringify(session.gameEngineState),
    status: session.status,
    createdAt: session.createdAt.toISOString(),
    updatedAt: session.updatedAt.toISOString(),
    settings: JSON.stringify(session.settings)
  };
}

export function deserializeGameSession(data: Record<string, string | undefined>): GameSession {
  if (!data.id || !data.subredditName || !data.players || !data.currentPlayer ||
    !data.gameEngineState || !data.status || !data.createdAt || !data.updatedAt || !data.settings) {
    throw new Error('Invalid game session data: missing required fields');
  }

  return {
    id: data.id,
    subredditName: data.subredditName,
    players: JSON.parse(data.players),
    currentPlayer: data.currentPlayer,
    gameEngineState: JSON.parse(data.gameEngineState),
    status: data.status as 'waiting' | 'active' | 'completed' | 'cancelled',
    createdAt: new Date(data.createdAt),
    updatedAt: new Date(data.updatedAt),
    settings: JSON.parse(data.settings) as LobbySettings,
    events: [] // Events will be loaded separately if needed
  };
}

export function serializeLobby(lobby: Lobby): Record<string, string> {
  return {
    id: lobby.id,
    subredditName: lobby.subredditName,
    creatorUsername: lobby.creatorUsername,
    players: JSON.stringify(lobby.players),
    maxPlayers: lobby.maxPlayers.toString(),
    settings: JSON.stringify(lobby.settings),
    status: lobby.status,
    createdAt: lobby.createdAt.toISOString(),
    expiresAt: lobby.expiresAt.toISOString()
  };
}

export function deserializeLobby(data: Record<string, string | undefined>): Lobby {
  if (!data.id || !data.subredditName || !data.creatorUsername || !data.players ||
    !data.maxPlayers || !data.settings || !data.status || !data.createdAt || !data.expiresAt) {
    throw new Error('Invalid lobby data: missing required fields');
  }

  return {
    id: data.id,
    subredditName: data.subredditName,
    creatorUsername: data.creatorUsername,
    players: JSON.parse(data.players),
    maxPlayers: parseInt(data.maxPlayers),
    settings: JSON.parse(data.settings) as LobbySettings,
    status: data.status as 'open' | 'full' | 'started' | 'cancelled',
    createdAt: new Date(data.createdAt),
    expiresAt: new Date(data.expiresAt)
  };
}

export function serializePlayerStats(stats: PlayerStats): Record<string, string> {
  return {
    username: stats.username,
    gamesPlayed: stats.gamesPlayed.toString(),
    gamesWon: stats.gamesWon.toString(),
    gamesLost: stats.gamesLost.toString(),
    winPercentage: stats.winPercentage.toString(),
    currentStreak: stats.currentStreak.toString(),
    bestStreak: stats.bestStreak.toString(),
    achievements: JSON.stringify(stats.achievements),
    lastPlayed: stats.lastPlayed.toISOString(),
    totalScore: stats.totalScore.toString(),
    averageScore: stats.averageScore.toString()
  };
}

export function deserializePlayerStats(data: Record<string, string | undefined>): PlayerStats {
  if (!data.username || !data.gamesPlayed || !data.gamesWon || !data.gamesLost ||
    !data.winPercentage || !data.currentStreak || !data.bestStreak ||
    !data.achievements || !data.lastPlayed || !data.totalScore || !data.averageScore) {
    throw new Error('Invalid player stats data: missing required fields');
  }

  return {
    username: data.username,
    gamesPlayed: parseInt(data.gamesPlayed),
    gamesWon: parseInt(data.gamesWon),
    gamesLost: parseInt(data.gamesLost),
    winPercentage: parseFloat(data.winPercentage),
    currentStreak: parseInt(data.currentStreak),
    bestStreak: parseInt(data.bestStreak),
    achievements: JSON.parse(data.achievements),
    lastPlayed: new Date(data.lastPlayed),
    totalScore: parseInt(data.totalScore),
    averageScore: parseFloat(data.averageScore)
  };
}

// Redis storage and retrieval functions
export class RedisStorage {
  private redis: any;

  constructor(redisClient: any) {
    this.redis = redisClient;
  }

  // Game storage functions
  async storeGameSession(session: GameSession, ttlSeconds: number = 86400): Promise<void> {
    const serialized = serializeGameSession(session);
    const key = RedisKeys.game(session.id);

    await this.redis.hset(key, serialized);
    await this.redis.expire(key, ttlSeconds);

    // Add to active games index
    await this.redis.sadd(RedisKeys.activeGames(), session.id);
    await this.redis.sadd(RedisKeys.gamesBySubreddit(session.subredditName), session.id);
    await this.redis.sadd(RedisKeys.gamesByStatus(session.status), session.id);

    // Update player active game references
    for (const player of session.players) {
      await this.redis.set(RedisKeys.playerActiveGame(player), session.id, 'EX', ttlSeconds);
    }
  }

  async getGameSession(gameId: string): Promise<GameSession | null> {
    const key = RedisKeys.game(gameId);
    const data = await this.redis.hgetall(key);

    if (!data || Object.keys(data).length === 0) {
      return null;
    }

    return deserializeGameSession(data);
  }

  async updateGameSession(session: GameSession): Promise<void> {
    const serialized = serializeGameSession(session);
    const key = RedisKeys.game(session.id);

    // Update the main game data
    await this.redis.hset(key, serialized);

    // Update status index if status changed
    const oldStatus = await this.redis.hget(key, 'status');
    if (oldStatus && oldStatus !== session.status) {
      await this.redis.srem(RedisKeys.gamesByStatus(oldStatus), session.id);
      await this.redis.sadd(RedisKeys.gamesByStatus(session.status), session.id);
    }
  }

  async deleteGameSession(gameId: string): Promise<void> {
    const session = await this.getGameSession(gameId);
    if (!session) return;

    const key = RedisKeys.game(gameId);

    // Remove from all indexes
    await this.redis.srem(RedisKeys.activeGames(), gameId);
    await this.redis.srem(RedisKeys.gamesBySubreddit(session.subredditName), gameId);
    await this.redis.srem(RedisKeys.gamesByStatus(session.status), gameId);

    // Remove player active game references
    for (const player of session.players) {
      await this.redis.del(RedisKeys.playerActiveGame(player));
    }

    // Delete the game data
    await this.redis.del(key);
    await this.redis.del(RedisKeys.gameEvents(gameId));
  }

  // Lobby storage functions with expiration
  async storeLobby(lobby: Lobby): Promise<void> {
    const serialized = serializeLobby(lobby);
    const key = RedisKeys.lobby(lobby.id);
    const ttlSeconds = Math.floor((lobby.expiresAt.getTime() - Date.now()) / 1000);

    if (ttlSeconds <= 0) {
      throw new Error('Lobby expiration time must be in the future');
    }

    await this.redis.hset(key, serialized);
    await this.redis.expire(key, ttlSeconds);

    // Add to subreddit lobbies index
    await this.redis.sadd(RedisKeys.subredditLobbies(lobby.subredditName), lobby.id);
    await this.redis.expire(RedisKeys.subredditLobbies(lobby.subredditName), ttlSeconds);

    // Store player list separately for efficient queries
    if (lobby.players.length > 0) {
      await this.redis.sadd(RedisKeys.activeLobbyPlayers(lobby.id), ...lobby.players);
      await this.redis.expire(RedisKeys.activeLobbyPlayers(lobby.id), ttlSeconds);
    }
  }

  async getLobby(lobbyId: string): Promise<Lobby | null> {
    const key = RedisKeys.lobby(lobbyId);
    const data = await this.redis.hgetall(key);

    if (!data || Object.keys(data).length === 0) {
      return null;
    }

    // Check if lobby has expired
    const lobby = deserializeLobby(data);
    if (lobby.expiresAt.getTime() < Date.now()) {
      await this.deleteLobby(lobbyId);
      return null;
    }

    return lobby;
  }

  async getAvailableLobbies(subredditName: string): Promise<Lobby[]> {
    const lobbyIds = await this.redis.smembers(RedisKeys.subredditLobbies(subredditName));
    const lobbies: Lobby[] = [];

    for (const lobbyId of lobbyIds) {
      const lobby = await this.getLobby(lobbyId);
      if (lobby && lobby.status === 'open') {
        lobbies.push(lobby);
      }
    }

    return lobbies.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async updateLobby(lobby: Lobby): Promise<void> {
    const serialized = serializeLobby(lobby);
    const key = RedisKeys.lobby(lobby.id);

    await this.redis.hset(key, serialized);

    // Update player list
    await this.redis.del(RedisKeys.activeLobbyPlayers(lobby.id));
    if (lobby.players.length > 0) {
      await this.redis.sadd(RedisKeys.activeLobbyPlayers(lobby.id), ...lobby.players);
    }
  }

  async deleteLobby(lobbyId: string): Promise<void> {
    const lobby = await this.getLobby(lobbyId);
    if (!lobby) return;

    // Remove from indexes
    await this.redis.srem(RedisKeys.subredditLobbies(lobby.subredditName), lobbyId);

    // Delete lobby data
    await this.redis.del(RedisKeys.lobby(lobbyId));
    await this.redis.del(RedisKeys.activeLobbyPlayers(lobbyId));
  }

  // Player statistics storage
  async storePlayerStats(stats: PlayerStats): Promise<void> {
    const serialized = serializePlayerStats(stats);
    const key = RedisKeys.playerStats(stats.username);

    await this.redis.hset(key, serialized);
    // Player stats don't expire, but we can set a long TTL for cleanup
    await this.redis.expire(key, 365 * 24 * 3600); // 1 year
  }

  async getPlayerStats(username: string): Promise<PlayerStats | null> {
    const key = RedisKeys.playerStats(username);
    const data = await this.redis.hgetall(key);

    if (!data || Object.keys(data).length === 0) {
      return null;
    }

    return deserializePlayerStats(data);
  }

  async updateLeaderboard(subredditName: string, entries: LeaderboardEntry[]): Promise<void> {
    const key = RedisKeys.leaderboard(subredditName);

    // Clear existing leaderboard
    await this.redis.del(key);

    // Store new leaderboard entries
    for (const entry of entries) {
      await this.redis.zadd(key, entry.totalScore, JSON.stringify(entry));
    }

    // Set expiration for leaderboard (refresh daily)
    await this.redis.expire(key, 24 * 3600);
  }

  async getLeaderboard(subredditName: string, limit: number = 10): Promise<LeaderboardEntry[]> {
    const key = RedisKeys.leaderboard(subredditName);
    const entries = await this.redis.zrevrange(key, 0, limit - 1);

    return entries.map((entry: string) => JSON.parse(entry) as LeaderboardEntry);
  }

  // Player session management
  async createPlayerSession(username: string, sessionData: any, ttlSeconds: number = 3600): Promise<void> {
    const key = RedisKeys.playerSession(username);
    await this.redis.set(key, JSON.stringify(sessionData), 'EX', ttlSeconds);
  }

  async getPlayerSession(username: string): Promise<any | null> {
    const key = RedisKeys.playerSession(username);
    const data = await this.redis.get(key);

    return data ? JSON.parse(data) : null;
  }

  async deletePlayerSession(username: string): Promise<void> {
    const key = RedisKeys.playerSession(username);
    await this.redis.del(key);
  }

  async getPlayerActiveGame(username: string): Promise<string | null> {
    const key = RedisKeys.playerActiveGame(username);
    return await this.redis.get(key);
  }

  // Cleanup and maintenance functions
  async cleanupExpiredLobbies(): Promise<number> {
    let cleanedCount = 0;
    const allLobbies = await this.redis.keys('lobby:*');

    for (const key of allLobbies) {
      if (!key.includes(':players') && !key.includes(':expires')) {
        const ttl = await this.redis.ttl(key);
        if (ttl === -2) { // Key doesn't exist
          cleanedCount++;
          const lobbyId = key.split(':')[1];
          await this.deleteLobby(lobbyId);
        }
      }
    }

    return cleanedCount;
  }

  async cleanupCompletedGames(olderThanHours: number = 24): Promise<number> {
    let cleanedCount = 0;
    const cutoffTime = Date.now() - (olderThanHours * 60 * 60 * 1000);

    const completedGames = await this.redis.smembers(RedisKeys.gamesByStatus('completed'));

    for (const gameId of completedGames) {
      const session = await this.getGameSession(gameId);
      if (session && session.updatedAt.getTime() < cutoffTime) {
        await this.deleteGameSession(gameId);
        cleanedCount++;
      }
    }

    return cleanedCount;
  }

  async performMaintenance(): Promise<{ lobbiesCleanedUp: number; gamesCleanedUp: number }> {
    const lobbiesCleanedUp = await this.cleanupExpiredLobbies();
    const gamesCleanedUp = await this.cleanupCompletedGames();

    // Update last cleanup timestamp
    await this.redis.set(RedisKeys.lastCleanup(), Date.now().toString());

    return { lobbiesCleanedUp, gamesCleanedUp };
  }

  // Utility functions for batch operations
  async getGamesByStatus(status: string): Promise<string[]> {
    return await this.redis.smembers(RedisKeys.gamesByStatus(status));
  }

  async getGamesBySubreddit(subredditName: string): Promise<string[]> {
    return await this.redis.smembers(RedisKeys.gamesBySubreddit(subredditName));
  }

  async addToCleanupQueue(itemId: string, itemType: 'game' | 'lobby'): Promise<void> {
    const queueItem = { id: itemId, type: itemType, timestamp: Date.now() };
    await this.redis.lpush(RedisKeys.cleanupQueue(), JSON.stringify(queueItem));
  }

  async processCleanupQueue(batchSize: number = 10): Promise<number> {
    let processedCount = 0;

    for (let i = 0; i < batchSize; i++) {
      const item = await this.redis.rpop(RedisKeys.cleanupQueue());
      if (!item) break;

      try {
        const queueItem = JSON.parse(item);
        if (queueItem.type === 'game') {
          await this.deleteGameSession(queueItem.id);
        } else if (queueItem.type === 'lobby') {
          await this.deleteLobby(queueItem.id);
        }
        processedCount++;
      } catch (error) {
        console.error('Error processing cleanup queue item:', error);
      }
    }

    return processedCount;
  }
}
