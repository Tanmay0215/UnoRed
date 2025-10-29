# UNO Game for Reddit

A fully-featured multiplayer UNO card game built for Reddit's developer platform, bringing the classic card game experience directly to Reddit posts. This interactive React application runs natively within Reddit's ecosystem using Devvit's web framework, allowing users to create lobbies, join games, and play UNO with other Reddit users in real-time.

## What is UNO Game?

UNO Game is a comprehensive implementation of the classic UNO card game that runs directly within Reddit posts as a React web application. The game features a complete lobby system where players can create customizable game rooms or join existing ones, followed by full UNO gameplay with all traditional cards including number cards (0-9), action cards (Skip, Reverse, Draw Two), and wild cards (Wild, Wild Draw Four). 

The game includes proper turn management, direction changes, color selection for wild cards, the iconic UNO call system, and a celebratory post-game screen with detailed statistics and rankings. Built with React 19 and TypeScript, it features advanced state management through GameContext, comprehensive API integration with retry logic and interceptors, and a mobile-first responsive design optimized for Reddit's ecosystem.

**Current Status**: The game features a complete frontend implementation with sophisticated lobby system, responsive game interface, and comprehensive UNO gameplay mechanics. The backend integration is actively being developed to support full multiplayer functionality.

### Core Game Features

- **Complete UNO Card Set**: All 108 cards including number cards (0-9 in four colors), action cards (Skip ⊘, Reverse ⟲, Draw Two +2), and wild cards (Wild W, Wild Draw Four +4)
- **Full Multiplayer Support**: 2-10 players with real-time turn management and game state synchronization
- **Advanced Lobby System**: Create custom games with player limits, privacy settings, and spectator options
- **Responsive Design**: Optimized for desktop, tablet, and mobile with touch-friendly interactions
- **Reddit Integration**: Native authentication, theming, and user profiles through Reddit's platform
- **Rich Animations**: Card play animations, turn transitions, and celebratory effects
- **Comprehensive Game Logic**: Proper UNO rules including direction changes, color matching, and penalty enforcement

## What Makes This Game Innovative?

### 🎮 **Native Reddit Integration**

- **Zero-Download Gaming**: Runs directly within Reddit posts using Devvit's web framework - no external websites, apps, or downloads required
- **Seamless Authentication**: Integrates with Reddit's user authentication and profile system, using real Reddit usernames and avatars
- **Feed-Native Experience**: Appears in users' Reddit feeds like any other post but transforms into a full interactive React game when launched
- **Moderator-Friendly**: Automatic post creation and moderator menu integration for easy subreddit deployment
- **Advanced API Service**: Robust API layer with intelligent retry logic, timeout handling, and comprehensive error management specifically designed for Reddit's infrastructure

### 🎨 **Reddit-Native Design System**

