# Design Document

## Overview

The UNO server backend is designed as a RESTful API service built on Express.js within the Devvit platform. It serves as the central orchestrator for multiplayer UNO games, managing game state, player interactions, and Reddit integration. The backend follows a modular architecture with clear separation of concerns between game logic, data persistence, Reddit integration, and API endpoints.

The system leverages Devvit's built-in capabilities including Redis for state management, Reddit API for user authentication and notifications, and the web framework for hosting the game within Reddit posts. The design prioritizes scalability, reliability, and maintainability while ensuring seamless integration with both the game engine and client UI components.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph "Reddit Platform"
        RP[Reddit Post/UI]
        RU[Reddit Users]
    end
    
    subgraph "Devvit Backend"
        API[Express API Layer]
        GM[Game Manager]
        LM[Lobby Manager]
        NM[Notification Manager]
        SM[Statistics Manager]
        
        subgraph "Data Layer"
            Redis[(Redis Storage)]
        end
        
        subgraph "External Dependencies"
            GE[Game Engine]
            RA[Reddit API]
        end
    end
    
    RU --> RP
    RP --> API
    API --> GM
    API --> LM
    API --> NM
    API --> SM
    
    GM --> GE
    GM --> Redis
    LM --> Redis
    SM --> Redis
    NM --> RA
    
    Redis --> GM
    Redis --> LM
    Redis --> SM
```

### Component Architecture

The backend is structured into distinct layers:

1. **API Layer**: Express.js routes handling HTTP requests and responses
2. **Service Layer**: Business logic managers for different game aspects
3. **Data Layer**: Redis-based persistence with structured data models
4. **Integration Layer**: Interfaces to external systems (Game Engine, Reddit API)

### Data Flow

1. **Game Creation**: User triggers game creation → API validates → Lobby Manager creates lobby → Redis stores state → Reddit post created
2. **Player Actions**: User action → API validates → Game Manager processes → Game Engine validates → State updated → Response sent to client
3. **Game State Sync**: Client polls for game state updates via API calls
4. **Game Completion**: Game ends → Statistics updated → Leaderboard recalculated → Cleanup performed

## Components and Interfaces

### API Endpoints

#### Game Management Endpoints
- `POST /api/games/create` - Create new game lobby
- `POST /api/games/{gameId}/join` - Join existing game
- `POST /api/games/{gameId}/leave` - Leave game
- `GET /api/games/{gameId}/state` - Get current game state
- `POST /api/games/{gameId}/actions` - Submit game action (play card, draw, etc.)

#### Lobby Management Endpoints
- `GET /api/lobbies` - List available lobbies
- `GET /api/lobbies/{lobbyId}` - Get lobby details
- `DELETE /api/lobbies/{lobbyId}` - Cancel lobby (moderator only)

#### Statistics Endpoints
- `GET /api/stats/player/{username}` - Get player statistics
- `GET /api/stats/leaderboard` - Get subreddit leaderboard
- `GET /api/stats/achievements/{username}` - Get player achievements

#### Administrative Endpoints
- `POST /api/admin/games/{gameId}/cancel` - Cancel game (moderator)
- `GET /api/admin/games/{gameId}/logs` - Get game logs (moderator)
- `POST /api/admin/users/{username}/ban` - Ban user from games (moderator)

### Service Components

#### GameManager
```typescript
interface GameManager {
  createGame(subredditName: string, creatorUsername: string): Promise<Game>;
  joinGame(gameId: string, username: string): Promise<GameState>;
  processAction(gameId: string, username: string, action: GameAction): Promise<GameState>;
  getGameState(gameId: string): Promise<GameState>;
  endGame(gameId: string, reason: EndGameReason): Promise<GameResult>;
}
```

#### LobbyManager
```typescript
interface LobbyManager {
  createLobby(subredditName: string, settings: LobbySettings): Promise<Lobby>;
  getAvailableLobbies(subredditName: string): Promise<Lobby[]>;
  addPlayerToLobby(lobbyId: string, username: string): Promise<void>;
  removePlayerFromLobby(lobbyId: string, username: string): Promise<void>;
  startGameFromLobby(lobbyId: string): Promise<string>; // returns gameId
}
```

#### NotificationManager
```typescript
interface NotificationManager {
  updateGamePost(gameId: string, gameState: GameState): Promise<void>;
  sendRedditMessage(username: string, message: string): Promise<void>;
  createGameComment(gameId: string, event: GameEvent): Promise<void>;
}
```

#### StatisticsManager
```typescript
interface StatisticsManager {
  updatePlayerStats(username: string, gameResult: PlayerGameResult): Promise<void>;
  getPlayerStats(username: string): Promise<PlayerStats>;
  getLeaderboard(subredditName: string, limit?: number): Promise<LeaderboardEntry[]>;
  recordAchievement(username: string, achievement: Achievement): Promise<void>;
}
```

### Game Engine Integration

The backend integrates with the game engine through a well-defined interface:

```typescript
interface GameEngineAdapter {
  initializeGame(players: string[]): GameEngineState;
  validateAction(state: GameEngineState, playerId: string, action: GameAction): boolean;
  processAction(state: GameEngineState, playerId: string, action: GameAction): GameEngineState;
  isGameComplete(state: GameEngineState): boolean;
  getWinner(state: GameEngineState): string | null;
  getCurrentPlayer(state: GameEngineState): string;
}
```

## Data Models

### Redis Data Structure

#### Game State Storage
```
Key: game:{gameId}
Value: {
  id: string,
  subredditName: string,
  players: string[],
  currentPlayer: string,
  gameEngineState: object,
  status: 'waiting' | 'active' | 'completed' | 'cancelled',
  createdAt: timestamp,
  updatedAt: timestamp,
  settings: GameSettings
}
```

#### Lobby Storage
```
Key: lobby:{lobbyId}
Value: {
  id: string,
  subredditName: string,
  creatorUsername: string,
  players: string[],
  maxPlayers: number,
  settings: LobbySettings,
  status: 'open' | 'full' | 'started',
  createdAt: timestamp,
  expiresAt: timestamp
}
```

#### Player Statistics
```
Key: stats:player:{username}
Value: {
  username: string,
  gamesPlayed: number,
  gamesWon: number,
  gamesLost: number,
  winPercentage: number,
  currentStreak: number,
  bestStreak: number,
  achievements: string[],
  lastPlayed: timestamp
}
```

#### Leaderboard Storage
```
Key: leaderboard:{subredditName}
Value: [
  {
    username: string,
    wins: number,
    winPercentage: number,
    gamesPlayed: number,
    rank: number
  }
]
```

### TypeScript Interfaces

#### Core Game Types
```typescript
interface GameState {
  gameId: string;
  players: Player[];
  currentPlayer: string;
  gamePhase: 'lobby' | 'playing' | 'finished';
  winner?: string;
  lastAction?: GameAction;
  engineState: any; // Game engine specific state
}

