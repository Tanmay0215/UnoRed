# UNO Game for Reddit

A fully-featured multiplayer UNO card game built for Reddit's developer platform, bringing the classic card game experience directly to Reddit posts. This interactive React application runs natively within Reddit's ecosystem using Devvit's web framework, allowing users to create lobbies, join games, and play UNO with other Reddit users in real-time.

## What is UNO Game?

UNO Game is a comprehensive implementation of the classic UNO card game that runs directly within Reddit posts as a React web application. The game features a complete three-screen experience: a sophisticated lobby system for game discovery and creation, full UNO gameplay with all 108 traditional cards, and a celebratory post-game screen with statistics and replay options.

The game includes all classic UNO elements: number cards (0-9 in four colors), action cards (Skip ⊘, Reverse ⟲, Draw Two +2), wild cards (Wild W, Wild Draw Four +4), proper turn management with direction changes, color selection for wild cards, the iconic UNO call system, and comprehensive multiplayer support for 2-10 players. Built with React 19 and TypeScript, it features advanced state management, real-time game synchronization, and a mobile-first responsive design optimized for Reddit's ecosystem.

**Current Status**: The game is a complete, production-ready implementation featuring a sophisticated frontend with three main screens (Lobby, Game, Post-Game), a fully integrated Express backend with Redis persistence, a complete UNO game engine with rule validation, real-time multiplayer functionality, and comprehensive mobile optimization with touch gestures and responsive layouts.

### Current Game Features

- **🎮 Complete Game Interface**: Fully functional React-based UNO game with responsive design and orientation-aware layouts
- **🏠 Advanced Lobby System**: Create and join games with customizable settings (2-10 players, privacy, spectators)
- **🃏 Full Card System**: All 108 UNO cards including number cards, action cards (Skip, Reverse, Draw Two), and wild cards
- **📱 Mobile-First Design**: Touch-optimized interface with swipe gestures, double-tap to play, and responsive layouts
- **🎨 Reddit Integration**: Native theming, user authentication, and Reddit-style UI components
- **⚡ Real-Time Updates**: Live game state synchronization with polling-based updates (10-second intervals)
- **🎯 Smart Gameplay**: Automatic playable card detection, turn management, and UNO call system
- **🏆 Post-Game Experience**: Winner celebration screens with statistics and replay options
- **🔧 Complete Backend**: Express server with Redis persistence and comprehensive UNO game engine
- **🌐 Server Status Monitoring**: Real-time connectivity indicators with automatic retry functionality

### Core Game Features

- **Complete UNO Card Set**: All 108 cards including number cards (0-9 in four colors), action cards (Skip ⊘, Reverse ⟲, Draw Two +2), and wild cards (Wild W, Wild Draw Four +4)
- **Full Multiplayer Support**: 2-10 players with real-time turn management and game state synchronization
- **Advanced Lobby System**: Create custom games with player limits, privacy settings, and spectator options
- **Responsive Design**: Optimized for desktop, tablet, and mobile with touch-friendly interactions
- **Reddit Integration**: Native authentication, theming, and user profiles through Reddit's platform
- **Rich Animations**: Card play animations, turn transitions, and celebratory effects
- **Comprehensive Game Logic**: Proper UNO rules including direction changes, color matching, and penalty enforcement
- **Three Main Screens**: Lobby (game discovery), Game (active gameplay), and Post-Game (results and replay options)

## What Makes This Game Innovative?

### 🎮 **Native Reddit Integration**

- **Zero-Download Gaming**: Runs directly within Reddit posts using Devvit's web framework - no external websites, apps, or downloads required
- **Seamless Authentication**: Integrates with Reddit's user authentication and profile system, using real Reddit usernames and avatars
- **Feed-Native Experience**: Appears in users' Reddit feeds like any other post but transforms into a full interactive React game when launched
- **Moderator-Friendly**: Automatic post creation and moderator menu integration for easy subreddit deployment
- **Advanced API Service**: Robust API layer with intelligent retry logic (60-second timeout), comprehensive error management, and automatic server connectivity monitoring specifically designed for Reddit's infrastructure

