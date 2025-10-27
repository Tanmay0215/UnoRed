// Cleanup and maintenance service implementation
import { CleanupManager, CleanupResult } from './interfaces';
import { RedisKeys, deserializeGameSession, deserializeLobby } from '../models/RedisModels';
import { GameSession } from '../../shared/types/lobby';

export class CleanupManagerService implements CleanupManager {
  constructor(private redis: any) {}

  async cleanupExpiredLobbies(): Promise<number> {
    let cleanedCount = 0;
    
    try {
      // Get all lobby keys
      const lobbyKeys = await this.redis.keys('lobby:*');
      const lobbyDataKeys = lobbyKeys.filter((key: string) => 
        !key.includes(':players') && !key.includes(':expires')
      );

      for (const key of lobbyDataKeys) {
        try {
          const lobbyData = await this.redis.hgetall(key);
          
          if (!lobbyData || !lobbyData.id) {
            // Invalid lobby data, clean it up
            await this.redis.del(key);
            cleanedCount++;
            continue;
          }

          const lobby = deserializeLobby(lobbyData);
          const now = new Date();
          
          // Check if lobby has expired
          if (lobby.expiresAt.getTime() < now.getTime()) {
            await this.deleteLobbyCompletely(lobby.id, lobby.subredditName);
            cleanedCount++;
          }
        } catch (error) {
          console.error(`Error processing lobby key ${key}:`, error);
          // Clean up corrupted data
          await this.redis.del(key);
          cleanedCount++;
        }
      }

      console.log(`Cleaned up ${cleanedCount} expired lobbies`);
      return cleanedCount;
    } catch (error) {
      console.error('Error during lobby cleanup:', error);
      return cleanedCount;
    }
  }

  async cleanupCompletedGames(olderThanHours: number = 24): Promise<number> {
    let cleanedCount = 0;
    const cutoffTime = Date.now() - (olderThanHours * 60 * 60 * 1000);

    try {
      // Get completed games from the status index
      const completedGameIds = await this.redis.smembers(RedisKeys.gamesByStatus('completed'));
      const cancelledGameIds = await this.redis.smembers(RedisKeys.gamesByStatus('cancelled'));
      const allFinishedGameIds = [...completedGameIds, ...cancelledGameIds];

      for (const gameId of allFinishedGameIds) {
        try {
          const gameData = await this.redis.hgetall(RedisKeys.game(gameId));
          
          if (!gameData || !gameData.id) {
            // Game data missing, clean up references
            await this.cleanupGameReferences(gameId);
            cleanedCount++;
            continue;
          }

          const gameSession = deserializeGameSession(gameData);
          
          // Check if game is old enough to be cleaned up
          if (gameSession.updatedAt.getTime() < cutoffTime) {
            await this.deleteGameCompletely(gameId, gameSession);
            cleanedCount++;
          }
        } catch (error) {
          console.error(`Error processing game ${gameId}:`, error);
          // Clean up corrupted game data
          await this.cleanupGameReferences(gameId);
          cleanedCount++;
        }
      }

      console.log(`Cleaned up ${cleanedCount} completed games older than ${olderThanHours} hours`);
      return cleanedCount;
    } catch (error) {
      console.error('Error during game cleanup:', error);
      return cleanedCount;
    }
  }

  async cleanupAbandonedSessions(olderThanHours: number = 2): Promise<number> {
    let cleanedCount = 0;
    const cutoffTime = Date.now() - (olderThanHours * 60 * 60 * 1000);

    try {
      // Get all active games
      const activeGameIds = await this.redis.smembers(RedisKeys.activeGames());

      for (const gameId of activeGameIds) {
        try {
          const gameData = await this.redis.hgetall(RedisKeys.game(gameId));
          
          if (!gameData || !gameData.id) {
            // Game data missing, remove from active games
            await this.redis.srem(RedisKeys.activeGames(), gameId);
            cleanedCount++;
            continue;
          }

          const gameSession = deserializeGameSession(gameData);
          
          // Check for abandoned games (active but no recent activity)
          if (gameSession.status === 'active' && 
              gameSession.updatedAt.getTime() < cutoffTime) {
            
            // Mark game as cancelled due to abandonment
            gameSession.status = 'cancelled';
            gameSession.updatedAt = new Date();
            
            // Update the game session
            const serializedGame = {
              id: gameSession.id,
              subredditName: gameSession.subredditName,
              players: gameSession.players,
              currentPlayer: gameSession.currentPlayer,
              gameEngineState: JSON.stringify(gameSession.gameEngineState),
              status: gameSession.status,
              createdAt: gameSession.createdAt.toISOString(),
              updatedAt: gameSession.updatedAt.toISOString(),
              settings: JSON.stringify(gameSession.settings)
            };
            
            await this.redis.hset(RedisKeys.game(gameId), serializedGame);
            
            // Update status indexes
            await this.redis.srem(RedisKeys.activeGames(), gameId);
            await this.redis.srem(RedisKeys.gamesByStatus('active'), gameId);
            await this.redis.sadd(RedisKeys.gamesByStatus('cancelled'), gameId);
            
            // Clean up player active game references
            for (const player of gameSession.players) {
              await this.redis.del(RedisKeys.playerActiveGame(player));
            }
            
            cleanedCount++;
          }
        } catch (error) {
          console.error(`Error processing abandoned session ${gameId}:`, error);
        }
      }

      // Clean up orphaned player sessions
      const sessionKeys = await this.redis.keys('session:*');
      for (const sessionKey of sessionKeys) {
        try {
          const ttl = await this.redis.ttl(sessionKey);
          if (ttl === -2) { // Key doesn't exist or expired
            await this.redis.del(sessionKey);
          }
        } catch (error) {
          console.error(`Error cleaning up session ${sessionKey}:`, error);
        }
      }

      console.log(`Cleaned up ${cleanedCount} abandoned sessions older than ${olderThanHours} hours`);
      return cleanedCount;
    } catch (error) {
      console.error('Error during session cleanup:', error);
      return cleanedCount;
    }
  }

