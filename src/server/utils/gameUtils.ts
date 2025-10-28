// Game utility functions
import { GameSession } from '../../shared/types/lobby';
import { UnoGameState } from '../../shared/types/api';
import { GameAction } from '../../shared/types/game';

export function generateGameId(): string {
  return `game_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}

export function generateLobbyId(): string {
  return `lobby_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}

export function isValidGameAction(action: GameAction): boolean {
  const validTypes = ['play_card', 'draw_card', 'call_uno', 'skip_turn'];
  return validTypes.includes(action.type) && 
         typeof action.playerId === 'string' && 
         action.playerId.length > 0;
}

export function transformGameSessionToState(session: GameSession): UnoGameState {
  const gameState: UnoGameState = {
    id: session.id,
    players: session.players.map(username => {
      const userId = `user_${Buffer.from(username).toString('base64').slice(0, 8)}`;
      const avatarIndex = Math.abs(username.split('').reduce((a, b) => a + b.charCodeAt(0), 0)) % 20;
      const defaultAvatar = `https://www.redditstatic.com/avatars/defaults/v2/avatar_default_${avatarIndex}.png`;
      
      return {
        id: userId,
        username,
        avatar: defaultAvatar,
        cardCount: 0, // Will be populated from game engine
        hasCalledUno: false,
        isActive: username === session.currentPlayer
      };
    }),
    currentPlayerIndex: session.players.indexOf(session.currentPlayer),
    direction: 'clockwise', // Default, will be updated from game engine
    discardPile: [], // Will be populated from game engine
    drawPileCount: 108, // Standard UNO deck size
    currentColor: 'red', // Will be populated from game engine
    gamePhase: session.status === 'waiting' ? 'lobby' : 
               session.status === 'active' ? 'playing' : 'finished'
  };

  // Populate from game engine state if available
  if (session.gameEngineState) {
    if (session.gameEngineState.direction) {
      gameState.direction = session.gameEngineState.direction;
    }
    if (session.gameEngineState.currentColor) {
      gameState.currentColor = session.gameEngineState.currentColor;
    }
    if (session.gameEngineState.discardPile) {
      gameState.discardPile = session.gameEngineState.discardPile;
    }
    if (session.gameEngineState.drawPile) {
      gameState.drawPileCount = session.gameEngineState.drawPile.length;
    }
    if (session.gameEngineState.currentPlayerIndex !== undefined) {
      gameState.currentPlayerIndex = session.gameEngineState.currentPlayerIndex;
    }
  }

  // Only add winner if game is completed
  if (session.status === 'completed') {
    // TODO: Get winner from game engine when implemented
    // gameState.winner = gameEngine.getWinner(session.gameEngineState);
  }

  return gameState;
}

export function validatePlayerInGame(gameSession: GameSession, playerId: string): boolean {
  return gameSession.players.includes(playerId);
}

export function isPlayerTurn(gameSession: GameSession, playerId: string): boolean {
  return gameSession.currentPlayer === playerId;
}

export function calculateGameDuration(startTime: Date, endTime: Date): number {
  return Math.floor((endTime.getTime() - startTime.getTime()) / 1000);
}

// Game Engine Integration Utilities

/**
 * Validates that a game action has all required fields
 */
export function validateGameActionStructure(action: GameAction): boolean {
  if (!action || typeof action !== 'object') {
    return false;
  }

  // Check required fields
  if (!action.type || !action.playerId || typeof action.timestamp !== 'number') {
    return false;
  }

  // Validate action-specific fields
  switch (action.type) {
    case 'play_card':
      return typeof action.cardId === 'string' && action.cardId.length > 0;
    case 'draw_card':
    case 'skip_turn':
      return true;
    case 'call_uno':
      return true;
    default:
      return false;
  }
}

/**
 * Creates a standardized game action object
 */
export function createGameAction(
  type: GameAction['type'],
  playerId: string,
  options: { cardId?: string; chosenColor?: string } = {}
): GameAction {
  return {
    type,
    playerId,
    cardId: options.cardId,
    chosenColor: options.chosenColor,
    timestamp: Date.now(),
  };
}

/**
 * Validates UNO color selection
 */
export function isValidUnoColor(color: string): boolean {
  return ['red', 'blue', 'green', 'yellow'].includes(color);
}

/**
 * Checks if a player can perform an action based on game state
 */
export function canPlayerAct(gameState: UnoGameState, playerId: string): boolean {
  // Game must be in playing phase
  if (gameState.gamePhase !== 'playing') {
    return false;
  }

  // Must be player's turn
  const currentPlayer = gameState.players[gameState.currentPlayerIndex];
  return currentPlayer && currentPlayer.id === playerId;
}

/**
 * Gets player by ID from game state
 */
export function getPlayerById(gameState: UnoGameState, playerId: string) {
  return gameState.players.find(player => player.id === playerId);
}

/**
 * Checks if game has minimum players to start
 */
export function hasMinimumPlayers(playerCount: number): boolean {
  return playerCount >= 2; // UNO minimum
}

/**
 * Checks if game has maximum players
 */
export function hasMaximumPlayers(playerCount: number): boolean {
  return playerCount <= 10; // UNO maximum
}

/**
 * Creates error response for invalid game actions
 */
export function createActionError(message: string, code?: string) {
  return {
    success: false,
    error: message,
    code: code || 'INVALID_ACTION',
    timestamp: new Date().toISOString(),
  };
}

/**
 * Sanitizes player input for game actions
 */
export function sanitizePlayerInput(input: any): any {
  if (typeof input === 'string') {
    return input.trim().substring(0, 100); // Limit string length
  }
  if (typeof input === 'number') {
    return Math.max(0, Math.min(input, 1000)); // Reasonable number bounds
  }
  return input;
}
