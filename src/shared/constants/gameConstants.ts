import { UnoColor } from '../types/api';

// Game Rules Constants
export const GAME_RULES = {
  MIN_PLAYERS: 2,
  MAX_PLAYERS: 10,
  INITIAL_HAND_SIZE: 7,
  MAX_DRAW_PENALTY: 4,
  UNO_CALL_TIMEOUT: 3000, // 3 seconds to call UNO after playing second-to-last card
} as const;

// Card Type Constants
export const CARD_TYPES = {
  NUMBER: 'number',
  SKIP: 'skip',
  REVERSE: 'reverse',
  DRAW2: 'draw2',
  WILD: 'wild',
  WILD_DRAW4: 'wild_draw4',
} as const;

// UNO Colors
export const UNO_COLORS: UnoColor[] = ['red', 'blue', 'green', 'yellow'];

// Card Distribution (standard UNO deck)
export const CARD_DISTRIBUTION = {
  // Number cards: 0-9 for each color
  // 0: 1 per color, 1-9: 2 per color
  NUMBER_CARDS: {
    0: 1, // One zero per color
    1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2, 7: 2, 8: 2, 9: 2, // Two of each 1-9 per color
  },
  // Action cards: 2 per color
  ACTION_CARDS: {
    SKIP: 2,
    REVERSE: 2,
    DRAW2: 2,
  },
  // Wild cards: 4 total each
  WILD_CARDS: {
    WILD: 4,
    WILD_DRAW4: 4,
  },
} as const;

// Game State Constants
export const GAME_PHASES = {
  LOBBY: 'lobby',
  PLAYING: 'playing',
  FINISHED: 'finished',
} as const;

export const GAME_DIRECTIONS = {
  CLOCKWISE: 'clockwise',
  COUNTERCLOCKWISE: 'counterclockwise',
} as const;

// UI Constants
export const SCREEN_TYPES = {
  LOBBY: 'lobby',
  GAME: 'game',
  POST_GAME: 'post-game',
} as const;

// Animation Durations (in milliseconds)
export const ANIMATION_DURATIONS = {
  FAST: 150,
  NORMAL: 250,
  SLOW: 350,
  CARD_PLAY: 300,
  TURN_HIGHLIGHT: 1000,
  SHAKE: 500,
  CELEBRATE: 600,
} as const;

// Touch and Responsive Constants
export const RESPONSIVE = {
  MOBILE_BREAKPOINT: 768,
  TABLET_BREAKPOINT: 1024,
  MIN_TOUCH_TARGET: 44, // pixels
  CARD_ASPECT_RATIO: 5 / 7,
} as const;

// API Endpoints
export const API_ENDPOINTS = {
  USER_PROFILE: '/api/user/profile',
  GAMES_AVAILABLE: '/api/games/available',
  GAMES_CREATE: '/api/games/create',
  GAMES_JOIN: (gameId: string) => `/api/games/${gameId}/join`,
  GAMES_STATE: (gameId: string) => `/api/games/${gameId}/state`,
  GAMES_PLAY_CARD: (gameId: string) => `/api/games/${gameId}/play-card`,
  GAMES_DRAW_CARD: (gameId: string) => `/api/games/${gameId}/draw-card`,
  GAMES_CALL_UNO: (gameId: string) => `/api/games/${gameId}/call-uno`,
  GAMES_LEAVE: (gameId: string) => `/api/games/${gameId}/leave`,
  GAMES_START: (gameId: string) => `/api/games/${gameId}/start`,
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection and try again.',
  INVALID_MOVE: 'Invalid move. Please select a valid card.',
  GAME_FULL: 'This game is full. Please try another game.',
  GAME_NOT_FOUND: 'Game not found. It may have ended or been removed.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  SERVER_ERROR: 'Server error. Please try again later.',
  TIMEOUT: 'Request timed out. Please try again.',
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  GAME_CREATED: 'Game created successfully!',
  GAME_JOINED: 'Joined game successfully!',
  CARD_PLAYED: 'Card played successfully!',
  UNO_CALLED: 'UNO called successfully!',
} as const;

// Color Display Names
export const COLOR_DISPLAY_NAMES: Record<UnoColor, string> = {
  red: 'Red',
  blue: 'Blue',
  green: 'Green',
  yellow: 'Yellow',
} as const;

// Card Display Symbols
export const CARD_SYMBOLS = {
  SKIP: '⊘',
  REVERSE: '⟲',
  DRAW2: '+2',
  WILD: 'W',
  WILD_DRAW4: '+4',
} as const;

// Game Status Display Names
export const GAME_STATUS_DISPLAY = {
  waiting: 'Waiting for players',
  starting: 'Starting soon',
  full: 'Game full',
  playing: 'In progress',
  finished: 'Finished',
} as const;
