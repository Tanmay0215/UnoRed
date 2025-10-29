/**
 * Game state management with controlled mutations
 */

import { GameState, GameStatus, TurnDirection, GameStatusInfo } from '../types/game-state.js';
import { Player } from '../types/player.js';
import { UnoCard } from '../types/card.js';

export class GameStateManager {
  /**
   * Create a new game state with initial values
   */
  static createInitialState(gameId: string): GameState {
    return {
      id: gameId,
      players: [],
      currentPlayerIndex: 0,
      direction: TurnDirection.CLOCKWISE,
      drawPile: [],
      discardPile: [],
      status: GameStatus.WAITING_FOR_PLAYERS,
      winner: null,
      lastAction: null,
      pendingEffects: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  /**
   * Safely update game status
   */
  static updateStatus(gameState: GameState, newStatus: GameStatus): GameState {
    return {
      ...gameState,
      status: newStatus,
      updatedAt: new Date()
    };
  }

  /**
   * Set the winner and mark game as completed
   */
  static setWinner(gameState: GameState, winnerId: string): GameState {
    return {
      ...gameState,
      winner: winnerId,
      status: GameStatus.COMPLETED,
      updatedAt: new Date()
    };
  }

  /**
   * Update the draw pile
   */
  static updateDrawPile(gameState: GameState, newDrawPile: UnoCard[]): GameState {
    return {
      ...gameState,
      drawPile: [...newDrawPile],
      updatedAt: new Date()
    };
  }

  /**
   * Update the discard pile
   */
  static updateDiscardPile(gameState: GameState, newDiscardPile: UnoCard[]): GameState {
    return {
      ...gameState,
      discardPile: [...newDiscardPile],
      updatedAt: new Date()
    };
  }

  /**
   * Add a card to the top of the discard pile
   */
  static addToDiscardPile(gameState: GameState, card: UnoCard): GameState {
    return {
      ...gameState,
      discardPile: [...gameState.discardPile, card],
      updatedAt: new Date()
    };
  }

  /**
   * Get the top card from the discard pile
   */
  static getTopDiscardCard(gameState: GameState): UnoCard | null {
    if (gameState.discardPile.length === 0) {
      return null;
    }
    const topCard = gameState.discardPile[gameState.discardPile.length - 1];
    return topCard || null;
  }

  /**
   * Update a specific player in the game state
   */
  static updatePlayer(gameState: GameState, playerId: string, updatedPlayer: Player): GameState {
    const playerIndex = gameState.players.findIndex(p => p.id === playerId);
    if (playerIndex === -1) {
      throw new Error(`Player ${playerId} not found`);
    }

    const newPlayers = [...gameState.players];
    newPlayers[playerIndex] = { ...updatedPlayer };

    return {
      ...gameState,
      players: newPlayers,
      updatedAt: new Date()
    };
  }

  /**
   * Update multiple players at once
   */
  static updatePlayers(gameState: GameState, players: Player[]): GameState {
    return {
      ...gameState,
      players: players.map(p => ({ ...p })),
      updatedAt: new Date()
    };
  }

  /**
   * Pause the game
   */
  static pauseGame(gameState: GameState): GameState {
    if (gameState.status !== GameStatus.ACTIVE) {
      throw new Error('Can only pause active games');
    }

    return this.updateStatus(gameState, GameStatus.PAUSED);
  }

  /**
   * Resume a paused game
   */
  static resumeGame(gameState: GameState): GameState {
    if (gameState.status !== GameStatus.PAUSED) {
      throw new Error('Can only resume paused games');
    }

    return this.updateStatus(gameState, GameStatus.ACTIVE);
  }

  /**
   * Start the game (transition from waiting to active)
   */
  static startGame(gameState: GameState): GameState {
    if (gameState.status !== GameStatus.WAITING_FOR_PLAYERS) {
      throw new Error('Can only start games that are waiting for players');
    }

    if (gameState.players.length < 2) {
      throw new Error('Need at least 2 players to start the game');
    }

    return this.updateStatus(gameState, GameStatus.ACTIVE);
  }

  /**
   * Get game status information for external consumption
   */
  static getGameStatusInfo(gameState: GameState): GameStatusInfo {
    let currentPlayer: Player | null = null;
    
    if (gameState.players.length > 0 && 
        gameState.currentPlayerIndex >= 0 && 
        gameState.currentPlayerIndex < gameState.players.length) {
      const player = gameState.players[gameState.currentPlayerIndex];
      if (player) {
        currentPlayer = player;
      }
    }

    return {
      status: gameState.status,
      currentPlayerId: currentPlayer?.id || null,
      playerCount: gameState.players.length,
      winner: gameState.winner,
      topCard: this.getTopDiscardCard(gameState),
      direction: gameState.direction
    };
  }

  /**
   * Validate that the game state is in a consistent state
   */
  static validateGameState(gameState: GameState): boolean {
    // Check basic structure
    if (!gameState.id || !Array.isArray(gameState.players)) {
      return false;
    }

    // Check player index is valid
    if (gameState.players.length > 0) {
      if (gameState.currentPlayerIndex < 0 || gameState.currentPlayerIndex >= gameState.players.length) {
        return false;
      }
    }

    // Check that all players have unique IDs
    const playerIds = gameState.players.map(p => p.id);
    if (new Set(playerIds).size !== playerIds.length) {
      return false;
    }

    // Check winner is valid if set
    if (gameState.winner && !gameState.players.some(p => p.id === gameState.winner)) {
      return false;
    }

    // Check status consistency
    if (gameState.status === GameStatus.COMPLETED && !gameState.winner) {
      return false;
    }

    return true;
  }

  /**
   * Create a deep copy of the game state
   */
  static cloneGameState(gameState: GameState): GameState {
    return {
      ...gameState,
      players: gameState.players.map(p => ({
        ...p,
        hand: [...p.hand]
      })),
      drawPile: [...gameState.drawPile],
      discardPile: [...gameState.discardPile],
      pendingEffects: [...gameState.pendingEffects],
      lastAction: gameState.lastAction ? { ...gameState.lastAction } : null,
      createdAt: new Date(gameState.createdAt),
      updatedAt: new Date(gameState.updatedAt)
    };
  }
}