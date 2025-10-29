/**
 * Point calculation and game end logic
 */

import { GameState, GameStatus } from '../types/game-state.js';
import { Player } from '../types/player.js';
import { UnoCard, CardType } from '../types/card.js';

/**
 * Check if a player has won the game (has zero cards)
 */
export function checkWinCondition(gameState: GameState, playerId: string): boolean {
  if (gameState.status !== GameStatus.ACTIVE) {
    return false;
  }

  const player = gameState.players.find(p => p.id === playerId);
  if (!player) {
    return false;
  }

  return player.hand.length === 0;
}

/**
 * Detect if the game should end and return the winner
 */
export function detectGameEnd(gameState: GameState): string | null {
  if (gameState.status !== GameStatus.ACTIVE) {
    return null;
  }

  // Check if any player has zero cards
  for (const player of gameState.players) {
    if (player.hand.length === 0) {
      return player.id;
    }
  }

  return null;
}

/**
 * Calculate points for a single card based on UNO scoring rules
 */
export function calculateCardPoints(card: UnoCard): number {
  switch (card.type) {
    case CardType.NUMBER:
      return card.value || 0;
    case CardType.SKIP:
    case CardType.REVERSE:
    case CardType.DRAW_TWO:
      return 20;
    case CardType.WILD:
    case CardType.WILD_DRAW_FOUR:
      return 50;
    default:
      return 0;
  }
}

/**
 * Calculate total points for a player's hand
 */
export function calculateHandPoints(hand: UnoCard[]): number {
  return hand.reduce((total, card) => total + calculateCardPoints(card), 0);
}

/**
 * Calculate final scores for all players when game ends
 */
export function calculateFinalScores(gameState: GameState): { playerId: string; points: number }[] {
  return gameState.players.map(player => ({
    playerId: player.id,
    points: calculateHandPoints(player.hand)
  }));
}

/**
 * Update player scores based on remaining cards in hands
 * The winner gets points equal to the sum of all other players' remaining cards
 */
export function updateScoresOnGameEnd(gameState: GameState, winnerId: string): Player[] {
  const finalScores = calculateFinalScores(gameState);
  const totalPoints = finalScores.reduce((sum, score) => sum + score.points, 0);
  
  return gameState.players.map(player => {
    if (player.id === winnerId) {
      // Winner gets all the points from other players' remaining cards
      const otherPlayersPoints = totalPoints - calculateHandPoints(player.hand);
      return {
        ...player,
        score: player.score + otherPlayersPoints
      };
    } else {
      // Other players don't gain points (or could lose points in some variants)
      return { ...player };
    }
  });
}

/**
 * Check if further moves should be prevented (game is completed)
 */
export function shouldPreventMoves(gameState: GameState): boolean {
  return gameState.status === GameStatus.COMPLETED || gameState.winner !== null;
}