/**
 * Main UNO Game Engine class providing the public API
 * 
 * This class serves as the primary interface for all UNO game operations,
 * combining all the core functionality into a cohesive API.
 */

import { GameState, GameStatus, GameStatusInfo } from '../types/game-state.js';
import { Player, ActionType, PlayerAction } from '../types/player.js';
import { UnoCard, CardColor } from '../types/card.js';
import { GameActionResult, GameEvent, GameEventType, GameError, GameErrorType } from '../types/events.js';

// Core managers
import { GameStateManager } from '../core/game-state-manager.js';
import { PlayerManager, CreatePlayerOptions } from '../core/player-manager.js';
import { TurnManager } from '../core/turn-manager.js';

// Deck and rules
import { createShuffledDeck, shuffleDeck } from '../core/deck.js';
import { 
  validateCardPlay, 
  validateCardDraw, 
  processActionCardEffect,
  getValidMoves as getRulesValidMoves,
  processUnoCall,
  processUnoChallenge,
  getCurrentColor
} from '../core/rules.js';

// Scoring and win conditions
import { 
  detectGameEnd, 
  updateScoresOnGameEnd,
  calculateFinalScores,
  calculateHandPoints
} from '../core/scoring.js';

// Card utilities
import { canPlayCard } from '../utils/card-utils.js';

// Serialization utilities
import { exportGameState, importGameState, validateImportedGameState } from '../utils/serialization.js';

// Validation utilities
import { GameValidation } from '../utils/validation.js';