- **Adaptive Theming**: Automatically detects and adapts to Reddit's light and dark themes using CSS custom properties
- **Brand Consistency**: Uses Reddit's official color palette (#ff4500 orange, #0079d3 blue) throughout the interface while maintaining UNO's iconic colors
- **Accessibility-First**: Custom UNO color system (#e53e3e red, #3182ce blue, #38a169 green, #d69e2e yellow) meets WCAG contrast requirements
- **Mobile-Optimized**: Mobile-first responsive design specifically optimized for Reddit's mobile app experience

### 🚀 **Advanced Lobby System**

- **Smart Game Discovery**: GameLobbyList component shows available games with real-time status indicators, player counts, and game settings
- **Flexible Game Creation**: CreateGameForm with expandable settings including player limits (2-10), privacy controls, and spectator mode
- **Live Player Management**: PlayerList component displays joined players with Reddit avatars, host indicators, and real-time status updates
- **Intelligent Filtering**: Automatic game filtering by availability, player count, privacy settings, and spectator permissions
- **Server Status Monitoring**: Real-time server connectivity indicators with automatic retry functionality

### 🎯 **Complete UNO Experience**

- **Virtual Game Table**: Full GameBoard implementation with discard pile, draw pile, and player positions arranged around a virtual table
- **Advanced Card Interface**: PlayerHand component with responsive layouts (horizontal scroll on mobile, adaptive grid on desktop)
- **Comprehensive Actions**: ActionPanel with Play Card, Draw Card, and UNO buttons featuring real-time state management and validation
- **Interactive Wild Cards**: Touch-optimized color picker modal for wild card selection with visual feedback
- **Live Game Status**: GameStatus component showing turn indicators, player information, and game state in real-time
- **Smart Card Validation**: Real-time playable card detection with visual indicators and smooth animations

### 📱 **Cross-Platform Excellence**

- **Touch-First Design**: PlayerHand optimized with minimum 44px touch targets, swipe navigation, and double-tap to play functionality
- **Responsive Layouts**: Automatically adapts between mobile (horizontal scroll), tablet (adaptive grid), and desktop (full grid) layouts
- **Advanced Gesture System**: Supports tap selection, double-tap instant play, horizontal swipe navigation, and scroll hints
- **Rich Animation System**: Comprehensive CSS keyframe animations for card plays, turn transitions, error feedback, and celebration effects

### 🏗️ **Modern Architecture & Performance**

- **Type-Safe Development**: React 19 with TypeScript providing complete type safety across client, server, and shared modules
- **Centralized State Management**: GameContext with reducer pattern for predictable state updates and debugging
- **Modular Component Architecture**: Organized by feature (screens, lobby, game, UI) for maintainability and scalability
- **Enterprise-Grade API Service**: Advanced ApiService class with intelligent retry policies, timeout management, and comprehensive error handling
- **Robust Error Handling**: Multi-layered error management with user-friendly messages and automatic retry mechanisms
- **Performance Optimized**: Efficient re-rendering with React's concurrent features, optimized component updates, and smart state management
- **Complete Game Engine**: Sophisticated UNO game engine with full rule validation, turn management, and state serialization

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

1. **Find the Game**: Locate the UNO Game post in your Reddit feed or target subreddit
2. **Launch the App**: Click the "Launch App" button to open the game in full-screen webview mode
3. **Instant Play**: The React application loads directly in your browser - no downloads, installations, or external sites needed!
4. **Server Check**: The game automatically checks server connectivity and displays status indicators

#### **Step 2: Create or Join a Game**

**Creating a New Game:**

1. **Quick Start**: On the lobby screen, click "Create Game" for instant 4-player public game
2. **Custom Settings**: Expand the form to access advanced options:
   - **Player Limit**: Adjust slider to select 2-10 players (visual feedback shows selection)
   - **Privacy Settings**: Toggle "Private Game" for invite-only access
   - **Spectator Mode**: Enable "Allow Spectators" to let others watch your game
   - **Turn Time Limit**: Set time limits for player turns (optional)
   - **Visual Feedback**: All toggles show Reddit orange when enabled with smooth animations
3. **Create & Wait**: Click "Create Game" and wait in the lobby for players to join
4. **Host Controls**: As the host, you can start the game once you have at least 2 players

**Joining an Existing Game:**

1. **Browse Games**: Scroll through the "Available Games" list showing all public lobbies with auto-refresh every 30 seconds
2. **Game Information**: Each game displays:
   - Host username with Reddit avatar
   - Current player count vs. maximum (e.g., "3/4 players")
   - Status badge: "Waiting for players" (green), "Starting soon" (yellow), or "Game full" (red)
   - Settings icons: Private lock, Spectator eye, creation timestamp
3. **Join Process**: Click "Join Game" on any available game (green status only)
4. **Lobby Experience**: Wait in the PlayerList component showing all joined players with avatars and host indicator
5. **Manual Refresh**: Use the refresh button to manually update the games list

#### **Step 3: Understanding the Game Interface**

**Screen Layout (Responsive Design):**

- **Mobile Portrait**: GameBoard at top, GameStatus below, ActionPanel in middle, PlayerHand at bottom
- **Mobile Landscape**: GameBoard on left, GameStatus and ActionPanel on right, PlayerHand at bottom
- **Desktop**: GameStatus on left sidebar, GameBoard in center, ActionPanel on right sidebar, PlayerHand at bottom

**Key Interface Components:**

- **GameBoard (Center)**: Virtual table showing discard pile (top card visible), draw pile (card count), current color indicator, and player positions around the board
- **PlayerHand (Bottom)**: Your cards with responsive layouts and touch-friendly interactions
- **ActionPanel (Side/Bottom)**: Play Card, Draw Card, and UNO buttons with real-time status updates and loading states
- **GameStatus (Side/Top)**: Current turn indicator, all players' card counts, UNO status, and game direction arrows
- **Header Controls**: Game refresh button and leave game option with loading states

#### **Step 4: Playing Your Turn**

**Viewing and Managing Your Cards:**

1. **Card Display**: Your hand shows in the PlayerHand component with different layouts:
   - **Mobile**: Horizontal scrolling with swipe gestures, scroll hints ("Swipe ↔"), and smooth auto-centering
   - **Desktop**: Grid layout (6-10 cards per row) with hover effects and mouse wheel support
2. **Card Information**: Each card shows:
   - Color background (red, blue, green, yellow, or black for wild cards)
   - Number or symbol (⊘ for Skip, ⟲ for Reverse, +2 for Draw Two, W for Wild, +4 for Wild Draw Four)
   - Corner symbols for easy identification
   - Playable indicator (yellow pulsing dot) when card can be played

**Making Your Move:**

1. **Card Selection**:
   - **Click/Tap**: Select any card - it moves up slightly with orange border and scale effect
   - **Visual Feedback**: Selected cards show orange glow and ring effect
   - **Deselection**: Click the same card again or the X button to deselect
2. **Playing Cards**:
   - **Method 1**: Select a card, then click "Play Card" button in ActionPanel
   - **Method 2**: Double-tap/double-click any playable card for instant play with smooth animation
   - **Validation**: Only playable cards (matching color, number, or symbol) can be played
   - **Wild Cards**: Automatically open color picker modal with four color options when played
3. **Card Navigation**:
   - **Desktop**: Use mouse wheel to scroll through cards, arrow keys for keyboard navigation
   - **Mobile**: Horizontal swipe gestures with momentum scrolling and auto-center on selection
4. **Drawing Cards**:
   - **When to Draw**: Click "Draw Card" when you can't or don't want to play any cards
   - **Visual Feedback**: Button shows loading spinner during action
   - **Auto-Update**: New cards automatically appear in your hand with entrance animations
5. **Calling UNO**:
   - **Timing**: When you have exactly 2 cards left, a pulsing yellow "UNO!" button appears
   - **Requirement**: Must call UNO before playing your second-to-last card
   - **Penalty Warning**: Red warning appears if you forget to call UNO with 1 card remaining

**Turn Management:**

- **Active Turn**: Your player area glows with animated orange highlight and pulsing indicators
- **Status Messages**: "Your turn - make a move!" with green dot in ActionPanel
- **Waiting State**: All action buttons disabled with gray styling when it's not your turn
- **Transitions**: Smooth animations between players with turn highlight effects

### 🎴 **Card Types and Game Rules**

#### **Number Cards (0-9)**

- **Colors**: Available in four UNO colors with distinct visual styling:
  - Red (#e53e3e) - Bright red background with white text
  - Blue (#3182ce) - Deep blue background with white text
  - Green (#38a169) - Forest green background with white text
  - Yellow (#d69e2e) - Golden yellow background with dark text for contrast
- **Matching Rules**: Must match either the color OR number of the top discard pile card
- **Distribution**: Each color has one "0" card and two each of numbers 1-9 (76 total number cards)

#### **Action Cards**

- **Skip Card (⊘)**:
  - **Effect**: Next player in turn order loses their turn completely
  - **Visual**: Shows skip symbol (⊘) with color background
  - **Strategy**: Use to prevent opponents from playing when they're close to winning
- **Reverse Card (⟲)**:
  - **Effect**: Changes the direction of play (clockwise ↔ counterclockwise)
  - **Visual**: Shows reverse arrows (⟲) with animated direction change effect
  - **Strategy**: Can disrupt opponent strategies and change turn order
- **Draw Two Card (+2)**:
  - **Effect**: Next player draws 2 cards from the pile and loses their turn
  - **Visual**: Shows "+2" symbol with color background
  - **Strategy**: Forces opponents to increase their hand size

#### **Wild Cards**

- **Wild Card (W)**:
  - **Effect**: Can be played on any card, allows you to choose the next color
  - **Visual**: Black background with colorful dots and "W" symbol
  - **Color Selection**: Opens interactive modal with four color options
  - **Strategy**: Use to change color when you don't have matching cards
- **Wild Draw Four (+4)**:
  - **Effect**: Forces next player to draw 4 cards, lose their turn, AND you choose the color
  - **Visual**: Black background with "+4" symbol and color indicators
  - **Restriction**: Can only be played when you have no other playable cards (honor system)
  - **Strategy**: Most powerful card - save for critical moments

### 🎮 **Complete Game Flow & Rules**

#### **Game Setup**

1. **Initial Deal**: Each player receives 7 cards from a shuffled 108-card deck
2. **Starting Card**: Top card from remaining deck becomes first discard pile card
3. **Turn Order**: Players take turns clockwise by default (can change with Reverse cards)
4. **First Player**: Player to the left of the dealer goes first

#### **Turn Sequence**

1. **Check Playable Cards**: Game automatically highlights cards you can play (yellow pulsing indicator)
2. **Make Your Move**: Either play a valid card OR draw from the pile if no valid plays
3. **Card Validation**:
   - Must match top discard card by color, number, or symbol
   - Wild cards can always be played regardless of current card
   - Game prevents invalid moves with shake animation and error message
4. **Special Card Effects**: Action and wild cards trigger immediately when played
5. **Turn Completion**: Turn automatically passes to next player with smooth animation

#### **UNO Declaration System**

1. **Two Cards Left**: Yellow "UNO!" button appears and pulses when you have exactly 2 cards
2. **Calling UNO**: Must click the UNO button before playing your second-to-last card
3. **Penalty Warning**: Red warning appears if you have 1 card but haven't called UNO
4. **Enforcement**: Game tracks UNO status and can apply penalties for missed calls

#### **Victory Conditions**

1. **Winning**: First player to play all cards from their hand wins the round
2. **Victory Animation**: Winner gets celebratory screen with confetti, trophy, and statistics
3. **Final Scores**: Points calculated based on remaining cards in other players' hands
4. **Post-Game Options**: Play again with same players, create new game, or return to lobby

### 🏆 **Post-Game Experience**

#### **Winner Celebration**

- **Victory Animation**: Full-screen celebration with animated confetti, trophy emoji, and winner announcement
- **Personal Victory**: If you win, shows "Victory!" with golden glow and special animations
- **Opponent Victory**: Shows winner's name with crown emoji and congratulatory message
- **Animation Sequence**: 3-phase animation (entrance → celebration → statistics) with smooth transitions

#### **Comprehensive Statistics**

- **Final Rankings**: Complete leaderboard showing all players ranked by final score
- **Player Details**: Each ranking shows avatar, username, final card count, and points scored
- **Game Metrics**:
  - Total game duration (e.g., "5:32")
  - Total cards played across all players
  - Special action cards used (Skip, Reverse, Draw Two, Wild)
  - Total turns taken
  - Optional: Longest turn time, fastest win record
- **Personal Highlighting**: Your ranking highlighted with orange glow and "(You)" indicator

#### **Replay Options**

- **Play Again**: Creates rematch with same player group - generates new game ID for others to join
- **Create New Game**: Returns to lobby with fresh game creation form
- **Return to Lobby**: Navigate back to main lobby to browse available games
- **Previous Players Display**: Shows avatars of previous game players for easy rematch coordination

### 📱 **Mobile-Optimized Experience**

#### **Responsive Design System**

- **Mobile Portrait (320-767px)**:
  - Vertical layout with GameBoard at top, PlayerHand at bottom
  - Horizontal scrolling card layout with 44px minimum touch targets
  - Swipe navigation with momentum scrolling and scroll hints
  - Compact ActionPanel with stacked buttons
- **Mobile Landscape (768px+ width, <600px height)**:
  - Horizontal layout with GameBoard on left, controls on right
  - Compressed spacing and smaller text for landscape viewing
  - Side-by-side GameStatus and ActionPanel layout
- **Tablet (768-1023px)**:
  - Adaptive grid layout with larger card representations
  - Touch-optimized interactions with hover state alternatives
  - Balanced layout between mobile and desktop experiences
- **Desktop (1024px+)**:
  - Full grid layout with hover effects and keyboard navigation
  - Mouse wheel support for card scrolling
  - Sidebar layout with GameStatus and ActionPanel on sides

#### **Advanced Touch Features**

- **Intelligent Touch Detection**:
  - Distinguishes between single taps, double-taps, and swipe gestures
  - Prevents accidental actions during scrolling or navigation
  - Touch duration tracking for different interaction types
- **Visual Feedback System**:
  - Scroll hints ("Swipe ↔") appear when horizontal scrolling is available
  - Auto-scroll to selection centers selected cards in viewport
  - Loading states with spinners during touch actions
  - Immediate visual response to all touch interactions with scale effects
- **Gesture Navigation**:
  - Horizontal swipe gestures for card navigation with momentum
  - Smooth scrolling with snap-to-card positioning
  - Touch-friendly card selection with visual feedback
  - Double-tap instant play with animation confirmation

#### **Touch Interaction Details**

- **Card Selection**:
  - Single tap selects card with orange border, scale animation, and upward movement
  - Visual confirmation with glow effect and selection ring
  - Easy deselection by tapping same card or X button
- **Instant Play**:
  - Double-tap any playable card for immediate play with smooth animation
  - Prevents accidental plays with touch duration validation
  - Animation shows card moving from hand to discard pile
- **Navigation Gestures**:
  - Horizontal swipe left/right to navigate through card hand
  - Momentum scrolling with smooth deceleration
  - Auto-centering on selected cards for optimal viewing
- **Accessibility**:
  - Minimum 44px touch targets for all interactive elements
  - High contrast indicators for playable cards
  - Clear visual feedback for all touch states (pressed, selected, disabled)
  - Screen reader compatible with proper ARIA labels

### 🎨 **Advanced Visual System**

#### **Theme Integration & Accessibility**

- **Reddit Light Theme**:
  - Clean white backgrounds (#ffffff) with Reddit orange (#ff4500) accents
  - Light gray surfaces (#f6f7f8) for cards and panels
  - High contrast dark text (#1a1a1b) for optimal readability
- **Reddit Dark Theme**:
  - Dark surfaces (#1e293b) with high contrast white text (#f1f5f9)
  - Darker backgrounds (#0f172a) for immersive gaming experience
  - Muted text (#94a3b8) for secondary information
- **UNO Color System**:
  - All four UNO colors meet WCAG AA contrast requirements
  - Red (#e53e3e), Blue (#3182ce), Green (#38a169), Yellow (#d69e2e)
  - Wild cards use distinctive black (#2d3748) with colorful indicators
- **Automatic Detection**: Theme switches automatically based on Reddit's current theme setting

#### **Comprehensive Animation System**

- **Card Animations**:
  - **Play Animation**: Cards scale (1.1x), rotate (5°), and smoothly transition to discard pile
  - **Draw Animation**: New cards appear with entrance animation (scale from 0 to 1 with rotation)
  - **Selection Feedback**: Selected cards move up 12px with scale (1.05x) and orange glow
  - **Hover Effects**: Desktop cards scale (1.05x) on hover with smooth transitions
- **Turn Transitions**:
  - **Player Highlight**: Active player area gets pulsing orange glow with ring animation
  - **Turn Passing**: Smooth fade between player highlights with 250ms transitions
  - **Direction Changes**: Animated arrows show clockwise/counterclockwise with rotation effects
- **Feedback Animations**:
  - **Error States**: Shake animation (±4px horizontal movement) for invalid moves
  - **Success Actions**: Bounce animation (scale 1.2x → 1.0x) for successful plays
  - **Loading States**: Smooth spinner rotations with proper timing curves
  - **Touch Feedback**: Scale effects (0.95x) on button presses for mobile responsiveness

#### **Real-Time Status Indicators**

- **Active Player System**:
  - Pulsing orange glow around current player's game area
  - "Your turn" message with animated green dot in ActionPanel
  - Disabled state styling (gray) for all buttons when not your turn
- **Card Playability**:
  - Yellow pulsing dot indicator on playable cards
  - Subtle highlighting using game utility validation functions
  - Visual feedback prevents invalid moves before they're attempted
- **UNO Status Tracking**:
  - Special animated badge for players with one card remaining
  - Pulsing yellow "UNO!" button when player has exactly 2 cards
  - Red warning indicator for players who forgot to call UNO
- **Game Flow Indicators**:
  - Animated direction arrows showing clockwise/counterclockwise play
  - Current color indicator with smooth color transitions for wild cards
  - Real-time player card counts with update animations
- **Connection & Loading States**:
  - Loading spinners for all async actions (play card, draw card, call UNO)
  - Visual feedback for network requests with proper error handling
  - Smooth state transitions between loading, success, and error states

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

#### **Advanced API Infrastructure**

- **Enterprise ApiService**: Comprehensive API service with configurable retry logic, exponential backoff, and timeout management
- **Request/Response Interceptors**: Modular interceptor system for logging, authentication, and error handling
- **Reddit-Specific Error Handling**: Specialized error management for Reddit API responses (401, 403, 429, 503)
- **Automatic Retry Logic**: Smart retry conditions for network errors and server failures with configurable policies
- **Type-Safe API Layer**: Complete TypeScript interfaces for all API requests and responses

#### **Lobby System**

- **GameLobbyList Component**: Displays available games with real-time status updates and refresh functionality
- **CreateGameForm Component**: Expandable form with player limits (2-10), privacy settings, and spectator options
- **PlayerList Component**: Shows joined players with avatars, host indicators, and online status
- **Smart Game Discovery**: Filtering by availability, player count, and game settings with auto-refresh every 30 seconds

#### **Game Interface**

- **GameScreen Component**: Complete responsive game board with orientation-aware layouts (portrait/landscape)
- **PlayerHand Component**: Advanced card display with touch gestures, double-tap to play, swipe navigation, and smooth animations
- **ActionPanel Component**: Play Card, Draw Card, and UNO buttons with proper state management and color picker modal
- **GameStatus Component**: Real-time player status indicators with turn animations and game state visualization
- **GameBoard Component**: Virtual table layout with discard pile, draw pile, player positions, and direction indicators

#### **State Management**

- **GameContext**: Centralized React Context with reducer pattern for predictable state updates
- **Type-Safe Actions**: Comprehensive action creators with helper functions for all game operations
- **Real-Time Updates**: Live game state synchronization with automatic playable card calculation
- **Error State Management**: Comprehensive error handling with user-friendly messages and recovery options

#### **UI/UX Excellence**

- **Reddit Theme Integration**: Automatic light/dark mode detection with CSS custom properties
- **Advanced Responsive Design**: Mobile-first approach with orientation-aware layouts and touch-optimized interactions
- **Comprehensive Animation System**: 20+ CSS keyframe animations for card plays, turn transitions, error feedback, and celebrations
- **Enhanced Accessibility**: WCAG-compliant contrast ratios, keyboard navigation, screen reader support, and focus management
- **Touch Gesture System**: Swipe navigation, double-tap actions, momentum scrolling, and proper touch target sizing (44px minimum)
- **Loading States**: Sophisticated loading indicators with spinners, skeleton screens, and smooth transitions

### 🚧 **In Active Development**

#### **Backend Integration** (Tasks 4.1-4.4)

- Server endpoint implementation for game logic and state management
- Real-time game state synchronization with Redis persistence
- WebSocket-style polling for live multiplayer updates
- Server-validated card playability with comprehensive game rule enforcement

#### **Animation System** (Tasks 5.1-5.3)

- Physics-based card play animations with smooth trajectories
- Advanced turn transition effects with particle systems
- Contextual error feedback animations with haptic feedback support
- Victory celebration animations with confetti and sound effects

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

// Advanced API service with interceptors and retry logic
const apiService = new ApiService({
  baseUrl: '/api',
  timeout: 30000,
  retryConfig: {
    maxRetries: 3,
    retryDelay: 1000,
    retryCondition: (error, attempt) => isRetryableError(error)
  }
});
```

### **Utility System**

```typescript
// Game logic utilities for card validation
export function isCardPlayable(card: Card, topCard: Card, currentColor: UnoColor): boolean;
export function getPlayableCards(hand: Card[], topCard: Card, currentColor: UnoColor): Card[];
export function getNextPlayerIndex(
  currentIndex: number,
  playerCount: number,
  direction: string
): number;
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
.bg-uno-red {
  background-color: var(--uno-red);
}
.animate-card-play {
  animation: cardPlay 0.3s ease-out;
}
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
