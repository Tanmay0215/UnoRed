// Tests for Redis data models and storage functions
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { 
  RedisKeys, 
  RedisStorage, 
  serializeGameSession, 
  deserializeGameSession,
  serializeLobby,
  deserializeLobby,
  serializePlayerStats,
  deserializePlayerStats
} from '../RedisModels';
import { GameSession, Lobby, LobbySettings } from '../../../shared/types/lobby';
import { PlayerStats } from '../../../shared/types/stats';

// Mock Redis client
const mockRedisClient = {
  hset: vi.fn(),
  hgetall: vi.fn(),
  set: vi.fn(),
  get: vi.fn(),
  del: vi.fn(),
  expire: vi.fn(),
  ttl: vi.fn(),
  sadd: vi.fn(),
  srem: vi.fn(),
  smembers: vi.fn(),
  zadd: vi.fn(),
  zrevrange: vi.fn(),
  keys: vi.fn(),
  lpush: vi.fn(),
  rpop: vi.fn(),
  pipeline: vi.fn(() => ({
    set: vi.fn(),
    del: vi.fn(),
    sadd: vi.fn(),
    srem: vi.fn(),
    expire: vi.fn(),
    exec: vi.fn()
  }))
};

describe('RedisKeys', () => {
  it('should generate correct game keys', () => {
    expect(RedisKeys.game('test-game')).toBe('game:test-game');
    expect(RedisKeys.gameState('test-game')).toBe('game:test-game:state');
    expect(RedisKeys.gameEvents('test-game')).toBe('game:test-game:events');
    expect(RedisKeys.playerHand('test-game', 'player1')).toBe('game:test-game:hand:player1');
  });

  it('should generate correct lobby keys', () => {
    expect(RedisKeys.lobby('test-lobby')).toBe('lobby:test-lobby');
    expect(RedisKeys.subredditLobbies('testsubreddit')).toBe('lobbies:testsubreddit');
    expect(RedisKeys.activeLobbyPlayers('test-lobby')).toBe('lobby:test-lobby:players');
  });

  it('should generate correct statistics keys', () => {
    expect(RedisKeys.playerStats('testuser')).toBe('stats:player:testuser');
    expect(RedisKeys.leaderboard('testsubreddit')).toBe('leaderboard:testsubreddit');
    expect(RedisKeys.playerAchievements('testuser')).toBe('achievements:testuser');
  });

  it('should generate correct session and cleanup keys', () => {
    expect(RedisKeys.activeGames()).toBe('games:active');
    expect(RedisKeys.playerSession('testuser')).toBe('session:testuser');
    expect(RedisKeys.playerActiveGame('testuser')).toBe('player:testuser:active_game');
    expect(RedisKeys.cleanupQueue()).toBe('cleanup:queue');
  });
});

describe('Serialization Functions', () => {
  const mockLobbySettings: LobbySettings = {
    maxPlayers: 4,
    isPrivate: false,
    allowSpectators: true,
    turnTimeLimit: 30,
    customRules: {
      stackingDraw2: true,
      stackingDraw4: false,
      jumpInRule: true,
      sevenZeroRule: false,
      forcePlay: true
    }
  };

  const mockGameSession: GameSession = {
    id: 'test-game',
    subredditName: 'testsubreddit',
    players: ['player1', 'player2'],
    currentPlayer: 'player1',
    gameEngineState: { deck: [], hands: {} },
    status: 'active',
    createdAt: new Date('2023-01-01T00:00:00Z'),
    updatedAt: new Date('2023-01-01T01:00:00Z'),
    settings: mockLobbySettings,
    events: []
  };

  const mockLobby: Lobby = {
    id: 'test-lobby',
    subredditName: 'testsubreddit',
    creatorUsername: 'creator',
    players: ['player1'],
    maxPlayers: 4,
    settings: mockLobbySettings,
    status: 'open',
    createdAt: new Date('2023-01-01T00:00:00Z'),
    expiresAt: new Date('2023-01-01T02:00:00Z')
  };

  const mockPlayerStats: PlayerStats = {
    username: 'testuser',
    gamesPlayed: 10,
    gamesWon: 7,
    gamesLost: 3,
    winPercentage: 70,
    currentStreak: 3,
    bestStreak: 5,
    achievements: ['first_win', 'streak_5'],
    lastPlayed: new Date('2023-01-01T00:00:00Z'),
    totalScore: 1500,
    averageScore: 150
  };

  describe('GameSession serialization', () => {
    it('should serialize and deserialize game session correctly', () => {
      const serialized = serializeGameSession(mockGameSession);
      const deserialized = deserializeGameSession(serialized);

      expect(deserialized.id).toBe(mockGameSession.id);
      expect(deserialized.subredditName).toBe(mockGameSession.subredditName);
      expect(deserialized.players).toEqual(mockGameSession.players);
      expect(deserialized.currentPlayer).toBe(mockGameSession.currentPlayer);
      expect(deserialized.status).toBe(mockGameSession.status);
      expect(deserialized.createdAt).toEqual(mockGameSession.createdAt);
      expect(deserialized.updatedAt).toEqual(mockGameSession.updatedAt);
      expect(deserialized.settings).toEqual(mockGameSession.settings);
    });
  });

  describe('Lobby serialization', () => {
    it('should serialize and deserialize lobby correctly', () => {
      const serialized = serializeLobby(mockLobby);
      const deserialized = deserializeLobby(serialized);

      expect(deserialized.id).toBe(mockLobby.id);
      expect(deserialized.subredditName).toBe(mockLobby.subredditName);
      expect(deserialized.creatorUsername).toBe(mockLobby.creatorUsername);
      expect(deserialized.players).toEqual(mockLobby.players);
      expect(deserialized.maxPlayers).toBe(mockLobby.maxPlayers);
      expect(deserialized.settings).toEqual(mockLobby.settings);
      expect(deserialized.status).toBe(mockLobby.status);
      expect(deserialized.createdAt).toEqual(mockLobby.createdAt);
      expect(deserialized.expiresAt).toEqual(mockLobby.expiresAt);
    });
  });

  describe('PlayerStats serialization', () => {
    it('should serialize and deserialize player stats correctly', () => {
      const serialized = serializePlayerStats(mockPlayerStats);
      const deserialized = deserializePlayerStats(serialized);

      expect(deserialized.username).toBe(mockPlayerStats.username);
      expect(deserialized.gamesPlayed).toBe(mockPlayerStats.gamesPlayed);
      expect(deserialized.gamesWon).toBe(mockPlayerStats.gamesWon);
      expect(deserialized.gamesLost).toBe(mockPlayerStats.gamesLost);
      expect(deserialized.winPercentage).toBe(mockPlayerStats.winPercentage);
      expect(deserialized.achievements).toEqual(mockPlayerStats.achievements);
      expect(deserialized.lastPlayed).toEqual(mockPlayerStats.lastPlayed);
    });
  });
});

