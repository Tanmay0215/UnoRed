/**
 * Core UNO game rules and validation engine
 */

import { UnoCard, CardColor, CardType } from '../types/card.js';
import { GameState, GameStatus, TurnDirection, GameEffectType } from '../types/game-state.js';
import { Player } from '../types/player.js';
import { 
  canPlayCard, 
  isWildCard, 
  isValidWildCardColor, 
  cardExistsInHand, 
  hasPlayableCard,
  getPlayableCards 
} from '../utils/card-utils.js';
import { GameError, GameErrorType, GameActionResult } from '../types/events.js';

/**
 * Validates if a card play is legal according to UNO rules
 */
export function validateCardPlay(
  gameState: GameState, 
  playerId: string, 
  card: UnoCard, 
  chosenColor?: CardColor
): GameError | null {
  // Check if game is completed (prevent further moves)
  if (gameState.status === GameStatus.COMPLETED || gameState.winner !== null) {
    return {
      type: GameErrorType.GAME_NOT_ACTIVE,
      message: 'Game has already ended, no further moves allowed',
      context: { 
        gameStatus: gameState.status,
        winner: gameState.winner 
      }
    };
  }

  // Check if game is active
  if (gameState.status !== GameStatus.ACTIVE) {
    return {
      type: GameErrorType.GAME_NOT_ACTIVE,
      message: 'Game is not currently active',
      context: { gameStatus: gameState.status }
    };
  }

  // Find the player
  const player = gameState.players.find(p => p.id === playerId);
  if (!player) {
    return {
      type: GameErrorType.PLAYER_NOT_FOUND,
      message: `Player ${playerId} not found in game`,
      context: { playerId }
    };
  }

  // Check if it's the player's turn
  const currentPlayer = gameState.players[gameState.currentPlayerIndex];
  if (!currentPlayer || currentPlayer.id !== playerId) {
    return {
      type: GameErrorType.INVALID_MOVE,
      message: 'It is not your turn',
      context: { 
        currentPlayerId: currentPlayer?.id, 
        attemptingPlayerId: playerId 
      }
    };
  }

  // Check if card exists in player's hand
  if (!cardExistsInHand(card, player.hand)) {
    return {
      type: GameErrorType.CARD_NOT_IN_HAND,
      message: 'Card is not in player\'s hand',
      context: { 
        cardId: card.id, 
        playerId,
        handSize: player.hand.length 
      }
    };
  }

  // Get the top card from discard pile
  if (gameState.discardPile.length === 0) {
    return {
      type: GameErrorType.INVALID_STATE,
      message: 'No cards in discard pile',
      context: { discardPileSize: 0 }
    };
  }

  const topCard = gameState.discardPile[gameState.discardPile.length - 1];
  if (!topCard) {
    return {
      type: GameErrorType.INVALID_STATE,
      message: 'Invalid top card in discard pile',
      context: { discardPileSize: gameState.discardPile.length }
    };
  }
  
  // Get current color (might be set by previous wild card)
  const currentColor = getCurrentColor(gameState);

  // Validate the card can be played
  if (!canPlayCard(card, topCard, currentColor)) {
    return {
      type: GameErrorType.INVALID_CARD,
      message: 'Card cannot be played on current top card',
      context: { 
        playedCard: card, 
        topCard, 
        currentColor 
      }
    };
  }

  // If it's a wild card, validate color choice
  if (isWildCard(card)) {
    if (!chosenColor) {
      return {
        type: GameErrorType.INVALID_COLOR_CHOICE,
        message: 'Wild card requires color selection',
        context: { cardType: card.type }
      };
    }

    if (!isValidWildCardColor(chosenColor)) {
      return {
        type: GameErrorType.INVALID_COLOR_CHOICE,
        message: 'Invalid color choice for wild card',
        context: { chosenColor }
      };
    }
  }

  return null; // No errors, move is valid
}

/**
 * Validates if a player can draw a card
 */