  async archiveCompletedGames(gameIds: string[]): Promise<number> {
    let archivedCount = 0;

    try {
      for (const gameId of gameIds) {
        try {
          const gameData = await this.redis.hgetall(RedisKeys.game(gameId));
          
          if (!gameData || !gameData.id) {
            continue;
          }

          const gameSession = deserializeGameSession(gameData);
          
          // Only archive completed games
          if (gameSession.status === 'completed') {
            // Create archive entry with minimal data
            const archiveData = {
              id: gameSession.id,
              subredditName: gameSession.subredditName,
              players: gameSession.players,
              winner: gameSession.gameEngineState?.winner || null,
              createdAt: gameSession.createdAt.toISOString(),
              completedAt: gameSession.updatedAt.toISOString(),
              duration: Math.floor((gameSession.updatedAt.getTime() - gameSession.createdAt.getTime()) / 1000),
              playerCount: gameSession.players.length
            };

            // Store in archive with longer TTL (30 days)
            const archiveKey = `archive:game:${gameId}`;
            await this.redis.hset(archiveKey, archiveData);
            await this.redis.expire(archiveKey, 30 * 24 * 3600); // 30 days

            // Add to archive index
            await this.redis.sadd(`archive:games:${gameSession.subredditName}`, gameId);
            await this.redis.expire(`archive:games:${gameSession.subredditName}`, 30 * 24 * 3600);

            archivedCount++;
          }
        } catch (error) {
          console.error(`Error archiving game ${gameId}:`, error);
        }
      }

      console.log(`Archived ${archivedCount} completed games`);
      return archivedCount;
    } catch (error) {
      console.error('Error during game archival:', error);
      return archivedCount;
    }
  }

  async performScheduledMaintenance(): Promise<CleanupResult> {
    const startTime = new Date();
    console.log('Starting scheduled maintenance at', startTime.toISOString());

    try {
      // Perform all cleanup operations
      const lobbiesCleanedUp = await this.cleanupExpiredLobbies();
      const gamesCleanedUp = await this.cleanupCompletedGames(24); // Clean games older than 24 hours
      const sessionsCleanedUp = await this.cleanupAbandonedSessions(2); // Clean sessions older than 2 hours
      
      // Archive completed games before cleaning them up
      const completedGameIds = await this.redis.smembers(RedisKeys.gamesByStatus('completed'));
      const gamesArchived = await this.archiveCompletedGames(completedGameIds);
      
      // Process cleanup queue
      const queueItemsProcessed = await this.processCleanupQueue(50);

      // Update last maintenance timestamp
      await this.redis.set(RedisKeys.lastCleanup(), Date.now().toString());

      const result: CleanupResult = {
        lobbiesCleanedUp,
        gamesCleanedUp,
        sessionsCleanedUp,
        gamesArchived,
        queueItemsProcessed,
        timestamp: startTime
      };

      console.log('Maintenance completed:', result);
      return result;
    } catch (error) {
      console.error('Error during scheduled maintenance:', error);
      throw error;
    }
  }

  async addToCleanupQueue(itemId: string, itemType: 'game' | 'lobby' | 'session'): Promise<void> {
    try {
      const queueItem = {
        id: itemId,
        type: itemType,
        timestamp: Date.now()
      };

      await this.redis.lpush(RedisKeys.cleanupQueue(), JSON.stringify(queueItem));
      
      // Limit queue size to prevent memory issues
      await this.redis.ltrim(RedisKeys.cleanupQueue(), 0, 999); // Keep only 1000 items
    } catch (error) {
      console.error('Error adding item to cleanup queue:', error);
      throw error;
    }
  }