describe('RedisStorage', () => {
  let storage: RedisStorage;

  beforeEach(() => {
    vi.clearAllMocks();
    storage = new RedisStorage(mockRedisClient);
  });

  const mockLobbySettings: LobbySettings = {
    maxPlayers: 4,
    isPrivate: false,
    allowSpectators: true,
    turnTimeLimit: 30
  };

  const mockGameSession: GameSession = {
    id: 'test-game',
    subredditName: 'testsubreddit',
    players: ['player1', 'player2'],
    currentPlayer: 'player1',
    gameEngineState: { deck: [], hands: {} },
    status: 'active',
    createdAt: new Date('2023-01-01T00:00:00Z'),
    updatedAt: new Date('2023-01-01T01:00:00Z'),
    settings: mockLobbySettings,
    events: []
  };

  describe('Game storage', () => {
    it('should store game session with correct TTL', async () => {
      await storage.storeGameSession(mockGameSession, 3600);

      expect(mockRedisClient.hset).toHaveBeenCalledWith(
        'game:test-game',
        expect.objectContaining({
          id: 'test-game',
          subredditName: 'testsubreddit',
          status: 'active'
        })
      );
      expect(mockRedisClient.expire).toHaveBeenCalledWith('game:test-game', 3600);
      expect(mockRedisClient.sadd).toHaveBeenCalledWith('games:active', 'test-game');
    });

    it('should retrieve game session', async () => {
      const serializedData = serializeGameSession(mockGameSession);
      mockRedisClient.hgetall.mockResolvedValue(serializedData);

      const result = await storage.getGameSession('test-game');

      expect(mockRedisClient.hgetall).toHaveBeenCalledWith('game:test-game');
      expect(result).toEqual(expect.objectContaining({
        id: 'test-game',
        subredditName: 'testsubreddit',
        status: 'active'
      }));
    });

    it('should return null for non-existent game', async () => {
      mockRedisClient.hgetall.mockResolvedValue({});

      const result = await storage.getGameSession('non-existent');

      expect(result).toBeNull();
    });

    it('should delete game session and cleanup indexes', async () => {
      const serializedData = serializeGameSession(mockGameSession);
      mockRedisClient.hgetall.mockResolvedValue(serializedData);

      await storage.deleteGameSession('test-game');

      expect(mockRedisClient.srem).toHaveBeenCalledWith('games:active', 'test-game');
      expect(mockRedisClient.srem).toHaveBeenCalledWith('index:games:testsubreddit', 'test-game');
      expect(mockRedisClient.del).toHaveBeenCalledWith('game:test-game');
    });
  });

  describe('Lobby storage', () => {
    const mockLobby: Lobby = {
      id: 'test-lobby',
      subredditName: 'testsubreddit',
      creatorUsername: 'creator',
      players: ['player1'],
      maxPlayers: 4,
      settings: mockLobbySettings,
      status: 'open',
      createdAt: new Date('2023-01-01T00:00:00Z'),
      expiresAt: new Date('2023-01-01T02:00:00Z')
    };

    it('should store lobby with expiration', async () => {
      await storage.storeLobby(mockLobby);

      expect(mockRedisClient.hset).toHaveBeenCalledWith(
        'lobby:test-lobby',
        expect.objectContaining({
          id: 'test-lobby',
          status: 'open'
        })
      );
      expect(mockRedisClient.expire).toHaveBeenCalled();
      expect(mockRedisClient.sadd).toHaveBeenCalledWith('lobbies:testsubreddit', 'test-lobby');
    });

    it('should throw error for expired lobby', async () => {
      const expiredLobby = {
        ...mockLobby,
        expiresAt: new Date('2022-01-01T00:00:00Z') // Past date
      };

      await expect(storage.storeLobby(expiredLobby)).rejects.toThrow(
        'Lobby expiration time must be in the future'
      );
    });

    it('should retrieve available lobbies for subreddit', async () => {
      mockRedisClient.smembers.mockResolvedValue(['lobby1', 'lobby2']);
      
      const lobbyData = serializeLobby(mockLobby);
      mockRedisClient.hgetall.mockResolvedValue(lobbyData);

      const result = await storage.getAvailableLobbies('testsubreddit');

      expect(mockRedisClient.smembers).toHaveBeenCalledWith('lobbies:testsubreddit');
      expect(result).toHaveLength(2);
    });
  });

  describe('Player statistics', () => {
    const mockStats: PlayerStats = {
      username: 'testuser',
      gamesPlayed: 10,
      gamesWon: 7,
      gamesLost: 3,
      winPercentage: 70,
      currentStreak: 3,
      bestStreak: 5,
      achievements: ['first_win'],
      lastPlayed: new Date('2023-01-01T00:00:00Z'),
      totalScore: 1500,
      averageScore: 150
    };

    it('should store player statistics', async () => {
      await storage.storePlayerStats(mockStats);

      expect(mockRedisClient.hset).toHaveBeenCalledWith(
        'stats:player:testuser',
        expect.objectContaining({
          username: 'testuser',
          gamesPlayed: 10,
          gamesWon: 7
        })
      );
    });

    it('should retrieve player statistics', async () => {
      const serializedStats = serializePlayerStats(mockStats);
      mockRedisClient.hgetall.mockResolvedValue(serializedStats);

      const result = await storage.getPlayerStats('testuser');

      expect(result).toEqual(expect.objectContaining({
        username: 'testuser',
        gamesPlayed: 10,
        gamesWon: 7
      }));
    });
  });

  describe('Session management', () => {
    it('should create player session with TTL', async () => {
      const sessionData = { gameId: 'test-game', joinedAt: Date.now() };

      await storage.createPlayerSession('testuser', sessionData, 1800);

      expect(mockRedisClient.set).toHaveBeenCalledWith(
        'session:testuser',
        JSON.stringify(sessionData),
        'EX',
        1800
      );
    });

    it('should retrieve player session', async () => {
      const sessionData = { gameId: 'test-game', joinedAt: Date.now() };
      mockRedisClient.get.mockResolvedValue(JSON.stringify(sessionData));

      const result = await storage.getPlayerSession('testuser');

      expect(result).toEqual(sessionData);
    });

    it('should return null for non-existent session', async () => {
      mockRedisClient.get.mockResolvedValue(null);

      const result = await storage.getPlayerSession('testuser');

      expect(result).toBeNull();
    });
  });

  describe('Cleanup operations', () => {
    it('should cleanup expired lobbies', async () => {
      mockRedisClient.keys.mockResolvedValue(['lobby:expired1', 'lobby:expired2']);
      mockRedisClient.ttl.mockResolvedValue(-2); // Key doesn't exist

      const result = await storage.cleanupExpiredLobbies();

      expect(result).toBe(2);
    });

    it('should cleanup completed games older than threshold', async () => {
      const oldGame: GameSession = {
        ...mockGameSession,
        status: 'completed',
        updatedAt: new Date('2022-01-01T00:00:00Z') // Old date
      };

      mockRedisClient.smembers.mockResolvedValue(['old-game']);
      mockRedisClient.hgetall.mockResolvedValue(serializeGameSession(oldGame));

      const result = await storage.cleanupCompletedGames(1);

      expect(result).toBe(1);
    });

    it('should perform maintenance and return cleanup counts', async () => {
      mockRedisClient.keys.mockResolvedValue([]);
      mockRedisClient.smembers.mockResolvedValue([]);

      const result = await storage.performMaintenance();

      expect(result).toEqual({
        lobbiesCleanedUp: 0,
        gamesCleanedUp: 0
      });
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        'cleanup:last_run',
        expect.any(String)
      );
    });
  });

  describe('Cleanup queue operations', () => {
    it('should add items to cleanup queue', async () => {
      await storage.addToCleanupQueue('test-game', 'game');

      expect(mockRedisClient.lpush).toHaveBeenCalledWith(
        'cleanup:queue',
        expect.stringContaining('"id":"test-game"')
      );
    });

    it('should process cleanup queue items', async () => {
      const queueItem = { id: 'test-game', type: 'game', timestamp: Date.now() };
      mockRedisClient.rpop.mockResolvedValueOnce(JSON.stringify(queueItem));
      mockRedisClient.rpop.mockResolvedValueOnce(null);

      const result = await storage.processCleanupQueue(5);

      expect(result).toBe(1);
    });
  });
});
