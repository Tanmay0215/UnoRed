/**
 * Turn progression and direction management
 */

import { GameState, TurnDirection } from '../types/game-state.js';
import { Player } from '../types/player.js';

export class TurnManager {
  /**
   * Get the current player based on the current player index
   */
  static getCurrentPlayer(gameState: GameState): Player {
    if (gameState.players.length === 0) {
      throw new Error('No players in game');
    }
    
    const currentIndex = gameState.currentPlayerIndex;
    if (currentIndex < 0 || currentIndex >= gameState.players.length) {
      throw new Error('Invalid current player index');
    }
    
    const player = gameState.players[currentIndex];
    if (!player) {
      throw new Error('Player not found at current index');
    }
    
    return player;
  }

  /**
   * Get the next player in turn order without advancing the turn
   */
  static getNextPlayer(gameState: GameState): Player {
    if (gameState.players.length === 0) {
      throw new Error('No players in game');
    }
    
    const nextIndex = this.calculateNextPlayerIndex(gameState, 1);
    const player = gameState.players[nextIndex];
    if (!player) {
      throw new Error('Player not found at next index');
    }
    
    return player;
  }

  /**
   * Advance the turn to the next player
   * @param skipCount Number of players to skip (default 1 for normal turn advancement)
   */
  static advanceTurn(gameState: GameState, skipCount: number = 1): GameState {
    const nextIndex = this.calculateNextPlayerIndex(gameState, skipCount);
    
    return {
      ...gameState,
      currentPlayerIndex: nextIndex,
      updatedAt: new Date()
    };
  }

  /**
   * Reverse the turn direction
   */
  static reverseDirection(gameState: GameState): GameState {
    const newDirection = gameState.direction === TurnDirection.CLOCKWISE 
      ? TurnDirection.COUNTERCLOCKWISE 
      : TurnDirection.CLOCKWISE;
    
    return {
      ...gameState,
      direction: newDirection,
      updatedAt: new Date()
    };
  }

  /**
   * Calculate the next player index based on direction and skip count
   */
  private static calculateNextPlayerIndex(gameState: GameState, skipCount: number): number {
    const playerCount = gameState.players.length;
    const currentIndex = gameState.currentPlayerIndex;
    
    if (playerCount === 0) {
      throw new Error('No players in game');
    }
    
    let nextIndex: number;
    
    if (gameState.direction === TurnDirection.CLOCKWISE) {
      nextIndex = (currentIndex + skipCount) % playerCount;
    } else {
      // For counterclockwise, we subtract and handle negative wraparound
      nextIndex = ((currentIndex - skipCount) % playerCount + playerCount) % playerCount;
    }
    
    return nextIndex;
  }

  /**
   * Skip the next player's turn (used for action cards like Skip, Draw Two)
   */
  static skipNextPlayer(gameState: GameState): GameState {
    return this.advanceTurn(gameState, 2); // Skip 1 player, advance to the one after
  }

  /**
   * Get the player who would be affected by an action card
   */
  static getTargetPlayer(gameState: GameState): Player {
    const targetIndex = this.calculateNextPlayerIndex(gameState, 1);
    const player = gameState.players[targetIndex];
    if (!player) {
      throw new Error('Target player not found');
    }
    
    return player;
  }

  /**
   * Validate that the current player index is valid
   */
  static validateCurrentPlayer(gameState: GameState): boolean {
    return gameState.currentPlayerIndex >= 0 && 
           gameState.currentPlayerIndex < gameState.players.length;
  }
}