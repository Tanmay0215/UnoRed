# UNO UI/UX Design Document

## Overview

The UNO UI/UX component provides an interactive, visually engaging interface for the multiplayer UNO game within Reddit posts. Built using React and Devvit's web framework, the interface delivers a native Reddit experience while maintaining the classic UNO game feel. The design emphasizes mobile-first responsive design, smooth animations, and clear visual feedback to create an engaging gaming experience.

## Architecture

### Component Hierarchy

```
App
├── GameProvider (Context for game state)
├── ThemeProvider (Reddit theme integration)
└── Router
    ├── LobbyScreen
    │   ├── CreateGameForm
    │   ├── GameLobbyList
    │   └── PlayerList
    ├── GameScreen
    │   ├── GameHeader
    │   ├── GameBoard
    │   │   ├── DiscardPile
    │   │   ├── DrawPile
    │   │   └── PlayerIndicator
    │   ├── PlayerHand
    │   ├── ActionPanel
    │   └── GameStatus
    └── PostGameScreen
        ├── WinnerDisplay
        ├── GameStats
        └── ActionButtons
```

### State Management

- **GameContext**: Centralized game state management using React Context
- **Local State**: Component-specific UI state (animations, form inputs)
- **Server Sync**: Real-time synchronization with backend via API calls

### Responsive Design Strategy

- **Mobile-First**: Base styles optimized for mobile screens (320px+)
- **Breakpoints**: 
  - Mobile: 320px - 767px
  - Tablet: 768px - 1023px  
  - Desktop: 1024px+
- **Touch-Friendly**: Minimum 44px touch targets, appropriate spacing

## Components and Interfaces

### Core Components

#### 1. LobbyScreen Component

**Purpose**: Main entry point for creating and joining games

**Props Interface**:
```typescript
interface LobbyScreenProps {
  availableGames: GameLobby[];
  currentUser: RedditUser;
  onCreateGame: (settings: GameSettings) => void;
  onJoinGame: (gameId: string) => void;
}
```

**Key Features**:
- Prominent "Create Game" button with Reddit styling
- Scrollable list of available games with player counts
- Real-time updates of lobby status
- Player avatars using Reddit profile pictures

#### 2. GameScreen Component

**Purpose**: Main game interface during active play

**Props Interface**:
```typescript
interface GameScreenProps {
  gameState: UnoGameState;
  currentPlayer: string;
  playerHand: Card[];
  onPlayCard: (card: Card, color?: UnoColor) => void;
  onDrawCard: () => void;
  onCallUno: () => void;
}
```

**Key Features**:
- Dynamic card display with touch/click interactions
- Turn indicator with smooth transitions
- Action buttons with disabled states
- Real-time game state updates

#### 3. PlayerHand Component

**Purpose**: Display and manage player's cards

**Props Interface**:
```typescript
interface PlayerHandProps {
  cards: Card[];
  playableCards: Card[];
  onCardSelect: (card: Card) => void;
  selectedCard?: Card;
  isMyTurn: boolean;
}
```

**Key Features**:
- Horizontal scrollable card layout on mobile
- Grid layout on desktop
- Visual indicators for playable cards
- Smooth card selection animations

#### 4. GameBoard Component

**Purpose**: Central game area showing discard pile, draw pile, and game status

**Props Interface**:
```typescript
interface GameBoardProps {
  discardPile: Card[];
  drawPileCount: number;
  currentColor: UnoColor;
  gameDirection: 'clockwise' | 'counterclockwise';
  players: Player[];
  currentPlayerIndex: number;
}
```

**Key Features**:
- Prominent discard pile with top card display
- Draw pile with card count indicator
- Player position indicators around the board
- Direction arrows for game flow

### Shared Interfaces

#### Card Interface
```typescript
interface Card {
  id: string;
  type: 'number' | 'skip' | 'reverse' | 'draw2' | 'wild' | 'wild_draw4';
  color: UnoColor | null;
  value?: number;
}

type UnoColor = 'red' | 'blue' | 'green' | 'yellow';
```

#### Game State Interface
```typescript
interface UnoGameState {
  id: string;
  players: Player[];
  currentPlayerIndex: number;
  direction: 'clockwise' | 'counterclockwise';
  discardPile: Card[];
  drawPileCount: number;
  currentColor: UnoColor;
  gamePhase: 'lobby' | 'playing' | 'finished';
  winner?: string;
}
```

#### Player Interface
```typescript
interface Player {
  id: string;
  username: string;
  avatar: string;
  cardCount: number;
  hasCalledUno: boolean;
  isActive: boolean;
}
```

## Data Models

### Client-Side Data Flow