export class UnoGameEngine {
  /**
   * Create a new UNO game with the specified ID
   */
  static createGame(gameId: string): GameState {
    // Validate input parameters
    const gameIdValidation = GameValidation.validateGameId(gameId);
    if (!gameIdValidation.isValid && gameIdValidation.error) {
      throw new Error(gameIdValidation.error.message);
    }

    try {
      return GameStateManager.createInitialState(gameId);
    } catch (error) {
      throw new Error(`Failed to create game: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Add a player to the game
   */
  static addPlayer(gameState: GameState, playerOptions: CreatePlayerOptions): GameActionResult {
    // Validate input parameters
    const gameStateValidation = GameValidation.validateGameState(gameState);
    if (!gameStateValidation.isValid && gameStateValidation.error) {
      return {
        success: false,
        error: gameStateValidation.error,
        gameState
      };
    }

    const playerValidation = GameValidation.validatePlayer(playerOptions);
    if (!playerValidation.isValid && playerValidation.error) {
      return {
        success: false,
        error: playerValidation.error,
        gameState
      };
    }

    // Validate game state integrity
    const integrityValidation = GameValidation.validateGameStateIntegrity(gameState);
    if (!integrityValidation.isValid && integrityValidation.error) {
      return {
        success: false,
        error: integrityValidation.error,
        gameState
      };
    }

    try {
      const newGameState = PlayerManager.addPlayer(gameState, playerOptions);
      
      const event: GameEvent = {
        type: GameEventType.PLAYER_JOINED,
        gameId: gameState.id,
        playerId: playerOptions.id,
        timestamp: new Date(),
        data: {
          playerName: playerOptions.name,
          playerCount: newGameState.players.length
        }
      };

      return {
        success: true,
        gameState: newGameState,
        events: [event]
      };
    } catch (error) {
      const gameError: GameError = {
        type: GameErrorType.INVALID_PLAYER,
        message: error instanceof Error ? error.message : 'Failed to add player',
        context: { playerOptions },
        timestamp: new Date(),
        gameId: gameState.id,
        operation: 'addPlayer'
      };

      return {
        success: false,
        error: gameError,
        gameState
      };
    }
  }

  /**
   * Start the game by dealing cards and setting up initial state
   */
  static startGame(gameState: GameState): GameActionResult {
    // Validate input parameters
    const gameStateValidation = GameValidation.validateGameState(gameState);
    if (!gameStateValidation.isValid && gameStateValidation.error) {
      return {
        success: false,
        error: gameStateValidation.error,
        gameState
      };
    }

    // Validate game state integrity
    const integrityValidation = GameValidation.validateGameStateIntegrity(gameState);
    if (!integrityValidation.isValid && integrityValidation.error) {
      return {
        success: false,
        error: integrityValidation.error,
        gameState
      };
    }

    try {
      // Validate minimum players
      if (!PlayerManager.validateMinimumPlayers(gameState)) {
        const error: GameError = {
          type: GameErrorType.INVALID_STATE,
          message: 'Need at least 2 players to start the game',
          context: { playerCount: gameState.players.length }
        };
        return {
          success: false,
          error,
          gameState
        };
      }

      // Create and shuffle deck
      const deck = createShuffledDeck();
      
      // Deal initial hands (7 cards per player)
      const { gameState: stateWithHands, remainingDeck } = PlayerManager.dealInitialHands(gameState, deck);
      
      // Place first card on discard pile
      if (remainingDeck.length === 0) {
        const error: GameError = {
          type: GameErrorType.INSUFFICIENT_CARDS,
          message: 'Not enough cards to start the game',
          context: { deckSize: deck.length }
        };
        return {
          success: false,
          error,
          gameState
        };
      }

      const firstCard = remainingDeck[0];
      if (!firstCard) {
        const error: GameError = {
          type: GameErrorType.INVALID_STATE,
          message: 'Invalid first card',
          context: {}
        };
        return {
          success: false,
          error,
          gameState
        };
      }

      const drawPile = remainingDeck.slice(1);
      const discardPile = [firstCard];

      // Update game state with deck and discard pile
      let newGameState = GameStateManager.updateDrawPile(stateWithHands, drawPile);
      newGameState = GameStateManager.updateDiscardPile(newGameState, discardPile);
      
      // Start the game
      newGameState = GameStateManager.startGame(newGameState);

      // Handle initial card if it's an action card
      if (firstCard.type !== 'number') {
        // For action cards as starting card, we typically reshuffle or handle specially
        // For simplicity, we'll just start normally and let the first player deal with it
      }

      const event: GameEvent = {
        type: GameEventType.GAME_STARTED,
        gameId: gameState.id,
        timestamp: new Date(),
        data: {
          playerCount: newGameState.players.length,
          firstCard: firstCard,
          currentPlayerId: TurnManager.getCurrentPlayer(newGameState).id
        }
      };

      return {
        success: true,
        gameState: newGameState,
        events: [event]
      };
    } catch (error) {
      const gameError: GameError = {
        type: GameErrorType.INVALID_STATE,
        message: error instanceof Error ? error.message : 'Failed to start game',
        context: {}
      };

      return {
        success: false,
        error: gameError,
        gameState
      };
    }
  }

  /**
   * Play a card from a player's hand
   */
  static playCard(
    gameState: GameState, 
    playerId: string, 
    card: UnoCard, 
    chosenColor?: CardColor
  ): GameActionResult {
    // Validate input parameters
    const gameStateValidation = GameValidation.validateGameState(gameState);
    if (!gameStateValidation.isValid && gameStateValidation.error) {
      return {
        success: false,
        error: gameStateValidation.error,
        gameState
      };
    }

    const playerIdValidation = GameValidation.validatePlayerId(playerId);
    if (!playerIdValidation.isValid && playerIdValidation.error) {
      return {
        success: false,
        error: playerIdValidation.error,
        gameState
      };
    }

    const cardValidation = GameValidation.validateCard(card);
    if (!cardValidation.isValid && cardValidation.error) {
      return {
        success: false,
        error: cardValidation.error,
        gameState
      };
    }

    // Validate chosen color if provided
    if (chosenColor !== undefined) {
      const colorValidation = GameValidation.validateChosenColor(chosenColor);
      if (!colorValidation.isValid && colorValidation.error) {
        return {
          success: false,
          error: colorValidation.error,
          gameState
        };
      }
    }

    // Validate game state integrity
    const integrityValidation = GameValidation.validateGameStateIntegrity(gameState);
    if (!integrityValidation.isValid && integrityValidation.error) {
      return {
        success: false,
        error: integrityValidation.error,
        gameState
      };
    }
    // Validate the card play
    const validationError = validateCardPlay(gameState, playerId, card, chosenColor);
    if (validationError) {
      return {
        success: false,
        error: validationError,
        gameState
      };
    }

    try {
      // Remove card from player's hand
      let newGameState = PlayerManager.removeCardFromPlayerHand(gameState, playerId, card.id);
      
      // Add card to discard pile
      newGameState = GameStateManager.addToDiscardPile(newGameState, card);
      
      // Update last action
      const lastAction: PlayerAction = {
        playerId,
        type: ActionType.PLAY_CARD,
        card
      };
      
      if (chosenColor) {
        lastAction.chosenColor = chosenColor;
      }
      
      newGameState = {
        ...newGameState,
        lastAction
      };

      // Process action card effects
      newGameState = processActionCardEffect(newGameState, card, chosenColor);

      // Check for win condition using the scoring module
      const winnerId = detectGameEnd(newGameState);
      if (winnerId) {
        // Update scores before setting winner
        const updatedPlayers = updateScoresOnGameEnd(newGameState, winnerId);
        newGameState = GameStateManager.updatePlayers(newGameState, updatedPlayers);
        newGameState = GameStateManager.setWinner(newGameState, winnerId);
      }

      // Process any pending effects (like drawing cards)
      newGameState = this.processPendingEffects(newGameState);

      const updatedPlayer = PlayerManager.getPlayer(newGameState, playerId);
      const events: GameEvent[] = [
        {
          type: GameEventType.CARD_PLAYED,
          gameId: gameState.id,
          playerId,
          timestamp: new Date(),
          data: {
            card,
            chosenColor,
            remainingCards: updatedPlayer.hand.length
          }
        }
      ];

      // Add turn change event if game is still active
      if (newGameState.status === GameStatus.ACTIVE) {
        const currentPlayer = TurnManager.getCurrentPlayer(newGameState);
        events.push({
          type: GameEventType.TURN_CHANGED,
          gameId: gameState.id,
          playerId: currentPlayer.id,
          timestamp: new Date(),
          data: {
            previousPlayerId: playerId,
            currentPlayerId: currentPlayer.id
          }
        });
      }

      // Add win event if game is completed
      if (newGameState.winner) {
        events.push({
          type: GameEventType.GAME_WON,
          gameId: gameState.id,
          playerId: newGameState.winner,
          timestamp: new Date(),
          data: {
            winnerId: newGameState.winner,
            finalScores: newGameState.players.map(p => ({ id: p.id, score: p.score }))
          }
        });
      }

      return {
        success: true,
        gameState: newGameState,
        events
      };
    } catch (error) {
      const gameError: GameError = {
        type: GameErrorType.INVALID_STATE,
        message: error instanceof Error ? error.message : 'Failed to play card',
        context: { playerId, cardId: card.id }
      };

      return {
        success: false,
        error: gameError,
        gameState
      };
    }
  }

  /**
   * Draw a card from the draw pile
   */
  static drawCard(gameState: GameState, playerId: string): GameActionResult {
    // Validate input parameters
    const gameStateValidation = GameValidation.validateGameState(gameState);
    if (!gameStateValidation.isValid && gameStateValidation.error) {
      return {
        success: false,
        error: gameStateValidation.error,
        gameState
      };
    }

    const playerIdValidation = GameValidation.validatePlayerId(playerId);
    if (!playerIdValidation.isValid && playerIdValidation.error) {
      return {
        success: false,
        error: playerIdValidation.error,
        gameState
      };
    }

    // Validate game state integrity
    const integrityValidation = GameValidation.validateGameStateIntegrity(gameState);
    if (!integrityValidation.isValid && integrityValidation.error) {
      return {
        success: false,
        error: integrityValidation.error,
        gameState
      };
    }
    // Validate the draw
    const validationError = validateCardDraw(gameState, playerId);
    if (validationError) {
      return {
        success: false,
        error: validationError,
        gameState
      };
    }

    try {
      let newGameState = { ...gameState };
      
      // Check if we need to reshuffle
      if (newGameState.drawPile.length === 0) {
        newGameState = this.reshuffleDiscardPile(newGameState);
        
        // If still no cards available, return error
        if (newGameState.drawPile.length === 0) {
          const error: GameError = {
            type: GameErrorType.INSUFFICIENT_CARDS,
            message: 'No cards available to draw',
            context: { 
              drawPileSize: 0,
              discardPileSize: newGameState.discardPile.length 
            }
          };
          return {
            success: false,
            error,
            gameState
          };
        }
      }

      // Draw the top card
      const drawnCard = newGameState.drawPile[newGameState.drawPile.length - 1];
      if (!drawnCard) {
        const error: GameError = {
          type: GameErrorType.INVALID_STATE,
          message: 'No card available to draw',
          context: {}
        };
        return {
          success: false,
          error,
          gameState
        };
      }

      // Remove card from draw pile
      const newDrawPile = newGameState.drawPile.slice(0, -1);
      newGameState = GameStateManager.updateDrawPile(newGameState, newDrawPile);
      
      // Add card to player's hand
      newGameState = PlayerManager.addCardsToPlayerHand(newGameState, playerId, [drawnCard]);
      
      // Reset UNO call status if player now has more than 1 card
      const player = PlayerManager.getPlayer(newGameState, playerId);
      if (player.hand.length > 1 && player.hasCalledUno) {
        newGameState = PlayerManager.setPlayerUnoStatus(newGameState, playerId, false);
      }

      // Advance turn (player's turn ends after drawing)
      newGameState = TurnManager.advanceTurn(newGameState);

      // Update last action
      newGameState = {
        ...newGameState,
        lastAction: {
          playerId,
          type: ActionType.DRAW_CARD
        }
      };

      const currentPlayer = TurnManager.getCurrentPlayer(newGameState);
      const events: GameEvent[] = [
        {
          type: GameEventType.CARD_DRAWN,
          gameId: gameState.id,
          playerId,
          timestamp: new Date(),
          data: {
            cardCount: 1,
            newHandSize: player.hand.length + 1
          }
        },
        {
          type: GameEventType.TURN_CHANGED,
          gameId: gameState.id,
          playerId: currentPlayer.id,
          timestamp: new Date(),
          data: {
            previousPlayerId: playerId,
            currentPlayerId: currentPlayer.id
          }
        }
      ];

      return {
        success: true,
        gameState: newGameState,
        events
      };
    } catch (error) {
      const gameError: GameError = {
        type: GameErrorType.INVALID_STATE,
        message: error instanceof Error ? error.message : 'Failed to draw card',
        context: { playerId }
      };

      return {
        success: false,
        error: gameError,
        gameState
      };
    }
  }

  /**
   * Get the current player whose turn it is
   */
  static getCurrentPlayer(gameState: GameState): Player {
    // Validate input parameters
    const gameStateValidation = GameValidation.validateGameState(gameState);
    if (!gameStateValidation.isValid && gameStateValidation.error) {
      throw new Error(gameStateValidation.error.message);
    }

    // Validate game state integrity
    const integrityValidation = GameValidation.validateGameStateIntegrity(gameState);
    if (!integrityValidation.isValid && integrityValidation.error) {
      throw new Error(integrityValidation.error.message);
    }

    try {
      return TurnManager.getCurrentPlayer(gameState);
    } catch (error) {
      throw new Error(`Failed to get current player: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get all valid moves for a specific player
   */
  static getValidMoves(gameState: GameState, playerId: string): UnoCard[] {
    // Validate input parameters
    const gameStateValidation = GameValidation.validateGameState(gameState);
    if (!gameStateValidation.isValid) {
      return [];
    }

    const playerIdValidation = GameValidation.validatePlayerId(playerId);
    if (!playerIdValidation.isValid) {
      return [];
    }

    // Validate game state integrity
    const integrityValidation = GameValidation.validateGameStateIntegrity(gameState);
    if (!integrityValidation.isValid) {
      return [];
    }

    try {
      return getRulesValidMoves(gameState, playerId);
    } catch (error) {
      // Return empty array if there's an error (e.g., player not found)
      return [];
    }
  }

  /**
   * Check if a specific card can be played on the current discard pile
   */
  static canPlayCard(gameState: GameState, card: UnoCard): boolean {
    // Validate input parameters
    const gameStateValidation = GameValidation.validateGameState(gameState);
    if (!gameStateValidation.isValid) {
      return false;
    }

    const cardValidation = GameValidation.validateCard(card);
    if (!cardValidation.isValid) {
      return false;
    }

    // Validate game state integrity
    const integrityValidation = GameValidation.validateGameStateIntegrity(gameState);
    if (!integrityValidation.isValid) {
      return false;
    }

    if (gameState.discardPile.length === 0) {
      return false;
    }

    const topCard = gameState.discardPile[gameState.discardPile.length - 1];
    if (!topCard) {
      return false;
    }

    const currentColor = getCurrentColor(gameState);
    
    return canPlayCard(card, topCard, currentColor);
  }

  /**
   * Get comprehensive game status information
   */
  static getGameStatus(gameState: GameState): GameStatusInfo {
    // Validate input parameters
    const gameStateValidation = GameValidation.validateGameState(gameState);
    if (!gameStateValidation.isValid && gameStateValidation.error) {
      throw new Error(gameStateValidation.error.message);
    }

    // Validate game state integrity
    const integrityValidation = GameValidation.validateGameStateIntegrity(gameState);
    if (!integrityValidation.isValid && integrityValidation.error) {
      throw new Error(integrityValidation.error.message);
    }

    return GameStateManager.getGameStatusInfo(gameState);
  }

  /**
   * Call UNO for a player
   */
  static callUno(gameState: GameState, playerId: string): GameActionResult {
    // Validate input parameters
    const gameStateValidation = GameValidation.validateGameState(gameState);
    if (!gameStateValidation.isValid && gameStateValidation.error) {
      return {
        success: false,
        error: gameStateValidation.error,
        gameState
      };
    }

    const playerIdValidation = GameValidation.validatePlayerId(playerId);
    if (!playerIdValidation.isValid && playerIdValidation.error) {
      return {
        success: false,
        error: playerIdValidation.error,
        gameState
      };
    }

    // Validate game state integrity
    const integrityValidation = GameValidation.validateGameStateIntegrity(gameState);
    if (!integrityValidation.isValid && integrityValidation.error) {
      return {
        success: false,
        error: integrityValidation.error,
        gameState
      };
    }
    const result = processUnoCall(gameState, playerId);
    
    if (result.success) {
      const event: GameEvent = {
        type: GameEventType.UNO_CALLED,
        gameId: gameState.id,
        playerId,
        timestamp: new Date(),
        data: { playerId }
      };
      
      return {
        ...result,
        events: [event]
      };
    }
    
    return result;
  }

  /**
   * Challenge another player for not calling UNO
   */
  static challengeUno(gameState: GameState, challengerId: string, targetId: string): GameActionResult {
    // Validate input parameters
    const gameStateValidation = GameValidation.validateGameState(gameState);
    if (!gameStateValidation.isValid && gameStateValidation.error) {
      return {
        success: false,
        error: gameStateValidation.error,
        gameState
      };
    }

    const challengerIdValidation = GameValidation.validatePlayerId(challengerId);
    if (!challengerIdValidation.isValid && challengerIdValidation.error) {
      return {
        success: false,
        error: challengerIdValidation.error,
        gameState
      };
    }

    const targetIdValidation = GameValidation.validatePlayerId(targetId);
    if (!targetIdValidation.isValid && targetIdValidation.error) {
      return {
        success: false,
        error: targetIdValidation.error,
        gameState
      };
    }

    // Validate game state integrity
    const integrityValidation = GameValidation.validateGameStateIntegrity(gameState);
    if (!integrityValidation.isValid && integrityValidation.error) {
      return {
        success: false,
        error: integrityValidation.error,
        gameState
      };
    }
    const result = processUnoChallenge(gameState, challengerId, targetId);
    
    if (result.success) {
      // Process the pending draw effect
      const newGameState = this.processPendingEffects(result.gameState);
      
      const event: GameEvent = {
        type: GameEventType.UNO_CHALLENGED,
        gameId: gameState.id,
        playerId: challengerId,
        timestamp: new Date(),
        data: { 
          challengerId, 
          targetId,
          penaltyCards: 2
        }
      };
      
      return {
        success: true,
        gameState: newGameState,
        events: [event]
      };
    }
    
    return result;
  }

  /**
   * Export game state as JSON string for persistence
   */
  static exportState(gameState: GameState): string {
    // Validate input parameters
    const gameStateValidation = GameValidation.validateGameState(gameState);
    if (!gameStateValidation.isValid && gameStateValidation.error) {
      throw new Error(`Cannot export invalid game state: ${gameStateValidation.error.message}`);
    }

    // Validate game state integrity
    const integrityValidation = GameValidation.validateGameStateIntegrity(gameState);
    if (!integrityValidation.isValid && integrityValidation.error) {
      throw new Error(`Cannot export corrupted game state: ${integrityValidation.error.message}`);
    }

    try {
      // Use the comprehensive serialization utility
      return exportGameState(gameState);
    } catch (error) {
      throw new Error(`Failed to export game state: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Import game state from JSON string
   */
  static importState(serializedState: string): GameState {
    // Validate input parameters
    const serializedStateValidation = GameValidation.validateSerializedState(serializedState);
    if (!serializedStateValidation.isValid && serializedStateValidation.error) {
      throw new Error(`Cannot import invalid serialized state: ${serializedStateValidation.error.message}`);
    }

    try {
      // Use the comprehensive deserialization utility
      const gameState = importGameState(serializedState);
      
      // Validate the imported game state
      const gameStateValidation = GameValidation.validateGameState(gameState);
      if (!gameStateValidation.isValid && gameStateValidation.error) {
        throw new Error(`Imported game state is invalid: ${gameStateValidation.error.message}`);
      }

      // Validate game state integrity
      const integrityValidation = GameValidation.validateGameStateIntegrity(gameState);
      if (!integrityValidation.isValid && integrityValidation.error) {
        throw new Error(`Imported game state is corrupted: ${integrityValidation.error.message}`);
      }

      return gameState;
    } catch (error) {
      throw new Error(`Failed to import game state: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Validate an imported game state without throwing errors
   * Returns validation result with detailed error information
   */
  static validateImportedState(gameState: GameState): { isValid: boolean; errors: string[] } {
    return validateImportedGameState(gameState);
  }

  /**
   * Get current scores for all players
   */
  static getCurrentScores(gameState: GameState): { playerId: string; score: number }[] {
    return gameState.players.map(player => ({
      playerId: player.id,
      score: player.score
    }));
  }

  /**
   * Get final scores when game ends (includes points from remaining cards)
   */
  static getFinalScores(gameState: GameState): { playerId: string; points: number }[] {
    return calculateFinalScores(gameState);
  }

  /**
   * Calculate points for a specific player's current hand
   */
  static calculatePlayerHandPoints(gameState: GameState, playerId: string): number {
    // Validate input parameters
    const gameStateValidation = GameValidation.validateGameState(gameState);
    if (!gameStateValidation.isValid && gameStateValidation.error) {
      throw new Error(`Cannot calculate points for invalid game state: ${gameStateValidation.error.message}`);
    }

    const playerIdValidation = GameValidation.validatePlayerId(playerId);
    if (!playerIdValidation.isValid && playerIdValidation.error) {
      throw new Error(`Invalid player ID: ${playerIdValidation.error.message}`);
    }

    // Validate game state integrity
    const integrityValidation = GameValidation.validateGameStateIntegrity(gameState);
    if (!integrityValidation.isValid && integrityValidation.error) {
      throw new Error(`Cannot calculate points for corrupted game state: ${integrityValidation.error.message}`);
    }

    const player = gameState.players.find(p => p.id === playerId);
    if (!player) {
      throw new Error(`Player ${playerId} not found`);
    }
    
    return calculateHandPoints(player.hand);
  }

  /**
   * Reshuffle the discard pile to create a new draw pile
   */
  private static reshuffleDiscardPile(gameState: GameState): GameState {
    if (gameState.discardPile.length <= 1) {
      // Can't reshuffle if there's only the top card or no cards
      return gameState;
    }

    // Keep the top card, shuffle the rest
    const topCard = gameState.discardPile[gameState.discardPile.length - 1];
    if (!topCard) {
      return gameState;
    }

    const cardsToShuffle = gameState.discardPile.slice(0, -1);
    const newDrawPile = shuffleDeck(cardsToShuffle);
    
    let newGameState = GameStateManager.updateDrawPile(gameState, newDrawPile);
    newGameState = GameStateManager.updateDiscardPile(newGameState, [topCard]);
    
    return newGameState;
  }

  /**
   * Process pending effects like drawing cards for penalties
   */
  private static processPendingEffects(gameState: GameState): GameState {
    let newGameState = { ...gameState };
    
    for (const effect of gameState.pendingEffects) {
      if (effect.type === 'draw_cards' && effect.targetPlayerId && effect.cardCount) {
        // Draw cards for the target player
        const cardsNeeded = effect.cardCount;
        
        // Ensure we have enough cards
        if (newGameState.drawPile.length < cardsNeeded) {
          newGameState = this.reshuffleDiscardPile(newGameState);
        }
        
        if (newGameState.drawPile.length >= cardsNeeded) {
          const cardsToDraw = newGameState.drawPile.slice(-cardsNeeded);
          const remainingDrawPile = newGameState.drawPile.slice(0, -cardsNeeded);
          
          newGameState = GameStateManager.updateDrawPile(newGameState, remainingDrawPile);
          newGameState = PlayerManager.addCardsToPlayerHand(newGameState, effect.targetPlayerId, cardsToDraw);
        }
      }
    }
    
    // Clear pending effects
    newGameState.pendingEffects = [];
    
    return newGameState;
  }
}