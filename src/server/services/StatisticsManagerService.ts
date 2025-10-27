// Statistics management service implementation
import { StatisticsManager } from './interfaces';
import { PlayerGameResult } from '../../shared/types/game';
import { PlayerStats, LeaderboardEntry, Achievement } from '../../shared/types/stats';
import { RedisKeys, serializePlayerStats, deserializePlayerStats } from '../models/RedisModels';

export class StatisticsManagerService implements StatisticsManager {
  constructor(private redis: any) {}

  async updatePlayerStats(username: string, gameResult: PlayerGameResult): Promise<void> {
    const statsKey = RedisKeys.playerStats(username);
    const existingData = await this.redis.hgetall(statsKey);
    
    let stats: PlayerStats;
    
    if (existingData && existingData.username) {
      stats = deserializePlayerStats(existingData);
    } else {
      // Initialize new player stats
      stats = {
        username,
        gamesPlayed: 0,
        gamesWon: 0,
        gamesLost: 0,
        winPercentage: 0,
        currentStreak: 0,
        bestStreak: 0,
        achievements: [],
        lastPlayed: new Date(),
        totalScore: 0,
        averageScore: 0
      };
    }

    // Update stats based on game result
    stats.gamesPlayed++;
    stats.totalScore += gameResult.score;
    stats.averageScore = stats.totalScore / stats.gamesPlayed;
    stats.lastPlayed = new Date();

    if (gameResult.won) {
      stats.gamesWon++;
      stats.currentStreak++;
      if (stats.currentStreak > stats.bestStreak) {
        stats.bestStreak = stats.currentStreak;
      }
    } else {
      stats.gamesLost++;
      stats.currentStreak = 0;
    }

    stats.winPercentage = (stats.gamesWon / stats.gamesPlayed) * 100;

    // Save updated stats
    const serializedStats = serializePlayerStats(stats);
    await this.redis.hset(statsKey, serializedStats);

    // Update leaderboard
    await this.updateLeaderboard(username, stats);
  }

  async getPlayerStats(username: string): Promise<PlayerStats> {
    const statsData = await this.redis.hgetall(RedisKeys.playerStats(username));
    
    if (!statsData || !statsData.username) {
      // Return default stats for new player
      return {
        username,
        gamesPlayed: 0,
        gamesWon: 0,
        gamesLost: 0,
        winPercentage: 0,
        currentStreak: 0,
        bestStreak: 0,
        achievements: [],
        lastPlayed: new Date(),
        totalScore: 0,
        averageScore: 0
      };
    }

    return deserializePlayerStats(statsData);
  }

  async getLeaderboard(subredditName: string, limit: number = 10): Promise<LeaderboardEntry[]> {
    const leaderboardKey = RedisKeys.leaderboard(subredditName);
    const leaderboardData = await this.redis.get(leaderboardKey);
    
    if (!leaderboardData) {
      return [];
    }

    const leaderboard: LeaderboardEntry[] = JSON.parse(leaderboardData);
    return leaderboard.slice(0, limit);
  }

  async recordAchievement(username: string, achievement: Achievement): Promise<void> {
    const achievementsKey = RedisKeys.playerAchievements(username);
    const existingAchievements = await this.redis.get(achievementsKey);
    
    let achievements: Achievement[] = [];
    if (existingAchievements) {
      achievements = JSON.parse(existingAchievements);
    }

    // Check if achievement already exists
    const existingAchievement = achievements.find(a => a.id === achievement.id);
    if (!existingAchievement) {
      achievements.push(achievement);
      await this.redis.set(achievementsKey, JSON.stringify(achievements));

      // Also update the achievements list in player stats
      const stats = await this.getPlayerStats(username);
      if (!stats.achievements.includes(achievement.id)) {
        stats.achievements.push(achievement.id);
        const serializedStats = serializePlayerStats(stats);
        await this.redis.hset(RedisKeys.playerStats(username), serializedStats);
      }
    }
  }

  async getPlayerAchievements(username: string): Promise<Achievement[]> {
    const achievementsKey = RedisKeys.playerAchievements(username);
    const achievementsData = await this.redis.get(achievementsKey);
    
    if (!achievementsData) {
      return [];
    }

    return JSON.parse(achievementsData);
  }

  private async updateLeaderboard(username: string, stats: PlayerStats): Promise<void> {
    // For now, we'll implement a simple global leaderboard
    // In a real implementation, this would be subreddit-specific
    const leaderboardKey = RedisKeys.leaderboard('global');
    const leaderboardData = await this.redis.get(leaderboardKey);
    
    let leaderboard: LeaderboardEntry[] = [];
    if (leaderboardData) {
      leaderboard = JSON.parse(leaderboardData);
    }

    // Update or add player entry
    const existingEntryIndex = leaderboard.findIndex(entry => entry.username === username);
    const newEntry: LeaderboardEntry = {
      username,
      wins: stats.gamesWon,
      winPercentage: stats.winPercentage,
      gamesPlayed: stats.gamesPlayed,
      rank: 0, // Will be calculated after sorting
      totalScore: stats.totalScore
    };

    if (existingEntryIndex >= 0) {
      leaderboard[existingEntryIndex] = newEntry;
    } else {
      leaderboard.push(newEntry);
    }

    // Sort by wins (descending), then by win percentage (descending)
    leaderboard.sort((a, b) => {
      if (a.wins !== b.wins) {
        return b.wins - a.wins;
      }
      return b.winPercentage - a.winPercentage;
    });

    // Assign ranks
    leaderboard.forEach((entry, index) => {
      entry.rank = index + 1;
    });

    // Keep only top 100 entries
    leaderboard = leaderboard.slice(0, 100);

    await this.redis.set(leaderboardKey, JSON.stringify(leaderboard));
  }
}