1. **Initial Load**: Fetch available games and user profile
2. **Game Join**: Subscribe to game state updates
3. **Real-time Updates**: Receive game state changes via polling/websocket simulation
4. **Action Submission**: Send player actions to server
5. **State Synchronization**: Update local state with server response

### API Integration Points

```typescript
// Game Management
GET /api/games/available
POST /api/games/create
POST /api/games/{id}/join
GET /api/games/{id}/state

// Game Actions  
POST /api/games/{id}/play-card
POST /api/games/{id}/draw-card
POST /api/games/{id}/call-uno

// User Data
GET /api/user/profile
GET /api/user/stats
```

## Error Handling

### Error Categories

1. **Network Errors**: Connection failures, timeouts
2. **Game Logic Errors**: Invalid moves, rule violations  
3. **Authentication Errors**: Session expired, unauthorized actions
4. **UI Errors**: Component failures, rendering issues

### Error Display Strategy

- **Toast Notifications**: Non-blocking errors (invalid moves)
- **Modal Dialogs**: Critical errors requiring user action
- **Inline Messages**: Form validation errors
- **Retry Mechanisms**: Automatic retry for network failures

### Error Recovery

```typescript
interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  canRetry: boolean;
}

// Error recovery actions
- Refresh game state
- Reconnect to game session  
- Return to lobby
- Show offline mode
```

## Testing Strategy

### Component Testing

- **Unit Tests**: Individual component behavior
- **Integration Tests**: Component interaction with game state
- **Visual Tests**: Screenshot comparison for UI consistency
- **Accessibility Tests**: Screen reader compatibility, keyboard navigation

### User Experience Testing

- **Mobile Testing**: Touch interactions, responsive layouts
- **Performance Testing**: Animation smoothness, load times
- **Cross-browser Testing**: Chrome, Firefox, Safari compatibility
- **Reddit Integration Testing**: Theme switching, navigation

### Test Data Strategy

```typescript
// Mock game states for testing
const mockGameStates = {
  emptyLobby: { players: [], phase: 'lobby' },
  activeTwoPlayer: { players: [player1, player2], phase: 'playing' },
  gameWithWildCard: { discardPile: [wildCard], currentColor: 'red' },
  gameEndState: { winner: 'player1', phase: 'finished' }
};
```

## Visual Design System

### Color Palette

```css
/* Reddit Brand Colors */
--reddit-orange: #ff4500;
--reddit-blue: #0079d3;
--reddit-dark: #1a1a1b;
--reddit-light: #ffffff;

/* UNO Game Colors */
--uno-red: #e53e3e;
--uno-blue: #3182ce;
--uno-green: #38a169;
--uno-yellow: #d69e2e;
--uno-black: #2d3748;
```

### Typography

```css
/* Reddit Typography Scale */
--font-primary: 'Noto Sans', Arial, sans-serif;
--text-xs: 0.75rem;
--text-sm: 0.875rem;
--text-base: 1rem;
--text-lg: 1.125rem;
--text-xl: 1.25rem;
--text-2xl: 1.5rem;
```

### Animation System

```css
/* Transition Presets */
--transition-fast: 150ms ease-out;
--transition-normal: 250ms ease-out;
--transition-slow: 350ms ease-out;

/* Animation Keyframes */
@keyframes cardPlay {
  0% { transform: scale(1) rotate(0deg); }
  50% { transform: scale(1.1) rotate(5deg); }
  100% { transform: scale(1) rotate(0deg); }
}

@keyframes turnHighlight {
  0% { box-shadow: 0 0 0 0 rgba(255, 69, 0, 0.7); }
  70% { box-shadow: 0 0 0 10px rgba(255, 69, 0, 0); }
  100% { box-shadow: 0 0 0 0 rgba(255, 69, 0, 0); }
}
```

### Layout System

- **Grid System**: CSS Grid for card layouts
- **Flexbox**: Component alignment and spacing
- **Container Queries**: Responsive component behavior
- **Aspect Ratios**: Consistent card proportions

## Performance Considerations

### Optimization Strategies

1. **Virtual Scrolling**: For large game lists
2. **Image Optimization**: Compressed card assets
3. **Code Splitting**: Lazy load game screens
4. **Memoization**: Prevent unnecessary re-renders
5. **Debounced Actions**: Prevent rapid API calls

### Bundle Size Management

- **Tree Shaking**: Remove unused code
- **Dynamic Imports**: Load components on demand
- **Asset Optimization**: Compress images and fonts
- **Critical CSS**: Inline above-the-fold styles

### Memory Management

- **Cleanup Effects**: Remove event listeners
- **State Normalization**: Efficient data structures
- **Image Caching**: Reuse card assets
- **Component Unmounting**: Proper cleanup on navigation
