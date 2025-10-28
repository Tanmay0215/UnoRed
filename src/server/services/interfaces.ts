// Service interfaces for dependency injection and testing
import { GameSession, Lobby, LobbySettings } from '../../shared/types/lobby';
import { GameAction, GameResult, EndGameReason, PlayerGameResult, GameEvent } from '../../shared/types/game';
import { PlayerStats, LeaderboardEntry, Achievement } from '../../shared/types/stats';
import { UnoGameState } from '../../shared/types/api';

export interface GameManager {
  createGame(subredditName: string, creatorUsername: string, settings: LobbySettings): Promise<GameSession>;
  joinGame(gameId: string, username: string): Promise<UnoGameState>;
  processAction(gameId: string, username: string, action: GameAction): Promise<UnoGameState>;
  getGameState(gameId: string): Promise<UnoGameState>;
  endGame(gameId: string, reason: EndGameReason, winner?: string): Promise<GameResult>;
  getPlayerHand(gameId: string, playerId: string): Promise<any[]>;
  startGameFromLobby(lobbyId: string, lobby: any): Promise<GameSession>;
}

export interface LobbyManager {
  createLobby(subredditName: string, creatorUsername: string, settings: LobbySettings): Promise<Lobby>;
  getAvailableLobbies(subredditName: string): Promise<Lobby[]>;
  addPlayerToLobby(lobbyId: string, username: string): Promise<void>;
  removePlayerFromLobby(lobbyId: string, username: string): Promise<void>;
  startGameFromLobby(lobbyId: string): Promise<string>; // returns gameId
  getLobby(lobbyId: string): Promise<Lobby | null>;
  deleteLobby(lobbyId: string): Promise<void>;
}

export interface NotificationManager {
  updateGamePost(gameId: string, gameState: UnoGameState): Promise<void>;
  sendRedditMessage(username: string, message: string): Promise<void>;
  createGameComment(gameId: string, event: GameEvent): Promise<void>;
  notifyPlayerTurn(gameId: string, playerId: string): Promise<void>;
}

export interface StatisticsManager {
  updatePlayerStats(username: string, gameResult: PlayerGameResult): Promise<void>;
  getPlayerStats(username: string): Promise<PlayerStats>;
  getLeaderboard(subredditName: string, limit?: number): Promise<LeaderboardEntry[]>;
  recordAchievement(username: string, achievement: Achievement): Promise<void>;
  getPlayerAchievements(username: string): Promise<Achievement[]>;
}

export interface GameEngineAdapter {
  initializeGame(players: string[]): any;
  validateAction(state: any, playerId: string, action: GameAction): boolean;
  processAction(state: any, playerId: string, action: GameAction): any;
  isGameComplete(state: any): boolean;
  getWinner(state: any): string | null;
  getCurrentPlayer(state: any): string;
  getPlayerHand(state: any, playerId: string): any[];
}

export interface CleanupManager {
  cleanupExpiredLobbies(): Promise<number>;
  cleanupCompletedGames(olderThanHours?: number): Promise<number>;
  cleanupAbandonedSessions(olderThanHours?: number): Promise<number>;
  archiveCompletedGames(gameIds: string[]): Promise<number>;
  performScheduledMaintenance(): Promise<CleanupResult>;
  addToCleanupQueue(itemId: string, itemType: 'game' | 'lobby' | 'session'): Promise<void>;
  processCleanupQueue(batchSize?: number): Promise<number>;
}

export interface CleanupResult {
  lobbiesCleanedUp: number;
  gamesCleanedUp: number;
  sessionsCleanedUp: number;
  gamesArchived: number;
  queueItemsProcessed: number;
  timestamp: Date;
}