interface Player {
  username: string;
  handSize: number;
  isActive: boolean;
  hasCalledUno: boolean;
}

interface GameAction {
  type: 'play_card' | 'draw_card' | 'call_uno' | 'skip_turn';
  playerId: string;
  cardId?: string;
  chosenColor?: 'red' | 'blue' | 'green' | 'yellow';
}
```

#### Lobby and Settings Types
```typescript
interface Lobby {
  id: string;
  subredditName: string;
  creatorUsername: string;
  players: string[];
  maxPlayers: number;
  settings: LobbySettings;
  status: LobbyStatus;
  createdAt: Date;
  expiresAt: Date;
}

interface LobbySettings {
  maxPlayers: number;
  isPrivate: boolean;
  allowSpectators: boolean;
  turnTimeLimit: number; // seconds
  customRules?: CustomRules;
}
```

## Error Handling

### Error Categories

1. **Validation Errors**: Invalid input data, malformed requests
2. **Business Logic Errors**: Invalid game moves, unauthorized actions
3. **System Errors**: Redis failures, Reddit API failures
4. **Network Errors**: Timeout, connection issues

### Error Response Format

```typescript
interface ErrorResponse {
  status: 'error';
  code: string;
  message: string;
  details?: any;
  timestamp: string;
}
```

### Error Handling Strategy

1. **Input Validation**: Use middleware to validate all incoming requests
2. **Graceful Degradation**: Continue operation with reduced functionality when possible
3. **Retry Logic**: Implement exponential backoff for transient failures
4. **Circuit Breaker**: Prevent cascade failures by temporarily disabling failing services
5. **Logging**: Comprehensive error logging for debugging and monitoring

### Specific Error Scenarios

- **Redis Connection Failure**: Retry with exponential backoff, fallback to in-memory cache
- **Game Engine Errors**: Validate inputs before calling engine, handle engine exceptions
- **Reddit API Rate Limits**: Implement request queuing and rate limiting
- **Concurrent Modifications**: Use Redis transactions and optimistic locking

## Real-time Communication Strategy

Since Devvit operates on a serverless request/response model without websockets, real-time updates are achieved through:

### Client Polling
- **Game State Polling**: Client periodically calls `GET /api/games/{gameId}/state` to check for updates
- **Optimized Polling**: Use conditional requests with ETags to minimize bandwidth
- **Adaptive Intervals**: Increase polling frequency during active turns, decrease during waiting

### Reddit Integration for Notifications
- **Post Updates**: Update the Reddit post content to reflect current game state
- **Comment Notifications**: Create comments for major game events (player joins, game starts, winner)
- **Direct Messages**: Send Reddit DMs for turn notifications and important updates

### State Management
- **Optimistic Updates**: Client can show immediate feedback while waiting for server confirmation
- **Conflict Resolution**: Handle cases where multiple players act simultaneously
- **State Versioning**: Include version numbers in game state to detect conflicts
