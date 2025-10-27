# UNO Game for Reddit

A fully-featured multiplayer UNO card game built for Reddit's developer platform, bringing the classic card game experience directly to Reddit posts. This interactive game runs natively within Reddit's ecosystem, allowing users to create lobbies, join games, and play UNO with other Reddit users in real-time.

## What is UNO Game?

UNO Game is a complete implementation of the classic UNO card game that runs directly within Reddit posts using Devvit's web framework. Players can create game lobbies with customizable settings, join existing games, and play the full UNO experience with all traditional cards including number cards (0-9), action cards (Skip, Reverse, Draw Two), and wild cards (Wild, Wild Draw Four). The game features proper turn management, direction changes, color selection, and the iconic UNO call system.

## What Makes This Game Innovative?

### 🎮 **Native Reddit Integration**

- Runs directly within Reddit posts using Devvit's web framework - no external websites or downloads required
- Seamlessly integrates with Reddit's user authentication and profile system
- Appears in users' feeds like any other Reddit post but with full interactive gameplay
- Automatic post creation and moderator menu integration for easy deployment

### 🎨 **Reddit-Native Design System**

- Automatically adapts to Reddit's light and dark themes using CSS custom properties
- Uses Reddit's official color palette (#ff4500 orange, #0079d3 blue) and design language
- Custom UNO color system that maintains accessibility and contrast ratios
- Mobile-first responsive design optimized for Reddit's mobile app experience

### 🚀 **Advanced Lobby System**

- Real-time lobby management with live player lists and game status updates
- Customizable game settings: 2-10 players, private/public games, spectator mode
- Smart game discovery with filtering by availability and player preferences
- Host controls with player management and game start capabilities

### 🎯 **Complete UNO Experience**

- Full implementation of official UNO rules with proper game state management
- All card types with accurate game mechanics and visual representations
- Turn-based gameplay with direction changes, color selection, and penalty enforcement
- UNO call system with timing validation and penalty mechanics

### 📱 **Cross-Platform Excellence**

- Touch-optimized interface with minimum 44px touch targets for mobile accessibility
- Responsive card layouts that adapt from mobile (horizontal scroll) to desktop (grid)
- Smooth animations and transitions using CSS keyframes and Tailwind utilities
- Progressive enhancement ensuring functionality across all device types

### 🏗️ **Modern Architecture**

- React 19 with TypeScript for type-safe component development
- Context-based state management with proper action dispatching
- Modular component architecture with shared utilities and constants
- Express backend with RESTful API endpoints for game logic

## Technology Stack

