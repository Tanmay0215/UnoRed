# UNO Game Engine Design Document

## Overview

The UNO Game Engine is a pure TypeScript module that implements all core UNO gameplay mechanics. It operates independently of UI frameworks or platform-specific APIs, making it suitable for integration with Reddit Devvit, web applications, or other platforms. The engine follows functional programming principles where possible and maintains immutable game state through controlled mutations.

The engine is designed to support both real-time and asynchronous gameplay, making it ideal for Reddit's community game environment where players may join and leave at different times.

## Architecture

### Core Design Principles

1. **Pure Game Logic**: No dependencies on UI, networking, or platform-specific APIs
2. **Immutable State**: Game state changes only through controlled engine methods
3. **Serializable**: Complete game state can be exported/imported as JSON
4. **Event-Driven**: Actions produce events that can be consumed by external systems
5. **Deterministic**: Same inputs always produce same outputs for testing and replay

### Module Structure

```
src/game-engine/
├── types/
│   ├── card.ts          # Card type definitions
│   ├── player.ts        # Player type definitions
│   ├── game-state.ts    # Game state interfaces
│   └── events.ts        # Game event types
├── core/
│   ├── deck.ts          # Deck management and card operations
│   ├── rules.ts         # UNO rule validation logic
│   ├── turn-manager.ts  # Turn progression and direction
│   └── scoring.ts       # Point calculation and game end logic
├── engine/
│   └── uno-engine.ts    # Main game engine class
├── utils/
│   ├── card-utils.ts    # Card matching and validation utilities
│   └── serialization.ts # State export/import functions
└── index.ts             # Public API exports
```

## Components and Interfaces

### Card System

```typescript
interface UnoCard {
  id: string;
  color: CardColor | null; // null for wild cards
  type: CardType;
  value: number | null; // null for action cards
}

enum CardColor {
  RED = 'red',
  BLUE = 'blue',
  GREEN = 'green',
  YELLOW = 'yellow'
}

enum CardType {
  NUMBER = 'number',
  SKIP = 'skip',
  REVERSE = 'reverse',
  DRAW_TWO = 'draw_two',
  WILD = 'wild',
  WILD_DRAW_FOUR = 'wild_draw_four'
}
```

### Player Management

```typescript
interface Player {
  id: string;
  name: string;
  hand: UnoCard[];
  hasCalledUno: boolean;
  score: number;
}

interface PlayerAction {
  playerId: string;
  type: ActionType;
  card?: UnoCard;
  chosenColor?: CardColor;
}
```

### Game State

```typescript
interface GameState {
  id: string;
  players: Player[];
  currentPlayerIndex: number;
  direction: TurnDirection;
  drawPile: UnoCard[];
  discardPile: UnoCard[];
  status: GameStatus;
  winner: string | null;
  lastAction: PlayerAction | null;
  pendingEffects: GameEffect[];
  createdAt: Date;
  updatedAt: Date;
}

enum GameStatus {
  WAITING_FOR_PLAYERS = 'waiting_for_players',
  ACTIVE = 'active',
  COMPLETED = 'completed',
  PAUSED = 'paused'
}
```

### Game Engine Interface

```typescript
class UnoGameEngine {
  // Game lifecycle
  static createGame(gameId: string): GameState;
  static addPlayer(gameState: GameState, player: Omit<Player, 'hand' | 'hasCalledUno' | 'score'>): GameState;
  static startGame(gameState: GameState): GameState;
  
  // Core gameplay
  static playCard(gameState: GameState, playerId: string, card: UnoCard, chosenColor?: CardColor): GameActionResult;
  static drawCard(gameState: GameState, playerId: string): GameActionResult;
  static callUno(gameState: GameState, playerId: string): GameActionResult;
  static challengeUno(gameState: GameState, challengerId: string, targetId: string): GameActionResult;
  
  // State queries
  static getCurrentPlayer(gameState: GameState): Player;
  static getValidMoves(gameState: GameState, playerId: string): UnoCard[];
  static canPlayCard(gameState: GameState, card: UnoCard): boolean;
  static getGameStatus(gameState: GameState): GameStatusInfo;
  
  // Serialization
  static exportState(gameState: GameState): string;
  static importState(serializedState: string): GameState;
}
```

## Data Models

### Deck Composition

Standard UNO deck contains 108 cards:
- **Number Cards (76)**: 0-9 in each color (Red, Blue, Green, Yellow)
  - One 0 per color (4 cards)
  - Two of each 1-9 per color (72 cards)
- **Action Cards (24)**: 
  - Skip: 2 per color (8 cards)
  - Reverse: 2 per color (8 cards)
  - Draw Two: 2 per color (8 cards)
- **Wild Cards (8)**:
  - Wild: 4 cards
  - Wild Draw Four: 4 cards

### Game Flow State Machine

