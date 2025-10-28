// Statistics and leaderboard types
export interface PlayerStats {
  username: string;
  gamesPlayed: number;
  gamesWon: number;
  gamesLost: number;
  winPercentage: number;
  currentStreak: number;
  bestStreak: number;
  achievements: string[];
  lastPlayed: Date;
  totalScore: number;
  averageScore: number;
}

export interface LeaderboardEntry {
  username: string;
  wins: number;
  winPercentage: number;
  gamesPlayed: number;
  rank: number;
  totalScore: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt: Date;
}

export interface GameStatistics {
  totalGames: number;
  activeGames: number;
  totalPlayers: number;
  averageGameDuration: number;
  popularTimes: Record<string, number>;
}