export function validateCardDraw(gameState: GameState, playerId: string): GameError | null {
  // Check if game is completed (prevent further moves)
  if (gameState.status === GameStatus.COMPLETED || gameState.winner !== null) {
    return {
      type: GameErrorType.GAME_NOT_ACTIVE,
      message: 'Game has already ended, no further moves allowed',
      context: { 
        gameStatus: gameState.status,
        winner: gameState.winner 
      }
    };
  }

  // Check if game is active
  if (gameState.status !== GameStatus.ACTIVE) {
    return {
      type: GameErrorType.GAME_NOT_ACTIVE,
      message: 'Game is not currently active',
      context: { gameStatus: gameState.status }
    };
  }

  // Find the player
  const player = gameState.players.find(p => p.id === playerId);
  if (!player) {
    return {
      type: GameErrorType.PLAYER_NOT_FOUND,
      message: `Player ${playerId} not found in game`,
      context: { playerId }
    };
  }

  // Check if it's the player's turn
  const currentPlayer = gameState.players[gameState.currentPlayerIndex];
  if (!currentPlayer || currentPlayer.id !== playerId) {
    return {
      type: GameErrorType.INVALID_MOVE,
      message: 'It is not your turn',
      context: { 
        currentPlayerId: currentPlayer?.id, 
        attemptingPlayerId: playerId 
      }
    };
  }

  // Check if draw pile has cards (this will be handled by deck management)
  if (gameState.drawPile.length === 0 && gameState.discardPile.length <= 1) {
    return {
      type: GameErrorType.INSUFFICIENT_CARDS,
      message: 'No cards available to draw',
      context: { 
        drawPileSize: gameState.drawPile.length,
        discardPileSize: gameState.discardPile.length 
      }
    };
  }

  return null; // No errors, draw is valid
}

/**
 * Checks if a player has any valid moves available
 */
export function hasValidMoves(gameState: GameState, playerId: string): boolean {
  const player = gameState.players.find(p => p.id === playerId);
  if (!player || gameState.discardPile.length === 0) {
    return false;
  }

  const topCard = gameState.discardPile[gameState.discardPile.length - 1];
  if (!topCard) {
    return false;
  }

  const currentColor = getCurrentColor(gameState);
  
  return hasPlayableCard(player.hand, topCard, currentColor);
}

/**
 * Gets all valid moves for a player
 */
export function getValidMoves(gameState: GameState, playerId: string): UnoCard[] {
  const player = gameState.players.find(p => p.id === playerId);
  if (!player || gameState.discardPile.length === 0) {
    return [];
  }

  const topCard = gameState.discardPile[gameState.discardPile.length - 1];
  if (!topCard) {
    return [];
  }

  const currentColor = getCurrentColor(gameState);
  
  return getPlayableCards(player.hand, topCard, currentColor);
}

/**
 * Gets the current active color (considering wild card effects)
 */
export function getCurrentColor(gameState: GameState): CardColor | undefined {
  // Check if the last action set a color via wild card
  if (gameState.lastAction?.chosenColor) {
    return gameState.lastAction.chosenColor;
  }

  // Otherwise use the top card's color
  if (gameState.discardPile.length > 0) {
    const topCard = gameState.discardPile[gameState.discardPile.length - 1];
    return topCard?.color || undefined;
  }

  return undefined;
}

/**
 * Validates UNO call timing and conditions
 */
export function validateUnoCall(gameState: GameState, playerId: string): GameError | null {
  // Check if game is active
  if (gameState.status !== GameStatus.ACTIVE) {
    return {
      type: GameErrorType.GAME_NOT_ACTIVE,
      message: 'Game is not currently active',
      context: { gameStatus: gameState.status }
    };
  }

  // Find the player
  const player = gameState.players.find(p => p.id === playerId);
  if (!player) {
    return {
      type: GameErrorType.PLAYER_NOT_FOUND,
      message: `Player ${playerId} not found in game`,
      context: { playerId }
    };
  }

  // Check if player has exactly one card
  if (player.hand.length !== 1) {
    return {
      type: GameErrorType.INVALID_UNO_CALL,
      message: 'UNO can only be called when player has exactly one card',
      context: { 
        playerId,
        cardCount: player.hand.length 
      }
    };
  }

  // Check if player already called UNO
  if (player.hasCalledUno) {
    return {
      type: GameErrorType.INVALID_UNO_CALL,
      message: 'Player has already called UNO',
      context: { playerId }
    };
  }

  return null; // Valid UNO call
}

/**
 * Checks if a player should be penalized for not calling UNO
 */
export function shouldPenalizeForMissedUno(player: Player): boolean {
  return player.hand.length === 1 && !player.hasCalledUno;
}

