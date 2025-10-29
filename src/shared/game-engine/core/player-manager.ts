/**
 * Player management system for UNO game engine
 */

import { GameState, GameStatus } from '../types/game-state.js';
import { Player } from '../types/player.js';
import { UnoCard } from '../types/card.js';

export interface CreatePlayerOptions {
  id: string;
  name: string;
}

export class PlayerManager {
  /**
   * Add a new player to the game
   */
  static addPlayer(gameState: GameState, playerOptions: CreatePlayerOptions): GameState {
    // Validate game state allows adding players
    if (gameState.status !== GameStatus.WAITING_FOR_PLAYERS) {
      throw new Error('Cannot add players to a game that has already started');
    }

    // Check for duplicate player ID
    if (gameState.players.some(p => p.id === playerOptions.id)) {
      throw new Error(`Player with ID ${playerOptions.id} already exists in the game`);
    }

    // Check for duplicate player name
    if (gameState.players.some(p => p.name === playerOptions.name)) {
      throw new Error(`Player with name ${playerOptions.name} already exists in the game`);
    }

    // Validate player options
    if (!playerOptions.id || !playerOptions.name) {
      throw new Error('Player ID and name are required');
    }

    if (playerOptions.id.trim() === '' || playerOptions.name.trim() === '') {
      throw new Error('Player ID and name cannot be empty');
    }

    // Check maximum players (standard UNO supports up to 10 players)
    if (gameState.players.length >= 10) {
      throw new Error('Maximum number of players (10) reached');
    }

    const newPlayer: Player = {
      id: playerOptions.id,
      name: playerOptions.name,
      hand: [],
      hasCalledUno: false,
      score: 0
    };

    return {
      ...gameState,
      players: [...gameState.players, newPlayer],
      updatedAt: new Date()
    };
  }

  /**
   * Remove a player from the game
   */
  static removePlayer(gameState: GameState, playerId: string): GameState {
    const playerIndex = gameState.players.findIndex(p => p.id === playerId);
    if (playerIndex === -1) {
      throw new Error(`Player ${playerId} not found`);
    }

    // Cannot remove players from active games (would break game flow)
    if (gameState.status === GameStatus.ACTIVE) {
      throw new Error('Cannot remove players from an active game');
    }

    const newPlayers = gameState.players.filter(p => p.id !== playerId);
    
    // Adjust current player index if necessary
    let newCurrentPlayerIndex = gameState.currentPlayerIndex;
    if (playerIndex < gameState.currentPlayerIndex) {
      newCurrentPlayerIndex--;
    } else if (playerIndex === gameState.currentPlayerIndex && newPlayers.length > 0) {
      // If we removed the current player, wrap around if necessary
      newCurrentPlayerIndex = newCurrentPlayerIndex % newPlayers.length;
    }

    // If no players left, reset to 0
    if (newPlayers.length === 0) {
      newCurrentPlayerIndex = 0;
    }

    return {
      ...gameState,
      players: newPlayers,
      currentPlayerIndex: newCurrentPlayerIndex,
      updatedAt: new Date()
    };
  }

  /**
   * Deal cards to a specific player
   */
  static dealCardsToPlayer(gameState: GameState, playerId: string, cards: UnoCard[]): GameState {
    const playerIndex = gameState.players.findIndex(p => p.id === playerId);
    if (playerIndex === -1) {
      throw new Error(`Player ${playerId} not found`);
    }

    const updatedPlayers = [...gameState.players];
    const currentPlayer = updatedPlayers[playerIndex];
    if (!currentPlayer) {
      throw new Error(`Player at index ${playerIndex} not found`);
    }
    
    updatedPlayers[playerIndex] = {
      ...currentPlayer,
      hand: [...currentPlayer.hand, ...cards]
    };

    return {
      ...gameState,
      players: updatedPlayers,
      updatedAt: new Date()
    };
  }

  /**
   * Deal initial hands to all players (7 cards each for UNO)
   */
  static dealInitialHands(gameState: GameState, deck: UnoCard[]): { gameState: GameState; remainingDeck: UnoCard[] } {
    if (gameState.players.length === 0) {
      throw new Error('No players to deal cards to');
    }

    const cardsPerPlayer = 7;
    const totalCardsNeeded = gameState.players.length * cardsPerPlayer;

    if (deck.length < totalCardsNeeded) {
      throw new Error(`Not enough cards in deck. Need ${totalCardsNeeded}, have ${deck.length}`);
    }

    const deckCopy = [...deck];
    const updatedPlayers: Player[] = gameState.players.map((player, index) => {
      const startIndex = index * cardsPerPlayer;
      const playerCards = deckCopy.slice(startIndex, startIndex + cardsPerPlayer);
      
      return {
        id: player.id,
        name: player.name,
        hand: playerCards,
        hasCalledUno: false,
        score: 0
      };
    });

    const remainingDeck = deckCopy.slice(totalCardsNeeded);

    return {
      gameState: {
        ...gameState,
        players: updatedPlayers,
        updatedAt: new Date()
      },
      remainingDeck
    };
  }

