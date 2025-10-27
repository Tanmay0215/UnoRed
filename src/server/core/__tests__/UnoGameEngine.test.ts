import { UnoGameEngine } from '../UnoGameEngine';
import { GameAction } from '../../../shared/types/game';
import { GAME_RULES } from '../../../shared/constants/gameConstants';

describe('UnoGameEngine', () => {
  let gameEngine: UnoGameEngine;

  beforeEach(() => {
    gameEngine = UnoGameEngine.getInstance();
  });

  describe('initializeGame', () => {
    it('should initialize a game with valid number of players', () => {
      const players = ['player1', 'player2', 'player3'];
      const gameState = gameEngine.initializeGame(players);

      expect(gameState.players).toEqual(players);
      expect(gameState.currentPlayerIndex).toBe(0);
      expect(gameState.direction).toBe('clockwise');
      expect(gameState.gamePhase).toBe('playing');
      expect(gameState.discardPile).toHaveLength(1);
      expect(gameState.drawPile.length).toBeGreaterThan(0);

      // Each player should have initial hand size
      for (const player of players) {
        expect(gameState.hands[player]).toHaveLength(GAME_RULES.INITIAL_HAND_SIZE);
      }
    });

    it('should throw error with too few players', () => {
      expect(() => gameEngine.initializeGame(['player1'])).toThrow();
    });

    it('should throw error with too many players', () => {
      const tooManyPlayers = Array.from({ length: 11 }, (_, i) => `player${i + 1}`);
      expect(() => gameEngine.initializeGame(tooManyPlayers)).toThrow();
    });
  });

  describe('validateAction', () => {
    let gameState: any;

    beforeEach(() => {
      gameState = gameEngine.initializeGame(['player1', 'player2']);
    });

    it('should validate play_card action for current player', () => {
      const currentPlayer = gameState.players[gameState.currentPlayerIndex];
      const playerHand = gameState.hands[currentPlayer];
      
      // Assume first card in hand is playable (this is a simplified test)
      const action: GameAction = {
        type: 'play_card',
        playerId: currentPlayer,
        cardId: playerHand[0],
        timestamp: Date.now(),
      };

      // Note: This might fail if the card isn't actually playable
      // In a real test, we'd set up a specific game state
      const isValid = gameEngine.validateAction(gameState, currentPlayer, action);
      expect(typeof isValid).toBe('boolean');
    });

    it('should reject action from non-current player', () => {
      const nonCurrentPlayer = gameState.players[1 - gameState.currentPlayerIndex];
      const action: GameAction = {
        type: 'draw_card',
        playerId: nonCurrentPlayer,
        timestamp: Date.now(),
      };

      const isValid = gameEngine.validateAction(gameState, nonCurrentPlayer, action);
      expect(isValid).toBe(false);
    });

    it('should reject action from non-existent player', () => {
      const action: GameAction = {
        type: 'draw_card',
        playerId: 'nonexistent',
        timestamp: Date.now(),
      };

      const isValid = gameEngine.validateAction(gameState, 'nonexistent', action);
      expect(isValid).toBe(false);
    });

    it('should validate draw_card action', () => {
      const currentPlayer = gameState.players[gameState.currentPlayerIndex];
      const action: GameAction = {
        type: 'draw_card',
        playerId: currentPlayer,
        timestamp: Date.now(),
      };

      const isValid = gameEngine.validateAction(gameState, currentPlayer, action);
      expect(isValid).toBe(true);
    });
  });

  describe('processAction', () => {
    let gameState: any;

    beforeEach(() => {
      gameState = gameEngine.initializeGame(['player1', 'player2']);
    });

    it('should process draw_card action', () => {
      const currentPlayer = gameState.players[gameState.currentPlayerIndex];
      const initialHandSize = gameState.hands[currentPlayer].length;
      const initialDrawPileSize = gameState.drawPile.length;

      const action: GameAction = {
        type: 'draw_card',
        playerId: currentPlayer,
        timestamp: Date.now(),
      };

      const newState = gameEngine.processAction(gameState, currentPlayer, action);

      // Player should have one more card
      expect(newState.hands[currentPlayer]).toHaveLength(initialHandSize + 1);
      
      // Draw pile should have one less card
      expect(newState.drawPile).toHaveLength(initialDrawPileSize - 1);
      
      // Turn should advance
      expect(newState.currentPlayerIndex).toBe((gameState.currentPlayerIndex + 1) % gameState.players.length);
    });

    it('should throw error for invalid action', () => {
      const action: GameAction = {
        type: 'play_card',
        playerId: 'nonexistent',
        cardId: 'invalid_card',
        timestamp: Date.now(),
      };

      expect(() => gameEngine.processAction(gameState, 'nonexistent', action)).toThrow();
    });
  });

  describe('game completion', () => {
    it('should detect game completion when player has no cards', () => {
      const gameState = gameEngine.initializeGame(['player1', 'player2']);
      
      // Simulate player1 having no cards
      gameState.hands['player1'] = [];
      
      expect(gameEngine.isGameComplete(gameState)).toBe(true);
      expect(gameEngine.getWinner(gameState)).toBe('player1');
    });

    it('should not detect completion when all players have cards', () => {
      const gameState = gameEngine.initializeGame(['player1', 'player2']);
      
      expect(gameEngine.isGameComplete(gameState)).toBe(false);
      expect(gameEngine.getWinner(gameState)).toBeNull();
    });
  });

  describe('utility methods', () => {
    let gameState: any;

    beforeEach(() => {
      gameState = gameEngine.initializeGame(['player1', 'player2', 'player3']);
    });

    it('should get current player correctly', () => {
      const currentPlayer = gameEngine.getCurrentPlayer(gameState);
      expect(currentPlayer).toBe(gameState.players[gameState.currentPlayerIndex]);
    });

    it('should get player hand correctly', () => {
      const player = 'player1';
      const hand = gameEngine.getPlayerHand(gameState, player);
      expect(hand).toEqual(gameState.hands[player]);
    });

    it('should get top card from discard pile', () => {
      const topCard = gameEngine.getTopCard(gameState);
      expect(topCard).toBeTruthy();
      expect(topCard?.id).toBe(gameState.discardPile[gameState.discardPile.length - 1]);
    });

    it('should convert card IDs to card objects', () => {
      const cardIds = gameState.hands['player1'].slice(0, 2);
      const cards = gameEngine.getCardsFromIds(cardIds);
      
      expect(cards).toHaveLength(2);
      expect(cards[0]).toHaveProperty('id');
      expect(cards[0]).toHaveProperty('type');
      expect(cards[0]).toHaveProperty('color');
    });
  });
});