/**
 * Validates if a UNO challenge is valid
 */
export function validateUnoChallenge(
  gameState: GameState, 
  challengerId: string, 
  targetId: string
): GameError | null {
  // Check if game is active
  if (gameState.status !== GameStatus.ACTIVE) {
    return {
      type: GameErrorType.GAME_NOT_ACTIVE,
      message: 'Game is not currently active',
      context: { gameStatus: gameState.status }
    };
  }

  // Find both players
  const challenger = gameState.players.find(p => p.id === challengerId);
  const target = gameState.players.find(p => p.id === targetId);

  if (!challenger) {
    return {
      type: GameErrorType.PLAYER_NOT_FOUND,
      message: `Challenger ${challengerId} not found in game`,
      context: { challengerId }
    };
  }

  if (!target) {
    return {
      type: GameErrorType.PLAYER_NOT_FOUND,
      message: `Target player ${targetId} not found in game`,
      context: { targetId }
    };
  }

  // Check if target player should be penalized
  if (!shouldPenalizeForMissedUno(target)) {
    return {
      type: GameErrorType.INVALID_UNO_CALL,
      message: 'Target player does not need to call UNO or has already called it',
      context: { 
        targetId,
        targetCardCount: target.hand.length,
        targetHasCalledUno: target.hasCalledUno 
      }
    };
  }

  return null; // Valid challenge
}

/**
 * Action card effect handlers
 */

/**
 * Applies the effect of a Skip card
 * Advances turn by 2 positions (skips the next player)
 */
export function applySkipEffect(gameState: GameState): GameState {
  const newState = { ...gameState };
  
  // Advance turn by 2 positions to skip the next player
  newState.currentPlayerIndex = getNextPlayerIndex(gameState, 2);
  newState.updatedAt = new Date();
  
  return newState;
}

/**
 * Applies the effect of a Reverse card
 * Changes the turn direction
 */
export function applyReverseEffect(gameState: GameState): GameState {
  const newState = { ...gameState };
  
  // Change direction
  newState.direction = gameState.direction === TurnDirection.CLOCKWISE 
    ? TurnDirection.COUNTERCLOCKWISE 
    : TurnDirection.CLOCKWISE;
  
  // In a 2-player game, reverse acts like skip
  if (gameState.players.length === 2) {
    newState.currentPlayerIndex = getNextPlayerIndex(gameState, 1);
  } else {
    // In games with more than 2 players, just advance to next player with new direction
    newState.currentPlayerIndex = getNextPlayerIndex(newState, 1);
  }
  
  newState.updatedAt = new Date();
  
  return newState;
}

/**
 * Applies the effect of a Draw Two card
 * Forces the next player to draw 2 cards and skip their turn
 */
export function applyDrawTwoEffect(gameState: GameState): GameState {
  const newState = { ...gameState };
  const nextPlayerIndex = getNextPlayerIndex(gameState, 1);
  const nextPlayer = newState.players[nextPlayerIndex];
  
  if (!nextPlayer) {
    return newState; // Invalid state, return unchanged
  }
  
  // Draw 2 cards for the next player (this will be handled by deck management)
  // For now, we'll add a pending effect that the engine will process
  newState.pendingEffects = [
    ...gameState.pendingEffects,
    {
      type: GameEffectType.DRAW_CARDS,
      targetPlayerId: nextPlayer.id,
      cardCount: 2
    }
  ];
  
  // Skip the next player's turn (advance by 2)
  newState.currentPlayerIndex = getNextPlayerIndex(gameState, 2);
  newState.updatedAt = new Date();
  
  return newState;
}

/**
 * Applies the effect of a Wild Draw Four card
 * Forces the next player to draw 4 cards and skip their turn
 * Also sets the chosen color
 */
export function applyWildDrawFourEffect(gameState: GameState, chosenColor: CardColor): GameState {
  const newState = { ...gameState };
  const nextPlayerIndex = getNextPlayerIndex(gameState, 1);
  const nextPlayer = newState.players[nextPlayerIndex];
  
  if (!nextPlayer) {
    return newState; // Invalid state, return unchanged
  }
  
  // Draw 4 cards for the next player
  newState.pendingEffects = [
    ...gameState.pendingEffects,
    {
      type: GameEffectType.DRAW_CARDS,
      targetPlayerId: nextPlayer.id,
      cardCount: 4
    },
    {
      type: GameEffectType.CHOOSE_COLOR,
      chosenColor: chosenColor
    }
  ];
  
  // Skip the next player's turn (advance by 2)
  newState.currentPlayerIndex = getNextPlayerIndex(gameState, 2);
  newState.updatedAt = new Date();
  
  return newState;
}

