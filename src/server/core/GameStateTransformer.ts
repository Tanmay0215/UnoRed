import { UnoGameState, Card, Player, UnoColor } from '../../shared/types/api';
import { GameEngineState } from '../../shared/types/game';
import { UnoGameEngine, UnoCard } from './UnoGameEngine';

export class GameStateTransformer {
  private gameEngine: UnoGameEngine;

  constructor() {
    this.gameEngine = UnoGameEngine.getInstance();
  }

  /**
   * Converts game engine state to API game state
   */
  public engineToApiState(engineState: GameEngineState, gameId: string): UnoGameState {
    const players: Player[] = engineState.players.map((playerId, index) => ({
      id: playerId,
      username: playerId, // In real implementation, you'd map to actual usernames
      avatar: `https://www.reddit.com/user/${playerId}/avatar`, // Placeholder avatar
      cardCount: engineState.hands[playerId]?.length || 0,
      hasCalledUno: false, // This would be tracked separately in a real implementation
      isActive: index === engineState.currentPlayerIndex,
    }));

    // Get top card from discard pile
    const topCard = this.gameEngine.getTopCard(engineState);
    const discardPile: Card[] = topCard ? [this.unoCardToApiCard(topCard)] : [];

    return {
      id: gameId,
      players,
      currentPlayerIndex: engineState.currentPlayerIndex,
      direction: engineState.direction,
      discardPile,
      drawPileCount: engineState.drawPile.length,
      currentColor: engineState.currentColor as UnoColor,
      gamePhase: this.mapGamePhase(engineState.gamePhase),
      winner: engineState.winner,
      lastAction: engineState.lastPlayedCard ? {
        playerId: engineState.players[engineState.currentPlayerIndex] || '',
        action: 'card_played',
        timestamp: new Date().toISOString(),
      } : undefined,
    };
  }

  /**
   * Converts API game state back to engine state (for persistence)
   */
  public apiToEngineState(apiState: UnoGameState): GameEngineState {
    const hands: Record<string, string[]> = {};
    
    // Initialize empty hands - in real implementation, you'd restore from persistence
    for (const player of apiState.players) {
      hands[player.id] = []; // This would be restored from Redis or other storage
    }

    return {
      players: apiState.players.map(p => p.id),
      currentPlayerIndex: apiState.currentPlayerIndex,
      direction: apiState.direction,
      hands,
      discardPile: apiState.discardPile.map(card => card.id),
      drawPile: [], // This would be restored from persistence
      currentColor: apiState.currentColor,
      lastPlayedCard: apiState.discardPile.length > 0 ? apiState.discardPile[apiState.discardPile.length - 1]?.id : undefined,
      gamePhase: this.mapApiGamePhase(apiState.gamePhase) as 'setup' | 'playing' | 'finished',
      winner: apiState.winner,
    };
  }

  /**
   * Converts a player's hand from engine format to API format
   */
  public engineHandToApiCards(cardIds: string[]): Card[] {
    return this.gameEngine.getCardsFromIds(cardIds).map(card => this.unoCardToApiCard(card));
  }

  /**
   * Converts UnoCard to API Card format
   */
  private unoCardToApiCard(unoCard: UnoCard): Card {
    return {
      id: unoCard.id,
      type: unoCard.type,
      color: unoCard.color,
      value: unoCard.value || undefined,
    };
  }

  /**
   * Maps engine game phase to API game phase
   */
  private mapGamePhase(enginePhase: string): 'lobby' | 'playing' | 'finished' {
    switch (enginePhase) {
      case 'setup':
        return 'lobby';
      case 'playing':
        return 'playing';
      case 'finished':
        return 'finished';
      default:
        return 'lobby';
    }
  }

  /**
   * Maps API game phase to engine game phase
   */
  private mapApiGamePhase(apiPhase: 'lobby' | 'playing' | 'finished'): string {
    switch (apiPhase) {
      case 'lobby':
        return 'setup';
      case 'playing':
        return 'playing';
      case 'finished':
        return 'finished';
      default:
        return 'setup';
    }
  }

  /**
   * Creates a minimal game state for lobby phase
   */
  public createLobbyState(gameId: string, players: string[]): UnoGameState {
    const playerObjects: Player[] = players.map((playerId, index) => ({
      id: playerId,
      username: playerId,
      avatar: `https://www.reddit.com/user/${playerId}/avatar`,
      cardCount: 0,
      hasCalledUno: false,
      isActive: index === 0,
    }));

    return {
      id: gameId,
      players: playerObjects,
      currentPlayerIndex: 0,
      direction: 'clockwise',
      discardPile: [],
      drawPileCount: 0,
      currentColor: 'red',
      gamePhase: 'lobby',
    };
  }

  /**
   * Updates player information in game state (for username/avatar mapping)
   */
  public updatePlayerInfo(gameState: UnoGameState, playerInfo: Record<string, { username: string; avatar: string }>): UnoGameState {
    const updatedPlayers = gameState.players.map(player => ({
      ...player,
      username: playerInfo[player.id]?.username || player.username,
      avatar: playerInfo[player.id]?.avatar || player.avatar,
    }));

    return {
      ...gameState,
      players: updatedPlayers,
    };
  }

  /**
   * Validates that a game state transformation is consistent
   */
  public validateStateConsistency(engineState: GameEngineState): boolean {
    // Check that all players have hands
    for (const playerId of engineState.players) {
      if (!engineState.hands[playerId]) {
        return false;
      }
    }

    // Check that current player index is valid
    if (engineState.currentPlayerIndex < 0 || engineState.currentPlayerIndex >= engineState.players.length) {
      return false;
    }

    // Check that discard pile has at least one card when game is playing
    if (engineState.gamePhase === 'playing' && engineState.discardPile.length === 0) {
      return false;
    }

    // Check that current color is valid
    const validColors = ['red', 'blue', 'green', 'yellow'];
    if (!validColors.includes(engineState.currentColor)) {
      return false;
    }

    return true;
  }

  /**
   * Creates a game summary for completed games
   */
  public createGameSummary(engineState: GameEngineState, gameId: string): {
    gameId: string;
    winner: string | null;
    players: Array<{ id: string; finalCardCount: number; position: number }>;
    totalTurns: number;
    duration: number;
  } {
    // Sort players by card count (ascending) to determine final positions
    const playerResults = engineState.players.map(playerId => ({
      id: playerId,
      finalCardCount: engineState.hands[playerId]?.length || 0,
    })).sort((a, b) => a.finalCardCount - b.finalCardCount);

    // Assign positions
    const playersWithPositions = playerResults.map((player, index) => ({
      ...player,
      position: index + 1,
    }));

    return {
      gameId,
      winner: engineState.winner || null,
      players: playersWithPositions,
      totalTurns: 0, // This would be tracked during gameplay
      duration: 0, // This would be calculated from start/end timestamps
    };
  }
}
