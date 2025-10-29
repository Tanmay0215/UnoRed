// Game engine adapter service implementation
import { GameEngineAdapter } from './interfaces';
import { GameAction, GameEngineState } from '../../shared/types/game';
import { UnoGameEngine } from '../../shared/game-engine/engine/uno-engine';
import { GameState, GameStatus, TurnDirection } from '../../shared/game-engine/types/game-state';
import { CardColor, createNumberCard, UnoCard } from '../../shared/game-engine/types/card';
import { getCurrentColor } from '../../shared/game-engine/core/rules';

export class GameEngineAdapterService implements GameEngineAdapter {
  constructor() { }

  private convertToSharedGameState(legacyState: GameEngineState): GameState {
    // Convert legacy game state to shared game engine format
    const players = legacyState.players.map(playerId => ({
      id: playerId,
      name: playerId,
      hand: [] as UnoCard[], // Will be populated from legacyState.hands if available
      score: 0,
      hasCalledUno: false
    }));

    // Populate hands if available in legacy state
    if (legacyState.hands) {
      players.forEach(player => {
        const handIds = legacyState.hands[player.id] || [];
        // For now, create placeholder cards since we don't have the full card objects
        player.hand = handIds.map(cardId => {
          const card = createNumberCard(CardColor.RED, 0);
          return { ...card, id: cardId }; // Override the ID with the legacy card ID
        });
      });
    }

    return {
      id: 'game_' + Date.now(),
      players,
      drawPile: [], // Will be populated with actual cards
      discardPile: [], // Will be populated with actual cards
      currentPlayerIndex: legacyState.currentPlayerIndex,
      direction: legacyState.direction === 'clockwise' ? TurnDirection.CLOCKWISE : TurnDirection.COUNTERCLOCKWISE,
      status: legacyState.gamePhase === 'playing' ? GameStatus.ACTIVE : GameStatus.WAITING_FOR_PLAYERS,
      winner: legacyState.winner || null,
      createdAt: new Date(),
      updatedAt: new Date(),
      pendingEffects: [],
      lastAction: null
    };
  }

  private convertFromSharedGameState(sharedState: GameState): GameEngineState {
    // Convert shared game state back to legacy format
    return {
      players: sharedState.players.map(p => p.id),
      currentPlayerIndex: sharedState.currentPlayerIndex,
      direction: sharedState.direction === TurnDirection.CLOCKWISE ? 'clockwise' : 'counterclockwise',
      hands: sharedState.players.reduce((acc, player) => {
        acc[player.id] = player.hand.map(card => card.id);
        return acc;
      }, {} as Record<string, string[]>),
      discardPile: sharedState.discardPile.map(card => card.id),
      drawPile: sharedState.drawPile.map(card => card.id),
      currentColor: getCurrentColor(sharedState) || 'red',
      lastPlayedCard: sharedState.discardPile.length > 0 ? sharedState.discardPile[sharedState.discardPile.length - 1]?.id || '' : '',
      gamePhase: sharedState.status === GameStatus.ACTIVE ? 'playing' :
        sharedState.status === GameStatus.COMPLETED ? 'finished' : 'setup',
      ...(sharedState.winner && { winner: sharedState.winner })
    };
  }