/**
 * Applies the effect of a Wild card
 * Sets the chosen color for subsequent plays
 */
export function applyWildEffect(gameState: GameState, chosenColor: CardColor): GameState {
  const newState = { ...gameState };
  
  // Set the chosen color
  newState.pendingEffects = [
    ...gameState.pendingEffects,
    {
      type: GameEffectType.CHOOSE_COLOR,
      chosenColor: chosenColor
    }
  ];
  
  // Advance to next player normally
  newState.currentPlayerIndex = getNextPlayerIndex(gameState, 1);
  newState.updatedAt = new Date();
  
  return newState;
}

/**
 * Processes action card effects based on card type
 */
export function processActionCardEffect(
  gameState: GameState, 
  card: UnoCard, 
  chosenColor?: CardColor
): GameState {
  switch (card.type) {
    case CardType.SKIP:
      return applySkipEffect(gameState);
    
    case CardType.REVERSE:
      return applyReverseEffect(gameState);
    
    case CardType.DRAW_TWO:
      return applyDrawTwoEffect(gameState);
    
    case CardType.WILD_DRAW_FOUR:
      if (!chosenColor) {
        throw new Error('Wild Draw Four requires color selection');
      }
      return applyWildDrawFourEffect(gameState, chosenColor);
    
    case CardType.WILD:
      if (!chosenColor) {
        throw new Error('Wild card requires color selection');
      }
      return applyWildEffect(gameState, chosenColor);
    
    case CardType.NUMBER:
      // Number cards just advance to next player
      return {
        ...gameState,
        currentPlayerIndex: getNextPlayerIndex(gameState, 1),
        updatedAt: new Date()
      };
    
    default:
      return gameState;
  }
}

/**
 * Helper function to calculate the next player index based on direction and skip count
 */
export function getNextPlayerIndex(gameState: GameState, skipCount: number = 1): number {
  const playerCount = gameState.players.length;
  const currentIndex = gameState.currentPlayerIndex;
  
  if (gameState.direction === TurnDirection.CLOCKWISE) {
    return (currentIndex + skipCount) % playerCount;
  } else {
    // Counterclockwise
    return (currentIndex - skipCount + playerCount) % playerCount;
  }
}

/**
 * Advances the turn to the next player
 */
export function advanceTurn(gameState: GameState, skipCount: number = 1): GameState {
  return {
    ...gameState,
    currentPlayerIndex: getNextPlayerIndex(gameState, skipCount),
    updatedAt: new Date()
  };
}

/**
 * Reverses the turn direction
 */
export function reverseTurnDirection(gameState: GameState): GameState {
  return {
    ...gameState,
    direction: gameState.direction === TurnDirection.CLOCKWISE 
      ? TurnDirection.COUNTERCLOCKWISE 
      : TurnDirection.CLOCKWISE,
    updatedAt: new Date()
  };
}

/**
 * UNO call validation and penalty system
 */

/**
 * Processes a UNO call from a player
 */
export function processUnoCall(gameState: GameState, playerId: string): GameActionResult {
  const validationError = validateUnoCall(gameState, playerId);
  if (validationError) {
    return {
      success: false,
      error: validationError,
      gameState
    };
  }

  const newState = { ...gameState };
  const playerIndex = newState.players.findIndex(p => p.id === playerId);
  
  if (playerIndex === -1) {
    return {
      success: false,
      error: {
        type: GameErrorType.PLAYER_NOT_FOUND,
        message: `Player ${playerId} not found`,
        context: { playerId }
      },
      gameState
    };
  }
  
  // Mark player as having called UNO
  newState.players = [...newState.players];
  const currentPlayer = newState.players[playerIndex];
  if (!currentPlayer) {
    return {
      success: false,
      error: {
        type: GameErrorType.INVALID_STATE,
        message: 'Player not found at index',
        context: { playerIndex }
      },
      gameState
    };
  }
  
  newState.players[playerIndex] = {
    id: currentPlayer.id,
    name: currentPlayer.name,
    hand: currentPlayer.hand,
    score: currentPlayer.score,
    hasCalledUno: true
  };
  
  newState.updatedAt = new Date();

  return {
    success: true,
    gameState: newState,
    events: []
  };
}

