# UNO Game for Reddit

A fully-featured multiplayer UNO card game built for Reddit's developer platform, bringing the classic card game experience directly to Reddit posts.

## What is UNO Game?

UNO Game is an interactive multiplayer card game that runs natively within Reddit posts. Players can create game lobbies, join existing games, and play the classic UNO card game with other Reddit users in real-time. The game features a complete UNO experience with all traditional cards (number cards, Skip, Reverse, Draw Two, Wild, and Wild Draw Four), proper game rules, and an intuitive user interface designed specifically for Reddit's ecosystem.

## What Makes This Game Innovative?

### 🎮 **Native Reddit Integration**

- Runs directly within Reddit posts - no external websites or downloads required
- Seamlessly integrates with Reddit's user system and theming
- Appears in users' feeds like any other Reddit post but with interactive gameplay

### 🎨 **Reddit-Native Design**

- Automatically adapts to Reddit's light and dark themes
- Uses Reddit's color palette and design language for a native feel
- Mobile-first responsive design optimized for Reddit's mobile app

### 🚀 **Real-Time Multiplayer**

- Support for 2-10 players in a single game
- Real-time game state synchronization across all players
- Live lobby system showing available games and player counts

### 🎯 **Complete UNO Experience**

- Full implementation of official UNO rules
- All card types: Number cards (0-9), Skip, Reverse, Draw Two, Wild, Wild Draw Four
- Proper turn management, direction changes, and color selection
- UNO call system with penalty enforcement

### 📱 **Cross-Platform Compatibility**

- Optimized for both desktop and mobile Reddit experiences
- Touch-friendly interface with minimum 44px touch targets
- Responsive layouts that adapt to different screen sizes

## Technology Stack

- **[Devvit](https://developers.reddit.com/)**: Reddit's developer platform for building native Reddit apps
- **[React](https://react.dev/)**: Modern UI framework with TypeScript support
- **[Vite](https://vite.dev/)**: Fast build tool and development server
- **[Express](https://expressjs.com/)**: Backend API server for game logic
- **[Tailwind CSS](https://tailwindcss.com/)**: Utility-first CSS framework with custom UNO theming
- **[TypeScript](https://www.typescriptlang.org/)**: Full type safety across client and server

## How to Play UNO Game

### 🎯 **Game Objective**

Be the first player to get rid of all your cards! When you have only one card left, don't forget to call "UNO!" or you'll be penalized.

### 🚀 **Getting Started**

#### **Step 1: Access the Game**

1. Find the UNO Game post in your Reddit feed
2. Click the "Launch App" button to open the game in full-screen mode
3. The game will load directly in your browser - no downloads needed!

#### **Step 2: Join or Create a Game**

1. **Create a New Game:**
   - Click the "Create Game" button on the lobby screen
   - Configure your game settings (player limit, privacy options)
   - Wait for other players to join your lobby
2. **Join an Existing Game:**
   - Browse the list of available games in the lobby
   - Click "Join" on any game that isn't full
   - Wait for the host to start the game

#### **Step 3: Playing Your Turn**

1. **View Your Cards:** Your hand is displayed on the right side of the screen
2. **Select a Card:** Click on any card in your hand to select it
3. **Play a Card:**
   - Click "Play Card" to play your selected card
   - The card must match the color or number/symbol of the top card
   - Wild cards can be played anytime
4. **Draw Cards:** If you can't play, click "Draw Card" to draw from the deck
5. **Call UNO:** When you have one card left, click the "UNO!" button

### 🎴 **Card Types and Rules**

#### **Number Cards (0-9)**

- Must match the color or number of the top card
- Available in Red, Blue, Green, and Yellow

#### **Action Cards**

- **Skip Card:** Next player loses their turn
- **Reverse Card:** Changes the direction of play
- **Draw Two Card:** Next player draws 2 cards and loses their turn

#### **Wild Cards**

- **Wild Card:** Can be played anytime, allows you to choose the next color
- **Wild Draw Four:** Can only be played when you have no other playable cards, next player draws 4 cards and loses their turn

### 🎮 **Game Flow**

1. **Game Start:** Each player receives 7 cards
2. **Turn Order:** Players take turns clockwise (unless reversed)
3. **Playing Cards:** On your turn, you must:
   - Play a matching card, OR
   - Draw a card from the deck
4. **UNO Call:** When you play your second-to-last card, you must call "UNO!"
5. **Winning:** First player to play all their cards wins the round

### 🏆 **Winning and Scoring**

- **Round Winner:** First player to empty their hand
- **Scoring:** Points are calculated based on cards remaining in opponents' hands
- **Game Stats:** View detailed statistics after each game
- **Play Again:** Start a new round with the same players or return to lobby

### 📱 **Mobile Tips**

- **Card Selection:** Tap cards to select them
- **Scrolling:** Swipe horizontally to view all your cards
- **Touch Targets:** All buttons are optimized for touch interaction
- **Orientation:** Game adapts automatically to portrait/landscape mode

### 🎨 **Visual Indicators**

- **Current Turn:** Active player is highlighted with a glowing border
- **Playable Cards:** Cards you can play are subtly highlighted
- **Selected Card:** Chosen card has an orange border and slight scale effect
- **UNO Status:** Players with one card show a special UNO indicator
- **Game Direction:** Arrows indicate clockwise or counterclockwise play

## Development Setup

> Make sure you have Node 22 downloaded on your machine before running!

1. Clone this repository
2. Run `npm install` to install dependencies
3. Run `npm run dev` to start the development server
4. Open the provided Reddit playtest URL to test the game

## Development Commands

- `npm run dev`: Starts a development server where you can develop your application live on Reddit
- `npm run build`: Builds your client and server projects
- `npm run deploy`: Uploads a new version of your app to Reddit
- `npm run launch`: Publishes your app for review and public use
- `npm run login`: Logs your CLI into Reddit developers platform
- `npm run check`: Type checks, lints, and prettifies your app

## Game Features

### ✅ **Currently Implemented**

- Complete lobby system with game creation and joining
- Full game interface with card display and selection
- Turn-based gameplay mechanics
- UNO button and game actions
- Post-game results and statistics
- Responsive design for mobile and desktop
- Reddit theme integration (light/dark mode)
- Game state management with React Context

### 🚧 **In Development**

- Real-time multiplayer synchronization
- Backend API integration
- Card play animations and visual effects
- Sound effects and haptic feedback
- Advanced game statistics and leaderboards

### 🎯 **Planned Features**

- Spectator mode for watching games
- Private game rooms with invite codes
- Tournament mode with brackets
- Custom game rules and variations
- Achievement system and player profiles

## Project Structure

```
src/
├── client/                 # Frontend React application
│   ├── components/        # React components
│   │   ├── screens/      # Main game screens
│   │   └── Router.tsx    # Screen navigation
│   ├── contexts/         # React Context providers
│   ├── services/         # API service layer
│   └── main.tsx         # Application entry point
├── server/               # Backend Express server
│   └── index.ts         # Server entry point and API routes
└── shared/              # Shared types and utilities
    ├── types/           # TypeScript type definitions
    ├── utils/           # Game logic utilities
    └── constants/       # Game constants and rules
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