### 🎨 **Reddit-Native Design System**

- **Adaptive Theming**: Automatically detects and adapts to Reddit's light and dark themes using CSS custom properties
- **Brand Consistency**: Uses Reddit's official color palette (#ff4500 orange, #0079d3 blue) throughout the interface while maintaining UNO's iconic colors
- **Accessibility-First**: Custom UNO color system (#e53e3e red, #3182ce blue, #38a169 green, #d69e2e yellow) meets WCAG contrast requirements
- **Mobile-Optimized**: Mobile-first responsive design specifically optimized for Reddit's mobile app experience

### 🚀 **Three-Screen Game Experience**

- **Sophisticated Lobby System**: Complete game discovery with GameLobbyList showing available games, CreateGameForm with expandable settings (2-10 players, privacy controls, spectator mode), and PlayerList displaying joined players with Reddit avatars
- **Immersive Game Screen**: Full GameBoard with virtual table layout, responsive PlayerHand with touch gestures, comprehensive ActionPanel with Play/Draw/UNO buttons, and real-time GameStatus indicators
- **Celebratory Post-Game Screen**: Winner celebration with confetti animations, comprehensive statistics, player rankings, and replay options (Play Again, Create New Game, Return to Lobby)
- **Intelligent Navigation**: Smooth transitions between screens with proper state management and error handling

### 🎯 **Complete UNO Experience**

- **All 108 UNO Cards**: Complete card set with number cards (0-9), action cards (Skip ⊘, Reverse ⟲, Draw Two +2), and wild cards (Wild W, Wild Draw Four +4)
- **Advanced Card Interface**: PlayerHand component with responsive layouts (horizontal scroll on mobile, adaptive grid on desktop) and double-tap to play functionality
- **Interactive Wild Cards**: Touch-optimized color picker modal for wild card selection with visual feedback
- **Smart Card Validation**: Real-time playable card detection with visual indicators and smooth animations
- **Complete Rule Implementation**: Proper turn management, direction changes, UNO call system, and penalty enforcement

### 📱 **Cross-Platform Excellence**

- **Touch-First Design**: Optimized with minimum 44px touch targets, swipe navigation, and gesture recognition
- **Responsive Layouts**: Automatically adapts between mobile (horizontal scroll), tablet (adaptive grid), and desktop (full grid) layouts
- **Advanced Gesture System**: Supports tap selection, double-tap instant play, horizontal swipe navigation, and momentum scrolling
- **Rich Animation System**: 30+ CSS keyframe animations for card plays, turn transitions, error feedback, and celebration effects
- **Orientation Awareness**: Dynamic layouts that adapt to portrait/landscape orientations with optimized component placement

### 🏗️ **Modern Architecture & Performance**

- **Type-Safe Development**: React 19 with TypeScript providing complete type safety across client, server, and shared modules
- **Centralized State Management**: GameContext with reducer pattern for predictable state updates and debugging
- **Modular Component Architecture**: Organized by feature (screens, lobby, game, UI) for maintainability and scalability
- **Enterprise-Grade API Service**: Advanced GameApiService with intelligent retry policies, caching (15-second TTL), and optimistic updates
- **Robust Error Handling**: Multi-layered error management with user-friendly messages and automatic retry mechanisms
- **Complete Game Engine**: Sophisticated UNO game engine with full rule validation, turn management, and state serialization
- **Real-time Multiplayer**: Live game state synchronization with 10-second polling intervals and automatic server connectivity monitoring

## Current Game Implementation

### **Three Main Screens**

The UNO game is built around three core screens that provide a complete gaming experience:

#### **1. Lobby Screen (`LobbyScreen.tsx`)**
- **Game Discovery**: Browse available games with real-time status indicators
- **Game Creation**: Create custom games with settings for 2-10 players, privacy controls, and spectator options
- **Server Status**: Real-time connectivity monitoring with automatic retry functionality
- **Player Management**: View joined players with Reddit avatars and host indicators
- **Auto-Refresh**: Games list refreshes every 60 seconds to show current availability

#### **2. Game Screen (`GameScreen.tsx`)**
- **Responsive Layout**: Adapts to portrait/landscape orientation with optimized component placement
- **Game Board**: Virtual table showing discard pile, draw pile, and player positions
- **Player Hand**: Touch-optimized card display with swipe navigation and playable card highlighting
- **Action Panel**: Play Card, Draw Card, and UNO buttons with real-time validation
- **Game Status**: Live turn indicators, player card counts, and game direction display
- **Real-time Updates**: Game state synchronization every 10 seconds with optimistic updates

#### **3. Post-Game Screen (`PostGameScreen.tsx`)**
- **Winner Celebration**: Animated victory display with confetti and statistics
- **Game Results**: Complete player rankings and final scores
- **Replay Options**: Play Again (rematch), Create New Game, or Return to Lobby
- **Previous Players**: Display of previous game participants for easy rematch coordination

### **Core Game Components**

#### **GameBoard Component**
- Displays the central game area with discard pile and draw pile
- Shows current color indicator and game direction arrows
- Responsive design adapts to different screen sizes and orientations

#### **PlayerHand Component**
- **Mobile**: Horizontal scrolling with swipe gestures and momentum scrolling
- **Desktop**: Grid layout with hover effects and mouse wheel support
- **Touch Optimization**: 44px minimum touch targets for all interactive elements
- **Visual Feedback**: Playable cards highlighted with pulsing indicators
- **Double-tap to Play**: Instant card play with smooth animations

#### **ActionPanel Component**
- **Play Card**: Validates selection and handles wild card color picker
- **Draw Card**: Draws from deck with automatic hand updates
- **Call UNO**: Appears when player has 2 cards, required before playing second-to-last card
- **Loading States**: Visual feedback during all actions with spinners and disabled states

#### **GameStatus Component**
- **Turn Indicators**: Clear display of whose turn it is with animated highlights
- **Player Information**: All players' card counts, UNO status, and avatars
- **Game Direction**: Visual arrows showing clockwise/counterclockwise play
- **Real-time Updates**: Automatically updates as game state changes

### **State Management Architecture**

#### **GameContext (`GameContext.tsx`)**
- **Centralized State**: Single source of truth for all game data
- **Reducer Pattern**: Predictable state updates with action creators
- **Type Safety**: Full TypeScript integration with shared interfaces
- **Screen Navigation**: Manages transitions between lobby, game, and post-game screens

#### **API Integration (`useGameApi.ts`)**
- **Game Management**: Create, join, leave, and start games
- **Game Actions**: Play cards, draw cards, call UNO with error handling
- **Real-time Polling**: Automatic game state synchronization
- **Optimistic Updates**: Immediate UI feedback with server reconciliation
- **Error Recovery**: Comprehensive error handling with user-friendly messages

### **Game Logic Implementation**

#### **Card Validation (`gameUtils.ts`)**
- **Playable Card Detection**: Automatic highlighting of valid moves
- **Color Matching**: Supports color, number, and symbol matching rules
- **Wild Card Handling**: Special logic for wild and wild draw four cards
- **Turn Management**: Proper turn advancement with skip and reverse logic

#### **Real-time Features**
- **Polling System**: 10-second intervals for game state updates
- **Optimistic Updates**: Immediate UI feedback for better user experience
- **Server Status Monitoring**: Automatic connectivity checks with retry logic
- **Error Handling**: Graceful degradation when server is unavailable

## Technology Stack

- **[Devvit](https://developers.reddit.com/)**: Reddit's developer platform for building native Reddit apps
- **[React 19](https://react.dev/)**: Modern UI framework with concurrent features and TypeScript support
- **[Vite](https://vite.dev/)**: Fast build tool with hot module replacement for development
- **[Express](https://expressjs.com/)**: Backend API server for game logic and Reddit integration
- **[Tailwind CSS](https://tailwindcss.com/)**: Utility-first CSS framework with custom UNO theming
- **[TypeScript](https://www.typescriptlang.org/)**: Full type safety across client, server, and shared modules
- **[Redis](https://redis.io/)**: Data persistence layer for game state and player sessions (via Devvit)

### **Key Libraries & Tools**

- **State Management**: React Context with useReducer for predictable state updates
- **API Layer**: Custom ApiService with retry logic, caching, and error handling
- **Game Engine**: Complete UNO rule implementation with serialization support
- **Responsive Design**: CSS Grid, Flexbox, and custom media queries for cross-device compatibility
- **Touch Optimization**: Custom gesture handling for mobile-first experience

## How to Play UNO Game

### 🎯 **Game Objective**

Be the first player to get rid of all your cards! When you have only one card left, don't forget to call "UNO!" or you'll be penalized with additional cards.

### 🎮 **Game Flow Overview**

The UNO game follows a three-screen flow designed for optimal user experience:

1. **Lobby Screen**: Browse and join games, or create your own custom game
2. **Game Screen**: Play UNO with real-time multiplayer functionality
3. **Post-Game Screen**: View results, celebrate winners, and start new games

Each screen is fully responsive and optimized for both mobile and desktop play.

### 🚀 **Getting Started**

#### **Step 1: Access the Game**

1. **Find the Game**: Locate the UNO Game post in your Reddit feed or target subreddit
2. **Launch the App**: Click the "Launch App" button to open the game in full-screen webview mode
3. **Instant Play**: The React application loads directly in your browser - no downloads, installations, or external sites needed!
4. **Server Check**: The game automatically checks server connectivity and displays status indicators
5. **User Profile**: Your Reddit username and avatar are automatically loaded for the game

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

1. **Browse Games**: Scroll through the "Available Games" list showing all public lobbies with auto-refresh every 60 seconds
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
- **Mobile Landscape**: GameBoard on left (2 columns), GameStatus and ActionPanel on right (2 columns), PlayerHand at bottom
- **Desktop**: GameStatus on left sidebar, GameBoard in center (2 columns), ActionPanel on right sidebar, PlayerHand at bottom

**Key Interface Components:**

- **GameBoard (Center)**: Virtual table showing discard pile (top card visible), draw pile (card count), current color indicator, and player positions around the board
- **PlayerHand (Bottom)**: Your cards with responsive layouts and touch-friendly interactions
- **ActionPanel (Side/Bottom)**: Play Card, Draw Card, and UNO buttons with real-time status updates and loading states
- **GameStatus (Side/Top)**: Current turn indicator, all players' card counts, UNO status, and game direction arrows
- **Header Controls**: Game refresh button and leave game option with loading states

#### **Step 4: Playing Your Turn**

**Viewing and Managing Your Cards:**

1. **Card Display**: Your hand shows in the PlayerHand component with different layouts:
   - **Mobile**: Horizontal scrolling with swipe gestures, scroll hints, and smooth auto-centering
   - **Desktop**: Grid layout with hover effects and mouse wheel support
2. **Card Information**: Each card shows:
   - Color background (red, blue, green, yellow, or black for wild cards)
   - Number or symbol (⊘ for Skip, ⟲ for Reverse, +2 for Draw Two, W for Wild, +4 for Wild Draw Four)
   - Corner symbols for easy identification
   - Playable indicator (visual highlighting) when card can be played based on current game state

**Making Your Move:**

1. **Card Selection**:
   - **Click/Tap**: Select any card - it moves up slightly with orange border and scale effect
   - **Visual Feedback**: Selected cards show orange glow and selection indicators
   - **Deselection**: Click the same card again to deselect
2. **Playing Cards**:
   - **Method 1**: Select a card, then click "Play Card" button in ActionPanel
   - **Method 2**: Double-tap/double-click any playable card for instant play with smooth animation
   - **Validation**: Only playable cards (matching color, number, or symbol) can be played
   - **Wild Cards**: Automatically open color picker modal with four color options when played
3. **Card Navigation**:
   - **Desktop**: Use mouse wheel to scroll through cards, hover effects for better visibility
   - **Mobile**: Horizontal swipe gestures with momentum scrolling and auto-center on selection
4. **Drawing Cards**:
   - **When to Draw**: Click "Draw Card" when you can't or don't want to play any cards
   - **Visual Feedback**: Button shows loading spinner during action
   - **Auto-Update**: New cards automatically appear in your hand with entrance animations
5. **Calling UNO**:
   - **Timing**: UNO button appears when you have exactly 2 cards left
   - **Requirement**: Must call UNO before playing your second-to-last card
   - **Visual Indicators**: Game tracks UNO status and shows appropriate warnings

**Turn Management:**

- **Active Turn**: Your player area glows with animated orange highlight and pulsing indicators
- **Status Messages**: Clear turn indicators in GameStatus component showing whose turn it is
- **Waiting State**: All action buttons disabled with gray styling when it's not your turn
- **Transitions**: Smooth animations between players with turn highlight effects
- **Real-time Updates**: Game state updates every 10 seconds to keep all players synchronized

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
4. **Post-Game Options**: Play again with same players, create new game, return to lobby, or show results again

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
- **Show Results Again**: Re-display the winner celebration and statistics screen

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

### Testing the Game

1. Run `npm run dev` to start the development environment
2. Open the provided playtest URL (e.g., `https://www.reddit.com/r/unohl_dev?playtest=unohl`)
3. Click "Launch App" to open the game in full-screen mode
4. The game will automatically load the lobby screen where you can create or join games
5. Server connectivity is monitored in real-time with visual indicators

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

- **Intelligent ApiService**: Comprehensive API service with configurable retry logic, timeout management, and error handling
- **Smart Retry Logic**: Reduced retry attempts (2 max) with intelligent conditions for "failed to fetch" scenarios
- **Reddit-Specific Error Handling**: Specialized error management for Reddit API responses and server connectivity
- **Connection Monitoring**: Real-time server status checking with automatic retry functionality
- **Type-Safe API Layer**: Complete TypeScript interfaces for all API requests and responses

#### **Lobby System**

- **GameLobbyList Component**: Displays available games with real-time status updates and manual refresh functionality
- **CreateGameForm Component**: Expandable form with player limits (2-10), privacy settings, spectator options, and turn time limits
- **PlayerList Component**: Shows joined players with Reddit avatars, host indicators, and real-time status
- **Smart Game Discovery**: Filtering by availability, player count, and game settings with auto-refresh every 30 seconds
- **Server Status Integration**: Real-time server connectivity monitoring with user-friendly error messages

#### **Game Interface**

- **GameScreen Component**: Complete responsive game board with orientation-aware layouts (portrait/landscape) and loading states
- **PlayerHand Component**: Advanced card display with touch gestures, double-tap to play, swipe navigation, and smooth animations
- **ActionPanel Component**: Play Card, Draw Card, and UNO buttons with proper state management and color picker modal
- **GameStatus Component**: Real-time player status indicators with turn animations and game state visualization
- **GameBoard Component**: Virtual table layout with discard pile, draw pile, player positions, and direction indicators
- **Header Controls**: Game refresh functionality and leave game options with proper error handling

#### **State Management**

- **GameContext**: Centralized React Context with reducer pattern for predictable state updates
- **Type-Safe Actions**: Comprehensive action creators with helper functions for all game operations
- **Real-Time Updates**: Live game state synchronization with automatic playable card calculation
- **Error State Management**: Comprehensive error handling with user-friendly messages and recovery options
- **Screen Navigation**: Smooth transitions between lobby, game, and post-game screens with proper state preservation

#### **UI/UX Excellence**

- **Reddit Theme Integration**: Automatic light/dark mode detection with CSS custom properties and Reddit brand colors
- **Advanced Responsive Design**: Mobile-first approach with orientation-aware layouts and touch-optimized interactions
- **Comprehensive Animation System**: 30+ CSS keyframe animations for card plays, turn transitions, error feedback, and celebrations
- **Enhanced Accessibility**: WCAG-compliant contrast ratios, keyboard navigation, screen reader support, and focus management
- **Touch Gesture System**: Swipe navigation, double-tap actions, momentum scrolling, and proper touch target sizing (44px minimum)
- **Loading States**: Sophisticated loading indicators with spinners, error states, and smooth transitions
- **Server Status Indicators**: Real-time connectivity monitoring with visual feedback and retry options

### ✅ **Fully Implemented Features**

#### **Complete Backend & Game Engine**

- **Complete UNO Game Engine**: Sophisticated game engine with full rule validation, turn management, and state serialization
- **Express Server Integration**: Comprehensive API endpoints for game management with Redis persistence
- **Real-time Multiplayer**: Live game state synchronization with 10-second polling intervals
- **Game Engine Adapter**: Bridge between frontend game state and backend UNO engine logic
- **Server Status Monitoring**: Real-time connectivity indicators with automatic retry functionality

#### **Advanced Features**

- **Post-Game Experience**: Winner celebration screens with statistics and replay options
- **Game Statistics**: Comprehensive game metrics and player performance tracking
- **Enhanced Error Handling**: Robust error recovery and user feedback systems
- **Optimistic Updates**: Client-side optimistic updates for smooth gameplay experience

### 🎯 **Future Enhancements**

#### **Advanced Features**

- **Spectator Mode**: Watch-only access to ongoing games with real-time updates
- **Tournament System**: Multi-round competitions with brackets and leaderboards
- **Achievement System**: Player statistics, badges, and unlockable rewards
- **Enhanced Animations**: Physics-based card movements and particle effects
- **Voice Chat Integration**: Optional voice communication during gameplay

#### **Platform Enhancements**

- **Reddit API Integration**: Enhanced user profile data and subreddit-specific features
- **Advanced Moderation**: Enhanced host controls, game management, and player moderation tools
- **Performance Optimization**: Further improvements to loading times and responsiveness
- **WebSocket Integration**: Real-time updates without polling for even smoother gameplay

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

// Advanced API service with caching and optimistic updates
const gameApiService = new GameApiService({
  cacheTimeout: 15000, // 15-second cache TTL
  pollingInterval: 10000, // 10-second polling for real-time updates
  optimisticUpdates: true,
  retryConfig: {
    maxRetries: 2,
    retryDelay: 2000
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

## Current Implementation Status

This UNO game represents a **complete, production-ready implementation** featuring:

### **Frontend Excellence**
- **React 19 + TypeScript**: Modern component architecture with full type safety
- **Advanced State Management**: GameContext with reducer pattern for predictable updates
- **Responsive Design**: Mobile-first approach with orientation-aware layouts
- **Touch Optimization**: 44px minimum touch targets, swipe gestures, double-tap actions
- **Rich Animations**: 30+ CSS keyframe animations for smooth user experience

### **Backend Integration**
- **Express Server**: Comprehensive API with `/api/*` endpoints
- **Redis Persistence**: Game state and player session storage
- **UNO Game Engine**: Complete rule validation and turn management
- **Real-time Updates**: 10-second polling with optimistic updates
- **Error Handling**: Robust error recovery and user feedback

### **Game Features**
- **Complete UNO Rules**: All 108 cards with proper validation
- **Multiplayer Support**: 2-10 players with real-time synchronization
- **Advanced Lobby System**: Customizable game creation and discovery
- **Post-Game Experience**: Winner celebrations and replay options

## Contributing

This UNO game is built as a demonstration of Reddit's Devvit platform capabilities. The codebase showcases:

- Modern React development with TypeScript
- Real-time multiplayer game architecture
- Reddit platform integration
- Mobile-first responsive design
- Comprehensive game state management
- Complete backend implementation with game engine

## Cursor Integration

This project comes with a pre-configured Cursor environment. To get started, [download Cursor](https://www.cursor.com/downloads) and enable the `devvit-mcp` when prompted for enhanced development experience.