  initializeGame(players: string[]): GameEngineState {
    try {
      console.log('GameEngineAdapterService: Initializing game with players:', players);

      // Create a new game using the shared game engine
      const gameId = 'game_' + Date.now();
      console.log('GameEngineAdapterService: Creating game with ID:', gameId);

      let gameState = UnoGameEngine.createGame(gameId);
      console.log('GameEngineAdapterService: Game created successfully');

      // Add players to the game
      for (const playerId of players) {
        console.log('GameEngineAdapterService: Adding player:', playerId);
        const result = UnoGameEngine.addPlayer(gameState, { id: playerId, name: playerId });
        if (!result.success) {
          console.error('GameEngineAdapterService: Failed to add player:', playerId, result.error);
          throw new Error(result.error?.message || 'Failed to add player');
        }
        gameState = result.gameState;
        console.log('GameEngineAdapterService: Player added successfully:', playerId);
      }

      // Start the game
      console.log('GameEngineAdapterService: Starting game...');
      const startResult = UnoGameEngine.startGame(gameState);
      if (!startResult.success) {
        console.error('GameEngineAdapterService: Failed to start game:', startResult.error);
        throw new Error(startResult.error?.message || 'Failed to start game');
      }

      console.log('GameEngineAdapterService: Game started successfully');
      console.log('GameEngineAdapterService: Final game state:', {
        id: startResult.gameState.id,
        status: startResult.gameState.status,
        playerCount: startResult.gameState.players.length,
        drawPileSize: startResult.gameState.drawPile.length,
        discardPileSize: startResult.gameState.discardPile.length
      });

      const legacyState = this.convertFromSharedGameState(startResult.gameState);
      console.log('GameEngineAdapterService: Converted to legacy state:', {
        players: legacyState.players,
        currentPlayerIndex: legacyState.currentPlayerIndex,
        gamePhase: legacyState.gamePhase,
        drawPileSize: legacyState.drawPile.length,
        discardPileSize: legacyState.discardPile.length
      });

      return legacyState;
    } catch (error) {
      console.error('GameEngineAdapterService: Error during game initialization:', error);
      throw new Error(`Failed to initialize game: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  validateAction(state: GameEngineState, playerId: string, action: GameAction): boolean {
    try {
      const sharedState = this.convertToSharedGameState(state);

      // Basic validation - check if it's the player's turn
      const currentPlayer = UnoGameEngine.getCurrentPlayer(sharedState);
      if (currentPlayer.id !== playerId) {
        return false;
      }

      // For play_card actions, check if the card can be played
      if (action.type === 'play_card' && action.cardId) {
        const player = sharedState.players.find(p => p.id === playerId);
        if (!player) return false;

        const card = player.hand.find(c => c.id === action.cardId);
        if (!card) return false;

        return UnoGameEngine.canPlayCard(sharedState, card);
      }

      return true;
    } catch (error) {
      console.error('Error validating action:', error);
      return false;
    }
  }

  processAction(state: GameEngineState, playerId: string, action: GameAction): GameEngineState {
    try {
      const sharedState = this.convertToSharedGameState(state);

      let result;

      switch (action.type) {
        case 'play_card':
          if (!action.cardId) {
            throw new Error('Card ID is required for play_card action');
          }

          const player = sharedState.players.find(p => p.id === playerId);
          if (!player) {
            throw new Error('Player not found');
          }

          const card = player.hand.find(c => c.id === action.cardId);
          if (!card) {
            throw new Error('Card not found in player hand');
          }

          result = UnoGameEngine.playCard(
            sharedState,
            playerId,
            card,
            action.chosenColor as CardColor
          );
          break;

        case 'draw_card':
          result = UnoGameEngine.drawCard(sharedState, playerId);
          break;

        case 'call_uno':
          result = UnoGameEngine.callUno(sharedState, playerId);
          break;

        default:
          throw new Error(`Unsupported action type: ${action.type}`);
      }

      if (!result.success) {
        throw new Error(result.error?.message || 'Action failed');
      }

      return this.convertFromSharedGameState(result.gameState);
    } catch (error) {
      throw new Error(`Failed to process action: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  isGameComplete(state: GameEngineState): boolean {
    try {
      const sharedState = this.convertToSharedGameState(state);
      return sharedState.status === GameStatus.COMPLETED || sharedState.winner !== null;
    } catch (error) {
      console.error('Error checking game completion:', error);
      return false;
    }
  }

  getWinner(state: GameEngineState): string | null {
    try {
      const sharedState = this.convertToSharedGameState(state);
      return sharedState.winner;
    } catch (error) {
      console.error('Error getting winner:', error);
      return null;
    }
  }

  getCurrentPlayer(state: GameEngineState): string {
    try {
      const sharedState = this.convertToSharedGameState(state);
      const currentPlayer = UnoGameEngine.getCurrentPlayer(sharedState);
      return currentPlayer.id;
    } catch (error) {
      console.error('Error getting current player:', error);
      return '';
    }
  }

  getPlayerHand(state: GameEngineState, playerId: string): string[] {
    try {
      const sharedState = this.convertToSharedGameState(state);
      const player = sharedState.players.find(p => p.id === playerId);
      return player ? player.hand.map(card => card.id) : [];
    } catch (error) {
      console.error('Error getting player hand:', error);
      return [];
    }
  }
}