  /**
   * Add cards to a player's hand (for drawing cards)
   */
  static addCardsToPlayerHand(gameState: GameState, playerId: string, cards: UnoCard[]): GameState {
    return this.dealCardsToPlayer(gameState, playerId, cards);
  }

  /**
   * Remove a card from a player's hand
   */
  static removeCardFromPlayerHand(gameState: GameState, playerId: string, cardId: string): GameState {
    const playerIndex = gameState.players.findIndex(p => p.id === playerId);
    if (playerIndex === -1) {
      throw new Error(`Player ${playerId} not found`);
    }

    const player = gameState.players[playerIndex];
    if (!player) {
      throw new Error(`Player at index ${playerIndex} not found`);
    }
    
    const cardIndex = player.hand.findIndex(c => c.id === cardId);
    if (cardIndex === -1) {
      throw new Error(`Card ${cardId} not found in player ${playerId}'s hand`);
    }

    const updatedPlayers = [...gameState.players];
    updatedPlayers[playerIndex] = {
      ...player,
      hand: player.hand.filter(c => c.id !== cardId)
    };

    return {
      ...gameState,
      players: updatedPlayers,
      updatedAt: new Date()
    };
  }

  /**
   * Set a player's UNO call status
   */
  static setPlayerUnoStatus(gameState: GameState, playerId: string, hasCalledUno: boolean): GameState {
    const playerIndex = gameState.players.findIndex(p => p.id === playerId);
    if (playerIndex === -1) {
      throw new Error(`Player ${playerId} not found`);
    }

    const updatedPlayers = [...gameState.players];
    const currentPlayer = updatedPlayers[playerIndex];
    if (!currentPlayer) {
      throw new Error(`Player at index ${playerIndex} not found`);
    }
    
    updatedPlayers[playerIndex] = {
      ...currentPlayer,
      hasCalledUno
    };

    return {
      ...gameState,
      players: updatedPlayers,
      updatedAt: new Date()
    };
  }

  /**
   * Update a player's score
   */
  static updatePlayerScore(gameState: GameState, playerId: string, score: number): GameState {
    const playerIndex = gameState.players.findIndex(p => p.id === playerId);
    if (playerIndex === -1) {
      throw new Error(`Player ${playerId} not found`);
    }

    const updatedPlayers = [...gameState.players];
    const currentPlayer = updatedPlayers[playerIndex];
    if (!currentPlayer) {
      throw new Error(`Player at index ${playerIndex} not found`);
    }
    
    updatedPlayers[playerIndex] = {
      ...currentPlayer,
      score
    };

    return {
      ...gameState,
      players: updatedPlayers,
      updatedAt: new Date()
    };
  }

  /**
   * Get a player by ID
   */
  static getPlayer(gameState: GameState, playerId: string): Player {
    const player = gameState.players.find(p => p.id === playerId);
    if (!player) {
      throw new Error(`Player ${playerId} not found`);
    }
    return player;
  }

  /**
   * Get a player's hand size without revealing cards
   */
  static getPlayerHandSize(gameState: GameState, playerId: string): number {
    const player = this.getPlayer(gameState, playerId);
    return player.hand.length;
  }

  /**
   * Check if a player has a specific card
   */
  static playerHasCard(gameState: GameState, playerId: string, cardId: string): boolean {
    const player = this.getPlayer(gameState, playerId);
    return player.hand.some(c => c.id === cardId);
  }

  /**
   * Validate minimum players for game start
   */
  static validateMinimumPlayers(gameState: GameState): boolean {
    return gameState.players.length >= 2;
  }

  /**
   * Get all player IDs
   */
  static getPlayerIds(gameState: GameState): string[] {
    return gameState.players.map(p => p.id);
  }

  /**
   * Get all player names
   */
  static getPlayerNames(gameState: GameState): string[] {
    return gameState.players.map(p => p.name);
  }

  /**
   * Check if all players have called UNO when they should have
   */
  static validateUnoCallsForAllPlayers(gameState: GameState): { playerId: string; shouldHaveCalledUno: boolean }[] {
    return gameState.players.map(player => ({
      playerId: player.id,
      shouldHaveCalledUno: player.hand.length === 1 && !player.hasCalledUno
    }));
  }
}