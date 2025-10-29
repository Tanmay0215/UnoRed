// Lobby management service implementation
import { LobbyManager } from './interfaces';
import { Lobby, LobbySettings } from '../../shared/types/lobby';
import { RedisKeys, serializeLobby, deserializeLobby } from '../models/RedisModels';
import { generateLobbyId } from '../utils/gameUtils';
import { GameError, ErrorCodes } from '../utils/errorUtils';

export class LobbyManagerService implements LobbyManager {
  constructor(private redis: any) { }

  async createLobby(subredditName: string, creatorUsername: string, settings: LobbySettings): Promise<Lobby> {
    const lobbyId = generateLobbyId();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + (30 * 60 * 1000)); // 30 minutes expiration

    const lobby: Lobby = {
      id: lobbyId,
      subredditName,
      creatorUsername,
      players: [creatorUsername],
      maxPlayers: settings.maxPlayers,
      settings,
      status: 'open',
      createdAt: now,
      expiresAt
    };

    const serializedLobby = serializeLobby(lobby);
    await this.redis.hmset(RedisKeys.lobby(lobbyId), serializedLobby);
    // Use hmset to add lobby ID to subreddit lobbies hash instead of sadd to set
    await this.redis.hmset(RedisKeys.subredditLobbies(subredditName), { [lobbyId]: '1' });

    // Set expiration
    await this.redis.expire(RedisKeys.lobby(lobbyId), 30 * 60);

    return lobby;
  }

  async getAvailableLobbies(subredditName: string): Promise<Lobby[]> {
    // Use hgetall to get all lobby IDs from a hash instead of smembers from a set
    const lobbyIdsHash = await this.redis.hgetall(RedisKeys.subredditLobbies(subredditName));
    const lobbyIds = Object.keys(lobbyIdsHash); // Get all field names as lobby IDs
    const lobbies: Lobby[] = [];

    for (const lobbyId of lobbyIds) {
      try {
        const lobbyData = await this.redis.hgetall(RedisKeys.lobby(lobbyId));
        if (lobbyData && lobbyData.id) {
          const lobby = deserializeLobby(lobbyData);

          // Filter out expired or started lobbies
          if (lobby.status === 'open' && new Date() < lobby.expiresAt) {
            lobbies.push(lobby);
          } else {
            // Clean up expired/started lobbies using hdel instead of srem
            await this.redis.hdel(RedisKeys.subredditLobbies(subredditName), lobbyId);
          }
        }
      } catch (error) {
        // Skip invalid lobby data and clean up using hdel
        await this.redis.hdel(RedisKeys.subredditLobbies(subredditName), lobbyId);
      }
    }

    return lobbies.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async addPlayerToLobby(lobbyId: string, username: string): Promise<void> {
    const lobbyData = await this.redis.hgetall(RedisKeys.lobby(lobbyId));
    if (!lobbyData || !lobbyData.id) {
      throw new GameError(ErrorCodes.LOBBY_NOT_FOUND, 'Lobby not found');
    }

    const lobby = deserializeLobby(lobbyData);

    if (new Date() > lobby.expiresAt) {
      throw new GameError(ErrorCodes.LOBBY_EXPIRED, 'Lobby has expired');
    }

    if (lobby.status !== 'open') {
      throw new GameError(ErrorCodes.LOBBY_FULL, 'Lobby is no longer accepting players');
    }

    if (lobby.players.length >= lobby.maxPlayers) {
      throw new GameError(ErrorCodes.LOBBY_FULL, 'Lobby is full');
    }

    if (!lobby.players.includes(username)) {
      lobby.players.push(username);

      // Update status if lobby is now full
      if (lobby.players.length >= lobby.maxPlayers) {
        lobby.status = 'full';
      }

      const serializedLobby = serializeLobby(lobby);
      await this.redis.hmset(RedisKeys.lobby(lobbyId), serializedLobby);
    }
  }

  async removePlayerFromLobby(lobbyId: string, username: string): Promise<void> {
    const lobbyData = await this.redis.hgetall(RedisKeys.lobby(lobbyId));
    if (!lobbyData || !lobbyData.id) {
      throw new GameError(ErrorCodes.LOBBY_NOT_FOUND, 'Lobby not found');
    }

    const lobby = deserializeLobby(lobbyData);
    const playerIndex = lobby.players.indexOf(username);

    if (playerIndex === -1) {
      return; // Player not in lobby
    }

    lobby.players.splice(playerIndex, 1);

    // If lobby creator left, delete the lobby
    if (username === lobby.creatorUsername || lobby.players.length === 0) {
      await this.deleteLobby(lobbyId);
      return;
    }

    // Update status if lobby is no longer full
    if (lobby.status === 'full' && lobby.players.length < lobby.maxPlayers) {
      lobby.status = 'open';
    }

    const serializedLobby = serializeLobby(lobby);
    await this.redis.hmset(RedisKeys.lobby(lobbyId), serializedLobby);
  }

  async startGameFromLobby(lobbyId: string): Promise<string> {
    const lobbyData = await this.redis.hgetall(RedisKeys.lobby(lobbyId));
    if (!lobbyData || !lobbyData.id) {
      throw new GameError(ErrorCodes.LOBBY_NOT_FOUND, 'Lobby not found');
    }

    const lobby = deserializeLobby(lobbyData);

    if (lobby.players.length < 2) {
      throw new GameError(ErrorCodes.INVALID_INPUT, 'Need at least 2 players to start game');
    }

    // Mark lobby as started
    lobby.status = 'started';
    const serializedLobby = serializeLobby(lobby);
    await this.redis.hmset(RedisKeys.lobby(lobbyId), serializedLobby);

    // Remove from available lobbies using hdel instead of srem
    await this.redis.hdel(RedisKeys.subredditLobbies(lobby.subredditName), lobbyId);

    // Create actual game session using the same ID as the lobby for simplicity
    // This allows us to transition from lobby to game seamlessly
    return lobbyId;
  }

  async getLobby(lobbyId: string): Promise<Lobby | null> {
    const lobbyData = await this.redis.hgetall(RedisKeys.lobby(lobbyId));
    if (!lobbyData || !lobbyData.id) {
      return null;
    }

    return deserializeLobby(lobbyData);
  }

  async deleteLobby(lobbyId: string): Promise<void> {
    const lobbyData = await this.redis.hgetall(RedisKeys.lobby(lobbyId));
    if (lobbyData && lobbyData.subredditName) {
      // Use hdel instead of srem to remove from subreddit lobbies hash
      await this.redis.hdel(RedisKeys.subredditLobbies(lobbyData.subredditName), lobbyId);
    }

    await this.redis.del(RedisKeys.lobby(lobbyId));
    await this.redis.del(RedisKeys.activeLobbyPlayers(lobbyId));
  }
}
