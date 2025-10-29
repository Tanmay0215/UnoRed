# Requirements Document

## Introduction

This document defines the requirements for the UNO Game Logic & Engine, which provides the core gameplay mechanics for a multiplayer UNO game that will be integrated into a Reddit Devvit application. The engine handles all game rules, state management, and turn logic independent of UI or platform-specific implementations.

## Glossary

- **Game_Engine**: The core UNO gameplay logic system that manages game state and enforces rules
- **Player**: A participant in a UNO game, identified by a unique player ID
- **Card**: A UNO game card with color, type, and value properties
- **Deck**: The collection of all UNO cards used in the game
- **Draw_Pile**: The face-down stack of cards players draw from
- **Discard_Pile**: The face-up stack of played cards
- **Game_State**: The complete current state of a UNO game including players, cards, and turn information
- **Turn_Direction**: The order in which players take turns (clockwise or counterclockwise)
- **Wild_Card**: A card that allows the player to choose the next color
- **Action_Card**: Cards that perform special actions (Skip, Reverse, Draw Two, Wild Draw Four)
- **UNO_Call**: A declaration a player must make when they have one card remaining

## Requirements

### Requirement 1

**User Story:** As a game developer, I want to initialize a new UNO game, so that players can start playing with proper game setup.

#### Acceptance Criteria

1. WHEN a new game is created, THE Game_Engine SHALL initialize a standard 108-card UNO deck
2. WHEN players are added to the game, THE Game_Engine SHALL deal 7 cards to each player
3. WHEN the game starts, THE Game_Engine SHALL place one card from the Draw_Pile to the Discard_Pile as the starting card
4. IF the starting card is an Action_Card, THEN THE Game_Engine SHALL handle the initial action before the first player's turn
5. WHEN the game is initialized, THE Game_Engine SHALL set the Turn_Direction to clockwise

### Requirement 2

**User Story:** As a player, I want to play valid cards during my turn, so that I can progress in the game according to UNO rules.

#### Acceptance Criteria

1. WHEN it is a player's turn, THE Game_Engine SHALL validate that played cards match the top Discard_Pile card by color or number
2. WHEN a Wild_Card is played, THE Game_Engine SHALL allow the player to specify the next color
3. WHEN an invalid card is played, THE Game_Engine SHALL reject the move and maintain the current game state
4. WHEN a valid card is played, THE Game_Engine SHALL move the card from the player's hand to the Discard_Pile
5. WHEN a card is successfully played, THE Game_Engine SHALL advance to the next player's turn

### Requirement 3

**User Story:** As a player, I want Action_Cards to execute their effects, so that the game follows standard UNO rules.

#### Acceptance Criteria

1. WHEN a Skip card is played, THE Game_Engine SHALL skip the next player's turn
2. WHEN a Reverse card is played, THE Game_Engine SHALL change the Turn_Direction
3. WHEN a Draw Two card is played, THE Game_Engine SHALL force the next player to draw 2 cards and skip their turn
4. WHEN a Wild Draw Four card is played, THE Game_Engine SHALL force the next player to draw 4 cards and skip their turn
5. WHEN a Wild Draw Four is played, THE Game_Engine SHALL allow the current player to choose the next color

### Requirement 4

**User Story:** As a player, I want to draw cards when I cannot play, so that I can continue participating in the game.

#### Acceptance Criteria

1. WHEN a player cannot play any card, THE Game_Engine SHALL allow the player to draw one card from the Draw_Pile
2. WHEN the Draw_Pile is empty, THE Game_Engine SHALL shuffle the Discard_Pile (except the top card) to create a new Draw_Pile
3. WHEN a player draws a playable card, THE Game_Engine SHALL allow the player to immediately play that card
4. WHEN a player draws an unplayable card, THE Game_Engine SHALL end the player's turn
5. WHEN a card is drawn, THE Game_Engine SHALL add it to the player's hand

### Requirement 5

**User Story:** As a player, I want to declare UNO when I have one card left, so that I can avoid penalties according to game rules.

#### Acceptance Criteria

1. WHEN a player has exactly one card remaining, THE Game_Engine SHALL require a UNO_Call before the next player's turn
2. WHEN a player fails to make a UNO_Call and is caught, THE Game_Engine SHALL force the player to draw 2 penalty cards
3. WHEN a UNO_Call is made with more than one card, THE Game_Engine SHALL apply a 2-card penalty
4. WHEN a UNO_Call is made correctly, THE Game_Engine SHALL mark the player as having declared UNO
5. WHEN a player plays their second-to-last card, THE Game_Engine SHALL enable UNO_Call validation

### Requirement 6

**User Story:** As a game system, I want to detect game end conditions, so that winners can be determined and new games can begin.

#### Acceptance Criteria

1. WHEN a player has zero cards remaining, THE Game_Engine SHALL declare that player as the winner
2. WHEN a game ends, THE Game_Engine SHALL calculate points based on remaining cards in other players' hands
3. WHEN the game ends, THE Game_Engine SHALL set the game state to completed
4. WHEN a winner is declared, THE Game_Engine SHALL prevent further card plays
5. WHEN the game ends, THE Game_Engine SHALL provide final scores for all players

### Requirement 7

**User Story:** As a developer, I want to access complete game state information, so that I can integrate the engine with UI and backend systems.

#### Acceptance Criteria

1. THE Game_Engine SHALL provide the current player's turn information at any time
2. THE Game_Engine SHALL expose each player's card count without revealing specific cards
3. THE Game_Engine SHALL provide the current top card of the Discard_Pile
4. THE Game_Engine SHALL indicate the current Turn_Direction
5. THE Game_Engine SHALL expose game status (active, completed, waiting for players)

### Requirement 8

**User Story:** As a developer, I want to serialize and deserialize game state, so that games can be persisted and restored across sessions.

#### Acceptance Criteria

1. THE Game_Engine SHALL export complete game state as a JSON object
2. THE Game_Engine SHALL restore game state from a valid JSON object
3. WHEN game state is exported, THE Game_Engine SHALL include all player hands, deck state, and turn information
4. WHEN game state is imported, THE Game_Engine SHALL validate the state before restoration
5. THE Game_Engine SHALL maintain game integrity across serialization cycles