/**
 * Processes a UNO challenge against a player
 */
export function processUnoChallenge(
  gameState: GameState, 
  challengerId: string, 
  targetId: string
): GameActionResult {
  const validationError = validateUnoChallenge(gameState, challengerId, targetId);
  if (validationError) {
    return {
      success: false,
      error: validationError,
      gameState
    };
  }

  const newState = { ...gameState };
  
  // Apply penalty to target player (2 cards)
  newState.pendingEffects = [
    ...gameState.pendingEffects,
    {
      type: GameEffectType.DRAW_CARDS,
      targetPlayerId: targetId,
      cardCount: 2
    }
  ];
  
  newState.updatedAt = new Date();

  return {
    success: true,
    gameState: newState,
    events: []
  };
}

/**
 * Applies UNO penalty to a player (2 cards)
 */
export function applyUnoPenalty(gameState: GameState, playerId: string): GameState {
  const newState = { ...gameState };
  
  // Add penalty effect
  newState.pendingEffects = [
    ...gameState.pendingEffects,
    {
      type: GameEffectType.DRAW_CARDS,
      targetPlayerId: playerId,
      cardCount: 2
    }
  ];
  
  newState.updatedAt = new Date();
  
  return newState;
}

/**
 * Checks if a player needs to call UNO (has exactly one card and hasn't called)
 */
export function needsToCallUno(player: Player): boolean {
  return player.hand.length === 1 && !player.hasCalledUno;
}

/**
 * Resets UNO call status for a player (when they draw cards or play down to more than 1 card)
 */
export function resetUnoCallStatus(gameState: GameState, playerId: string): GameState {
  const newState = { ...gameState };
  const playerIndex = newState.players.findIndex(p => p.id === playerId);
  
  if (playerIndex !== -1) {
    newState.players = [...newState.players];
    const currentPlayer = newState.players[playerIndex];
    if (currentPlayer) {
      newState.players[playerIndex] = {
        id: currentPlayer.id,
        name: currentPlayer.name,
        hand: currentPlayer.hand,
        score: currentPlayer.score,
        hasCalledUno: false
      };
      newState.updatedAt = new Date();
    }
  }
  
  return newState;
}

/**
 * Validates UNO call timing after a card is played
 * This should be called after a player plays a card to check if they need to call UNO
 */
export function validateUnoCallAfterPlay(gameState: GameState, playerId: string): GameError | null {
  const player = gameState.players.find(p => p.id === playerId);
  if (!player) {
    return {
      type: GameErrorType.PLAYER_NOT_FOUND,
      message: `Player ${playerId} not found`,
      context: { playerId }
    };
  }

  // If player has exactly one card left and hasn't called UNO, they need to call it
  if (needsToCallUno(player)) {
    return {
      type: GameErrorType.INVALID_UNO_CALL,
      message: 'Player must call UNO when they have one card remaining',
      context: { 
        playerId,
        cardCount: player.hand.length,
        hasCalledUno: player.hasCalledUno 
      }
    };
  }

  return null;
}

/**
 * Automatically handles UNO call validation and penalties
 * This should be called at the end of each turn to check for missed UNO calls
 */
export function processAutomaticUnoValidation(gameState: GameState): GameState {
  let newState = { ...gameState };

  // Check all players for missed UNO calls
  for (const player of gameState.players) {
    if (shouldPenalizeForMissedUno(player)) {
      // Apply penalty automatically
      newState = applyUnoPenalty(newState, player.id);
    }
    
    // Reset UNO call status if player has more than 1 card
    if (player.hand.length > 1 && player.hasCalledUno) {
      newState = resetUnoCallStatus(newState, player.id);
    }
  }

  return newState;
}

/**
 * Gets all players who currently need to call UNO
 */
export function getPlayersNeedingUnoCall(gameState: GameState): Player[] {
  return gameState.players.filter(needsToCallUno);
}

/**
 * Gets all players who can be challenged for not calling UNO
 */
export function getPlayersEligibleForUnoChallenge(gameState: GameState): Player[] {
  return gameState.players.filter(shouldPenalizeForMissedUno);
}