// Backend configuration constants
export const GAME_CONSTANTS = {
  // Lobby settings
  DEFAULT_MAX_PLAYERS: 4,
  MIN_PLAYERS: 2,
  MAX_PLAYERS: 8,
  LOBBY_EXPIRATION_MINUTES: 30,
  
  // Game settings
  MAX_GAME_DURATION_HOURS: 2,
  TURN_TIMEOUT_SECONDS: 60,
  
  // Redis TTL values (in seconds)
  GAME_SESSION_TTL: 2 * 60 * 60, // 2 hours
  LOBBY_TTL: 30 * 60, // 30 minutes
  PLAYER_STATS_TTL: 30 * 24 * 60 * 60, // 30 days
  LEADERBOARD_TTL: 24 * 60 * 60, // 24 hours
  
  // API limits
  MAX_CONCURRENT_GAMES_PER_USER: 3,
  MAX_LOBBIES_PER_SUBREDDIT: 50,
  
  // Error retry settings
  MAX_RETRY_ATTEMPTS: 3,
  RETRY_DELAY_MS: 1000,
  
  // Notification settings
  ENABLE_TURN_NOTIFICATIONS: true,
  ENABLE_GAME_COMMENTS: true,
  ENABLE_POST_UPDATES: true
} as const;

export const API_ROUTES = {
  // User endpoints
  USER_PROFILE: '/api/user/profile',
  
  // Game endpoints
  GAMES_AVAILABLE: '/api/games/available',
  GAMES_CREATE: '/api/games/create',
  GAMES_JOIN: '/api/games/:gameId/join',
  GAMES_LEAVE: '/api/games/:gameId/leave',
  GAMES_STATE: '/api/games/:gameId/state',
  GAMES_START: '/api/games/:gameId/start',
  GAMES_PLAY_CARD: '/api/games/:gameId/play-card',
  GAMES_DRAW_CARD: '/api/games/:gameId/draw-card',
  GAMES_CALL_UNO: '/api/games/:gameId/call-uno',
  
  // Statistics endpoints
  STATS_PLAYER: '/api/stats/player/:username',
  STATS_LEADERBOARD: '/api/stats/leaderboard',
  STATS_ACHIEVEMENTS: '/api/stats/achievements/:username',
  
  // Admin endpoints
  ADMIN_CANCEL_GAME: '/api/admin/games/:gameId/cancel',
  ADMIN_GAME_LOGS: '/api/admin/games/:gameId/logs',
  ADMIN_BAN_USER: '/api/admin/users/:username/ban'
} as const;

export const REDIS_PREFIXES = {
  GAME: 'game',
  LOBBY: 'lobby',
  STATS: 'stats',
  LEADERBOARD: 'leaderboard',
  ACHIEVEMENTS: 'achievements',
  SESSION: 'session',
  ACTIVE_GAMES: 'games:active',
  EXPIRED_GAMES: 'games:expired'
} as const;