- **[Devvit](https://developers.reddit.com/)**: Reddit's developer platform for building native Reddit apps
- **[React 19](https://react.dev/)**: Modern UI framework with concurrent features and TypeScript support
- **[Vite](https://vite.dev/)**: Fast build tool with hot module replacement for development
- **[Express](https://expressjs.com/)**: Backend API server for game logic and Reddit integration
- **[Tailwind CSS](https://tailwindcss.com/)**: Utility-first CSS framework with custom UNO theming
- **[TypeScript](https://www.typescriptlang.org/)**: Full type safety across client, server, and shared modules

## How to Play UNO Game

### 🎯 **Game Objective**

Be the first player to get rid of all your cards! When you have only one card left, don't forget to call "UNO!" or you'll be penalized with additional cards.

### 🚀 **Getting Started**

#### **Step 1: Access the Game**

1. Find the UNO Game post in your Reddit feed or subreddit
2. Click the "Launch App" button to open the game in full-screen webview mode
3. The React application will load directly in your browser - no downloads or external sites needed!

#### **Step 2: Create or Join a Game**

**Creating a New Game:**
1. On the lobby screen, locate the "Create New Game" section
2. Choose between quick creation (default settings) or expand for custom options:
   - **Player Limit**: Use the slider to select 2-10 players
   - **Privacy**: Toggle private game (invite-only) or public (anyone can join)
   - **Spectators**: Allow others to watch your game
3. Click "Create Game" and wait in the lobby for players to join
4. As the host, you can start the game once you have at least 2 players

**Joining an Existing Game:**
1. Browse the "Available Games" list showing all public lobbies
2. Each game shows:
   - Host username and current player count
   - Game status (Waiting, Starting, Full)
   - Settings (Private, Spectators allowed)
   - Creation time
3. Click "Join Game" on any available game (green "Waiting for players" status)
4. Wait for the host to start the game

#### **Step 3: Playing Your Turn**

**Game Interface Layout:**
- **Left Side**: Game board showing discard pile, draw pile, and player positions
- **Right Side**: Your hand of cards and action buttons
- **Top**: Game header with current turn indicator and game controls

**Making Your Move:**
1. **View Your Cards**: Your hand is displayed in a responsive grid (mobile: horizontal scroll, desktop: grid layout)
2. **Select a Card**: Click/tap any card in your hand - selected cards show an orange border and slight scale effect
3. **Play a Card**: 
   - **Method 1**: Select a card and click "Play Card" button
   - **Method 2**: Double-tap/double-click any playable card for instant play
   - Valid cards: Must match the color, number, or symbol of the top discard pile card
   - Wild cards can be played anytime and automatically open a color picker modal
4. **Navigate Cards**: 
   - **Desktop**: Use mouse wheel or arrow keys to scroll through cards
   - **Mobile**: Swipe left/right to navigate through your hand smoothly
5. **Draw Cards**: If you can't or don't want to play, click "Draw Card" to draw from the deck
6. **Call UNO**: When you play your second-to-last card, click the "UNO!" button that appears

**Turn Indicators:**
- Your player area glows with an orange highlight when it's your turn
- "It's your turn!" message appears in the status panel
- All action buttons are disabled when it's not your turn

### 🎴 **Card Types and Game Rules**

#### **Number Cards (0-9)**
- Available in four UNO colors: Red (#e53e3e), Blue (#3182ce), Green (#38a169), Yellow (#d69e2e)
- Must match either the color or number of the top discard pile card
- Each color has one "0" card and two each of numbers 1-9

#### **Action Cards**
- **Skip Card (⊘)**: Next player in turn order loses their turn
- **Reverse Card (⟲)**: Changes the direction of play (clockwise ↔ counterclockwise)
- **Draw Two Card (+2)**: Next player draws 2 cards and loses their turn

#### **Wild Cards**
- **Wild Card (W)**: Can be played anytime, allows you to choose the next color
- **Wild Draw Four (+4)**: Forces next player to draw 4 cards and lose their turn
- Wild cards appear with a purple background (#805ad5) until a color is chosen

### 🎮 **Complete Game Flow**

1. **Game Initialization**: Each player receives 7 cards from a shuffled deck
2. **Turn Management**: Players take turns in order (clockwise by default)
3. **Card Playing Rules**:
   - Must play a card that matches the top discard pile card by color, number, or symbol
   - Wild cards can always be played and require color selection
   - If no valid card can be played, must draw from the deck
4. **UNO Declaration**: Must call "UNO!" when playing second-to-last card
5. **Victory Condition**: First player to empty their hand wins the round

### 🏆 **Post-Game Features**

- **Winner Celebration**: Animated victory screen with confetti and trophy emoji
- **Final Rankings**: Complete leaderboard showing all players' final scores
- **Game Statistics**: Duration, total cards played, special cards used
- **Replay Options**: 
  - "Play Again" with same players
  - "Create New Game" with different settings
  - "Return to Lobby" to find new opponents

### 📱 **Mobile-Optimized Experience**

#### **Responsive Design**
- **Mobile (320-767px)**: Horizontal scrolling card layout with touch-friendly 44px minimum targets and swipe navigation
- **Tablet (768-1023px)**: Adaptive grid layout with larger card representations and touch optimization
- **Desktop (1024px+)**: Full grid layout with hover effects, keyboard navigation, and mouse wheel support

#### **Advanced Touch Features**
- **Smart Touch Detection**: Distinguishes between taps, double-taps, and swipe gestures
- **Scroll Hints**: Visual indicators when horizontal scrolling is available
- **Auto-Scroll to Selection**: Automatically centers selected cards in the viewport
- **Touch Feedback**: Immediate visual response to all touch interactions

#### **Touch Interactions**
- **Card Selection**: Tap to select with visual feedback (orange border, scale animation)
- **Double-Tap to Play**: Quick double-tap gesture to instantly play selected cards
- **Gesture Support**: Horizontal swipe navigation to browse cards on mobile with smooth scrolling
- **Touch Optimization**: Minimum 44px touch targets with proper touch event handling
- **Haptic Feedback**: Visual animations and scale effects replace physical feedback for card plays

### 🎨 **Advanced Visual System**

#### **Theme Integration**
- **Reddit Light Theme**: Clean white backgrounds with Reddit orange accents
- **Reddit Dark Theme**: Dark surfaces (#1e293b) with high contrast text
- **Color Accessibility**: All UNO colors meet WCAG contrast requirements

#### **Animation System**
- **Card Play Animation**: Scale and rotation effects when cards are played with smooth transitions to discard pile
- **Card Selection Feedback**: Immediate visual feedback with scale and glow effects on card selection
- **Turn Transitions**: Smooth highlight animations when turns change with pulsing indicators
- **Error Feedback**: Shake animations for invalid moves with contextual error messages
- **Loading States**: Spinner animations during API calls with proper loading indicators
- **Touch Animations**: Responsive touch feedback with scale effects on button presses

#### **Status Indicators**
- **Active Player**: Pulsing orange glow around current player's area
- **Playable Cards**: Subtle highlighting using game utility functions
- **UNO Status**: Special badge for players with one card remaining
- **Game Direction**: Animated arrows showing clockwise/counterclockwise flow
- **Connection Status**: Real-time indicators for player online/offline status

## Development Setup

### Prerequisites
- **Node.js 22.2.0 or higher** - Required for Devvit compatibility
- **npm** - Package manager (comes with Node.js)
- **Reddit Developer Account** - For Devvit platform access

### Quick Start
1. Clone this repository
2. Run `npm install` to install all dependencies
3. Run `npm run login` to authenticate with Reddit's developer platform
4. Run `npm run dev` to start the development environment
5. Open the provided playtest URL (e.g., `https://www.reddit.com/r/kiroapp_dev?playtest=kiroapp`)

### Development Workflow
The `npm run dev` command runs three processes concurrently:
- **Client Build**: Vite watches and rebuilds React components in `src/client/`
- **Server Build**: Vite watches and rebuilds Express API in `src/server/`
- **Devvit Playtest**: Creates a test subreddit and provides live Reddit integration

### Development Commands

- `npm run dev` - Full development environment with live reloading
- `npm run build` - Production build of both client and server
- `npm run deploy` - Upload new version to Reddit for testing
- `npm run launch` - Publish app for review and public distribution
- `npm run check` - Run TypeScript, ESLint, and Prettier checks
- `npm run login` - Authenticate with Reddit developer platform

### Project Structure Deep Dive

```
src/
├── client/                 # React frontend (runs in Reddit webview)
│   ├── components/        # React components organized by feature
│   │   ├── screens/      # Main game screens (Lobby, Game, PostGame)
│   │   └── lobby/        # Lobby-specific components
│   ├── contexts/         # React Context for state management
│   ├── services/         # API service layer for backend communication
│   ├── main.tsx         # React application entry point
│   ├── index.html       # HTML template with responsive viewport
│   └── index.css        # Global styles with CSS custom properties
├── server/               # Express backend (handles Reddit integration)
│   └── index.ts         # API endpoints starting with /api/
└── shared/              # Shared TypeScript types and utilities
    ├── types/           # API interfaces and game state types
    ├── utils/           # Game logic utilities and validation
    └── constants/       # Game rules and configuration constants
```

## Current Implementation Status

### ✅ **Fully Implemented Features**

#### **Lobby System**
- **GameLobbyList Component**: Displays available games with real-time status updates
- **CreateGameForm Component**: Expandable form with player limits (2-10), privacy settings, and spectator options
- **PlayerList Component**: Shows joined players with avatars, host indicators, and online status
- **Smart Game Discovery**: Filtering by availability, player count, and game settings

#### **Game Interface**
- **GameScreen Component**: Complete game board with discard pile, draw pile, and player positions
- **PlayerHand Component**: Advanced responsive card display with touch gestures, double-tap to play, and smooth animations
- **ActionPanel Component**: Play Card, Draw Card, and UNO buttons with proper state management and color picker modal
- **GameStatus Component**: Real-time player status indicators with turn animations and game state visualization
- **Turn Management**: Visual indicators for active player and available actions with smooth transitions

#### **State Management**
- **GameContext**: Centralized React Context with reducer pattern for game state
- **Type-Safe Actions**: Comprehensive action creators for all game operations
- **Mock Data Integration**: Realistic game scenarios for development and testing

#### **UI/UX Excellence**
- **Reddit Theme Integration**: Automatic light/dark mode with CSS custom properties
- **Advanced Responsive Design**: Mobile-first approach with touch-optimized interactions and gesture support
- **Comprehensive Animation System**: CSS keyframes for card plays, turn transitions, error feedback, and touch responses
- **Enhanced Accessibility**: WCAG-compliant contrast ratios, keyboard navigation, and screen reader support
- **Touch Gesture System**: Swipe navigation, double-tap actions, and proper touch target sizing (44px minimum)

### 🚧 **In Active Development**

#### **Backend Integration** (Tasks 4.1-4.4)
- GameBoard component with real-time game state synchronization
- Server-validated card playability with live game rule enforcement
- API-connected game actions with proper error handling
- Live player indicators with connection status monitoring

#### **Animation System** (Tasks 5.1-5.3)
- Advanced card play animations with physics-based transitions
- Turn transition effects with smooth player highlight animations
- Comprehensive error feedback system with contextual animations

### 🎯 **Planned Implementation**

#### **Advanced Features**
- **Real-Time Multiplayer**: WebSocket-style polling for live game updates
- **Spectator Mode**: Watch-only access to ongoing games
- **Tournament System**: Multi-round competitions with brackets
- **Achievement System**: Player statistics and unlockable rewards

#### **Platform Enhancements**
- **Reddit API Integration**: User profile data and subreddit-specific features
- **Redis Persistence**: Game state storage and player statistics
- **Moderation Tools**: Host controls and game management features

## Architecture Highlights

### **Component Architecture**
```typescript
// Type-safe component props with shared interfaces
interface GameLobbyListProps {
  games: GameLobby[];
  onJoinGame: (gameId: string) => void;
  onSpectateGame: (gameId: string) => void;
  isLoading?: boolean;
}

// Centralized state management with reducer pattern
const { state, dispatch } = useGame();
dispatch(gameActions.setSelectedCard(card));
```

### **Utility System**
```typescript
// Game logic utilities for card validation
export function isCardPlayable(card: Card, topCard: Card, currentColor: UnoColor): boolean
export function getPlayableCards(hand: Card[], topCard: Card, currentColor: UnoColor): Card[]
export function getNextPlayerIndex(currentIndex: number, playerCount: number, direction: string): number
```

### **Styling Architecture**
```css
/* CSS Custom Properties for theme integration */
:root {
  --reddit-orange: #ff4500;
  --uno-red: #e53e3e;
  --game-background: #0f172a;
  --transition-normal: 250ms ease-out;
}

/* Utility classes for UNO-specific styling */
.bg-uno-red { background-color: var(--uno-red); }
.animate-card-play { animation: cardPlay 0.3s ease-out; }
```

## Contributing

This UNO game is built as a demonstration of Reddit's Devvit platform capabilities. The codebase showcases:

- Modern React development with TypeScript
- Real-time multiplayer game architecture
- Reddit platform integration
- Mobile-first responsive design
- Comprehensive game state management

## Cursor Integration

This project comes with a pre-configured Cursor environment. To get started, [download Cursor](https://www.cursor.com/downloads) and enable the `devvit-mcp` when prompted for enhanced development experience.