  async processCleanupQueue(batchSize: number = 10): Promise<number> {
    let processedCount = 0;

    try {
      for (let i = 0; i < batchSize; i++) {
        const item = await this.redis.rpop(RedisKeys.cleanupQueue());
        if (!item) break;

        try {
          const queueItem = JSON.parse(item);
          
          switch (queueItem.type) {
            case 'game':
              await this.cleanupGameReferences(queueItem.id);
              break;
            case 'lobby':
              await this.deleteLobbyCompletely(queueItem.id);
              break;
            case 'session':
              await this.redis.del(RedisKeys.playerSession(queueItem.id));
              break;
            default:
              console.warn('Unknown cleanup queue item type:', queueItem.type);
          }
          
          processedCount++;
        } catch (error) {
          console.error('Error processing cleanup queue item:', error);
        }
      }

      if (processedCount > 0) {
        console.log(`Processed ${processedCount} cleanup queue items`);
      }
      
      return processedCount;
    } catch (error) {
      console.error('Error processing cleanup queue:', error);
      return processedCount;
    }
  }

  // Private helper methods
  private async deleteLobbyCompletely(lobbyId: string, subredditName?: string): Promise<void> {
    try {
      // Get lobby data if subredditName not provided
      if (!subredditName) {
        const lobbyData = await this.redis.hgetall(RedisKeys.lobby(lobbyId));
        if (lobbyData && lobbyData.subredditName) {
          subredditName = lobbyData.subredditName;
        }
      }

      // Remove from subreddit lobbies index
      if (subredditName) {
        await this.redis.srem(RedisKeys.subredditLobbies(subredditName), lobbyId);
      }

      // Delete all lobby-related keys
      await this.redis.del(RedisKeys.lobby(lobbyId));
      await this.redis.del(RedisKeys.activeLobbyPlayers(lobbyId));
      await this.redis.del(RedisKeys.lobbyExpiration(lobbyId));
    } catch (error) {
      console.error(`Error deleting lobby ${lobbyId}:`, error);
    }
  }

  private async deleteGameCompletely(gameId: string, gameSession: GameSession): Promise<void> {
    try {
      // Remove from all indexes
      await this.redis.srem(RedisKeys.activeGames(), gameId);
      await this.redis.srem(RedisKeys.gamesBySubreddit(gameSession.subredditName), gameId);
      await this.redis.srem(RedisKeys.gamesByStatus(gameSession.status), gameId);

      // Clean up player references
      for (const player of gameSession.players) {
        await this.redis.del(RedisKeys.playerActiveGame(player));
        await this.redis.del(RedisKeys.playerHand(gameId, player));
      }

      // Delete game data
      await this.redis.del(RedisKeys.game(gameId));
      await this.redis.del(RedisKeys.gameEvents(gameId));
      await this.redis.del(RedisKeys.gameState(gameId));
      await this.redis.del(RedisKeys.gameMetadata(gameId));
    } catch (error) {
      console.error(`Error deleting game ${gameId}:`, error);
    }
  }

  private async cleanupGameReferences(gameId: string): Promise<void> {
    try {
      // Remove from all possible indexes
      await this.redis.srem(RedisKeys.activeGames(), gameId);
      await this.redis.srem(RedisKeys.gamesByStatus('active'), gameId);
      await this.redis.srem(RedisKeys.gamesByStatus('completed'), gameId);
      await this.redis.srem(RedisKeys.gamesByStatus('cancelled'), gameId);
      await this.redis.srem(RedisKeys.gamesByStatus('waiting'), gameId);

      // Clean up game-related keys
      const gameKeys = await this.redis.keys(`*${gameId}*`);
      for (const key of gameKeys) {
        await this.redis.del(key);
      }
    } catch (error) {
      console.error(`Error cleaning up game references for ${gameId}:`, error);
    }
  }

  // Public utility methods for monitoring
  async getCleanupStats(): Promise<{
    activeGames: number;
    activeLobbies: number;
    queueSize: number;
    lastCleanup: Date | null;
  }> {
    try {
      const activeGames = await this.redis.scard(RedisKeys.activeGames());
      const queueSize = await this.redis.llen(RedisKeys.cleanupQueue());
      const lastCleanupTimestamp = await this.redis.get(RedisKeys.lastCleanup());
      
      // Count active lobbies
      const lobbyKeys = await this.redis.keys('lobby:*');
      const activeLobbies = lobbyKeys.filter((key: string) => 
        !key.includes(':players') && !key.includes(':expires')
      ).length;

      return {
        activeGames,
        activeLobbies,
        queueSize,
        lastCleanup: lastCleanupTimestamp ? new Date(parseInt(lastCleanupTimestamp)) : null
      };
    } catch (error) {
      console.error('Error getting cleanup stats:', error);
      return {
        activeGames: 0,
        activeLobbies: 0,
        queueSize: 0,
        lastCleanup: null
      };
    }
  }

  async shouldRunMaintenance(intervalHours: number = 6): Promise<boolean> {
    try {
      const lastCleanupTimestamp = await this.redis.get(RedisKeys.lastCleanup());
      
      if (!lastCleanupTimestamp) {
        return true; // Never run before
      }

      const lastCleanup = parseInt(lastCleanupTimestamp);
      const intervalMs = intervalHours * 60 * 60 * 1000;
      
      return (Date.now() - lastCleanup) > intervalMs;
    } catch (error) {
      console.error('Error checking maintenance schedule:', error);
      return false;
    }
  }
}