```mermaid
stateDiagram-v2
    [*] --> WaitingForPlayers
    WaitingForPlayers --> Active : startGame()
    Active --> PlayerTurn : nextTurn()
    PlayerTurn --> CardPlayed : playCard()
    PlayerTurn --> CardDrawn : drawCard()
    CardPlayed --> ActionEffect : if action card
    CardPlayed --> NextPlayer : if number/wild
    ActionEffect --> NextPlayer : effect resolved
    CardDrawn --> NextPlayer : turn complete
    NextPlayer --> PlayerTurn : game continues
    NextPlayer --> Completed : player wins
    Active --> Paused : pauseGame()
    Paused --> Active : resumeGame()
    Completed --> [*]
```

### Turn Management Logic

```typescript
interface TurnManager {
  getCurrentPlayer(gameState: GameState): Player;
  getNextPlayer(gameState: GameState): Player;
  advanceTurn(gameState: GameState, skipCount?: number): GameState;
  reversDirection(gameState: GameState): GameState;
}
```

## Error Handling

### Validation Strategy

1. **Input Validation**: All public methods validate parameters before processing
2. **Game State Validation**: Ensure game state is valid before mutations
3. **Rule Enforcement**: Validate moves against UNO rules before applying
4. **Graceful Degradation**: Invalid actions return error results without crashing

### Error Types

```typescript
enum GameErrorType {
  INVALID_PLAYER = 'invalid_player',
  INVALID_CARD = 'invalid_card',
  INVALID_MOVE = 'invalid_move',
  GAME_NOT_ACTIVE = 'game_not_active',
  PLAYER_NOT_FOUND = 'player_not_found',
  INSUFFICIENT_CARDS = 'insufficient_cards',
  INVALID_STATE = 'invalid_state'
}

interface GameError {
  type: GameErrorType;
  message: string;
  context?: Record<string, any>;
}

type GameActionResult = {
  success: true;
  gameState: GameState;
  events: GameEvent[];
} | {
  success: false;
  error: GameError;
  gameState: GameState; // unchanged state
};
```

## Testing Strategy

### Unit Testing Approach

1. **Pure Function Testing**: Test all rule validation and card logic functions
2. **State Transition Testing**: Verify game state changes for all actions
3. **Edge Case Coverage**: Test boundary conditions and error scenarios
4. **Serialization Testing**: Ensure state export/import maintains integrity

### Test Categories

```typescript
describe('UnoGameEngine', () => {
  describe('Game Initialization', () => {
    // Test game creation, player addition, deck shuffling
  });
  
  describe('Card Play Validation', () => {
    // Test valid/invalid card plays, color matching, number matching
  });
  
  describe('Action Card Effects', () => {
    // Test skip, reverse, draw two, wild cards
  });
  
  describe('Turn Management', () => {
    // Test turn progression, direction changes, player skipping
  });
  
  describe('UNO Call Mechanics', () => {
    // Test UNO declaration, penalties, challenges
  });
  
  describe('Game End Conditions', () => {
    // Test win detection, scoring, final state
  });
  
  describe('State Serialization', () => {
    // Test export/import, state integrity
  });
});
```

### Mock Data Generation

```typescript
class GameTestUtils {
  static createTestGame(playerCount: number = 4): GameState;
  static createTestPlayer(id: string, cardCount: number = 7): Player;
  static createTestCard(color: CardColor, type: CardType): UnoCard;
  static simulateGameToNearEnd(gameState: GameState): GameState;
}
```

## Performance Considerations

### Optimization Strategies

1. **Immutable Updates**: Use structural sharing to minimize memory allocation
2. **Lazy Evaluation**: Calculate derived state only when needed
3. **Event Batching**: Group related events to reduce processing overhead
4. **State Caching**: Cache frequently accessed computed values

### Memory Management

- **Card Pooling**: Reuse card objects across games to reduce GC pressure
- **State Snapshots**: Implement efficient state diffing for undo/redo
- **Event Cleanup**: Remove processed events to prevent memory leaks

### Scalability Targets

- Support up to 10 players per game (UNO house rule variant)
- Handle 1000+ concurrent games in memory
- State serialization/deserialization under 10ms
- Move validation under 1ms per action

## Integration Points

### Reddit Devvit Integration

```typescript
// Example integration with Devvit backend
interface DevvitGameAdapter {
  saveGameState(gameId: string, state: GameState): Promise<void>;
  loadGameState(gameId: string): Promise<GameState>;
  notifyPlayers(gameId: string, events: GameEvent[]): Promise<void>;
  updateLeaderboard(playerId: string, score: number): Promise<void>;
}
```

### Event System for External Integration

```typescript
interface GameEvent {
  type: GameEventType;
  gameId: string;
  playerId?: string;
  timestamp: Date;
  data: Record<string, any>;
}

enum GameEventType {
  GAME_STARTED = 'game_started',
  CARD_PLAYED = 'card_played',
  CARD_DRAWN = 'card_drawn',
  TURN_CHANGED = 'turn_changed',
  UNO_CALLED = 'uno_called',
  GAME_WON = 'game_won',
  PLAYER_JOINED = 'player_joined',
  PLAYER_LEFT = 'player_left'
}
```

This design provides a robust foundation for the UNO game engine that can be easily integrated with the Reddit Devvit backend and UI components while maintaining clean separation of concerns and testability.