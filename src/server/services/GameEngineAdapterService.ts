// Game engine adapter service implementation
import { GameEngineAdapter } from './interfaces';
import { GameAction, GameEngineState } from '../../shared/types/game';
import { UnoGameEngine } from '../core/UnoGameEngine';

export class GameEngineAdapterService implements GameEngineAdapter {
  private gameEngine: UnoGameEngine;

  constructor() {
    this.gameEngine = UnoGameEngine.getInstance();
  }

  initializeGame(players: string[]): GameEngineState {
    try {
      return this.gameEngine.initializeGame(players);
    } catch (error) {
      throw new Error(`Failed to initialize game: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  validateAction(state: GameEngineState, playerId: string, action: GameAction): boolean {
    try {
      return this.gameEngine.validateAction(state, playerId, action);
    } catch (error) {
      console.error('Error validating action:', error);
      return false;
    }
  }

  processAction(state: GameEngineState, playerId: string, action: GameAction): GameEngineState {
    try {
      return this.gameEngine.processAction(state, playerId, action);
    } catch (error) {
      throw new Error(`Failed to process action: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  isGameComplete(state: GameEngineState): boolean {
    try {
      return this.gameEngine.isGameComplete(state);
    } catch (error) {
      console.error('Error checking game completion:', error);
      return false;
    }
  }

  getWinner(state: GameEngineState): string | null {
    try {
      return this.gameEngine.getWinner(state);
    } catch (error) {
      console.error('Error getting winner:', error);
      return null;
    }
  }

  getCurrentPlayer(state: GameEngineState): string {
    try {
      return this.gameEngine.getCurrentPlayer(state);
    } catch (error) {
      console.error('Error getting current player:', error);
      return '';
    }
  }

  getPlayerHand(state: GameEngineState, playerId: string): string[] {
    try {
      return this.gameEngine.getPlayerHand(state, playerId);
    } catch (error) {
      console.error('Error getting player hand:', error);
      return [];
    }
  }
}
